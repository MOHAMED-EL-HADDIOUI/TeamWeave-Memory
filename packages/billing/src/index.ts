import Stripe from 'stripe';
import { Prisma, prisma } from '@teamweave/db';
import { z } from 'zod';
import type { PlanFeatures } from '@teamweave/core';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-04-10' as Stripe.LatestApiVersion,
  typescript: true,
});

export const PLANS = {
  free: {
    id: 'free',
    name: 'Free',
    price: 0,
    priceId: null,
    features: {
      members: 5,
      memoriesPerMonth: 10000,
      integrations: ['slack', 'gmail'],
      search: 'basic',
      retentionDays: 7,
      support: 'community',
      sso: false,
      apiAccess: false,
    },
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    price: 12,
    priceId: process.env.STRIPE_PRICE_ID_PRO || 'price_pro_monthly',
    features: {
      members: -1,
      memoriesPerMonth: -1,
      integrations: 'all',
      search: 'semantic',
      retentionDays: 90,
      support: 'priority',
      sso: true,
      apiAccess: true,
    },
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    price: null,
    priceId: null,
    features: {
      members: -1,
      memoriesPerMonth: -1,
      integrations: 'all',
      search: 'semantic',
      retentionDays: -1,
      support: 'dedicated',
      sso: true,
      apiAccess: true,
      customIntegrations: true,
      onPremise: true,
      sla: true,
      byok: true,
    },
  },
} as const;

export type PlanId = keyof typeof PLANS;

export const WebhookEventSchema = z.object({
  id: z.string(),
  type: z.string(),
  data: z.object({
    object: z.record(z.unknown()),
  }),
  created: z.number(),
});

export type WebhookEvent = z.infer<typeof WebhookEventSchema>;

export async function createStripeCustomer(
  teamId: string,
  email: string,
  name: string
): Promise<Stripe.Customer> {
  const customer = await stripe.customers.create({
    email,
    name,
    metadata: { teamId },
  });

  await prisma.team.update({
    where: { id: teamId },
    data: { stripeCustomerId: customer.id },
  });

  return customer;
}

export async function createSubscription(
  teamId: string,
  priceId: string,
  paymentMethodId?: string
): Promise<Stripe.Subscription> {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    select: { stripeCustomerId: true, ownerId: true },
  });

  if (!team?.stripeCustomerId) {
    throw new Error('Team has no Stripe customer');
  }

  const subscription = await stripe.subscriptions.create({
    customer: team.stripeCustomerId,
    items: [{ price: priceId }],
    payment_behavior: 'default_incomplete',
    payment_settings: { save_default_payment_method: 'on_subscription' },
    expand: ['latest_invoice.payment_intent'],
    metadata: { teamId },
    default_payment_method: paymentMethodId,
  });

  await prisma.team.update({
    where: { id: teamId },
    data: {
      stripeSubscriptionId: subscription.id,
      stripePriceId: priceId,
    },
  });

  return subscription;
}

export async function cancelSubscription(teamId: string): Promise<void> {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    select: { stripeSubscriptionId: true },
  });

  if (team?.stripeSubscriptionId) {
    await stripe.subscriptions.cancel(team.stripeSubscriptionId);
    await prisma.team.update({
      where: { id: teamId },
      data: {
        stripeSubscriptionId: null,
        stripePriceId: null,
        plan: 'free',
      },
    });
  }
}

export async function updateSubscription(
  teamId: string,
  newPriceId: string
): Promise<Stripe.Subscription> {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    select: { stripeSubscriptionId: true, stripeCustomerId: true },
  });

  if (!team?.stripeSubscriptionId) {
    throw new Error('No active subscription');
  }

  const subscription = await stripe.subscriptions.retrieve(team.stripeSubscriptionId);
  
  const updated = await stripe.subscriptions.update(team.stripeSubscriptionId, {
    items: [{
      id: subscription.items.data[0].id,
      price: newPriceId,
    }],
    proration_behavior: 'create_prorations',
    metadata: { teamId },
  });

  await prisma.team.update({
    where: { id: teamId },
    data: { stripePriceId: newPriceId },
  });

  return updated;
}

export async function createBillingPortalSession(
  teamId: string,
  returnUrl: string
): Promise<string> {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    select: { stripeCustomerId: true },
  });

  if (!team?.stripeCustomerId) {
    throw new Error('No Stripe customer found');
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: team.stripeCustomerId,
    return_url: returnUrl,
  });

  return session.url;
}

export async function createCheckoutSession(
  teamId: string,
  priceId: string,
  successUrl: string,
  cancelUrl: string
): Promise<Stripe.Checkout.Session> {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    select: { stripeCustomerId: true, name: true },
  });

  const session = await stripe.checkout.sessions.create({
    customer: team?.stripeCustomerId || undefined,
    customer_email: team?.stripeCustomerId ? undefined : undefined,
    line_items: [{ price: priceId, quantity: 1 }],
    mode: 'subscription',
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: { teamId },
    allow_promotion_codes: true,
    billing_address_collection: 'required',
  });

  return session;
}

export async function handleWebhookEvent(event: Stripe.Event): Promise<void> {
  const eventObject = event.data.object as unknown as Record<string, unknown>;
  const metadata = eventObject.metadata as Record<string, unknown> | undefined;
  let teamId = metadata?.teamId as string | undefined;

  // Resolve teamId from Stripe customer if missing from event metadata
  if (!teamId && eventObject.customer) {
    const team = await prisma.team.findFirst({
      where: { stripeCustomerId: eventObject.customer as string },
      select: { id: true },
    });
    teamId = team?.id;
  }

  if (!teamId) {
    console.warn(`Skipping Stripe webhook event ${event.id}: no team found`);
    return;
  }

  await prisma.billingEvent.create({
    data: {
      teamId,
      stripeEventId: event.id,
      type: event.type,
      status: 'received',
      metadata: eventObject as Prisma.JsonObject,
    },
  });

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.subscription && session.metadata?.teamId) {
        const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
        await prisma.team.update({
          where: { id: session.metadata.teamId },
          data: {
            stripeSubscriptionId: subscription.id,
            stripePriceId: subscription.items.data[0].price.id,
            plan: getPlanFromPriceId(subscription.items.data[0].price.id),
          },
        });
      }
      break;
    }
    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription;
      const teamId = subscription.metadata.teamId;
      if (teamId) {
        await prisma.team.update({
          where: { id: teamId },
          data: {
            stripePriceId: subscription.items.data[0].price.id,
            plan: getPlanFromPriceId(subscription.items.data[0].price.id),
            stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
          },
        });
      }
      break;
    }
    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription;
      const teamId = subscription.metadata.teamId;
      if (teamId) {
        await prisma.team.update({
          where: { id: teamId },
          data: {
            stripeSubscriptionId: null,
            stripePriceId: null,
            plan: 'free',
          },
        });
      }
      break;
    }
    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice;
      const failedTeamId = invoice.metadata?.teamId as string || teamId;
      if (failedTeamId) {
        // Log the failure and update team status
        await prisma.team.update({
          where: { id: failedTeamId },
          data: { plan: 'free' },
        }).catch(() => {});
        console.warn(`Payment failed for team ${failedTeamId}: invoice ${invoice.id}`);
      }
      break;
    }
  }
}

function getPlanFromPriceId(priceId: string): PlanId {
  if (priceId === process.env.STRIPE_PRICE_ID_PRO) return 'pro';
  return 'free';
}

export async function getTeamPlan(teamId: string): Promise<PlanId> {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    select: { plan: true },
  });
  return (team?.plan as PlanId) || 'free';
}

export async function checkFeatureAccess(
  teamId: string,
  feature: keyof typeof PLANS.free.features
): Promise<boolean> {
  const planId = await getTeamPlan(teamId);
  const plan = PLANS[planId];
  const value = plan.features[feature];
  return value === true || (typeof value === 'number' && value === -1) || (typeof value === 'number' && value > 0);
}

export async function getUsageLimits(teamId: string) {
  const planId = await getTeamPlan(teamId);
  return PLANS[planId].features;
}