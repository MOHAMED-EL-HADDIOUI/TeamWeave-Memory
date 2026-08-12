'use client';

import { useState } from 'react';
import { Check, X, Loader2, CreditCard, Sparkles, Shield, Users, Database, Search, Zap, Globe, Lock, Award, ArrowRight, AlertCircle, CheckCircle, Calendar, Download, Settings, RefreshCw, Plus, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

const plans = [
  {
    id: 'free', name: 'Starter', price: 0, period: 'month', description: 'Perfect for small teams getting started',
    features: [
      { name: 'Up to 5 team members', included: true }, { name: '10,000 memories/month', included: true },
      { name: 'Slack + Email sync', included: true }, { name: 'Basic keyword search', included: true },
      { name: '7-day data retention', included: true }, { name: 'Community support', included: true },
      { name: 'Semantic vector search', included: false }, { name: 'Knowledge graph', included: false },
      { name: 'AI-powered summaries', included: false }, { name: '90-day retention', included: false },
      { name: 'SSO (SAML/OIDC)', included: false }, { name: 'Priority support', included: false },
      { name: 'Advanced analytics', included: false }, { name: 'Audit log export', included: false },
    ], cta: 'Current Plan', popular: false,
  },
  {
    id: 'pro', name: 'Pro', price: 12, period: 'user/month', description: 'For growing teams that need intelligence',
    features: [
      { name: 'Unlimited team members', included: true }, { name: 'Unlimited memories', included: true },
      { name: 'All integrations', included: true }, { name: 'Semantic vector search', included: true },
      { name: 'Knowledge graph visualization', included: true }, { name: 'AI summaries & entity extraction', included: true },
      { name: '90-day data retention', included: true }, { name: 'Priority email support', included: true },
      { name: 'SSO (SAML/OIDC)', included: true }, { name: 'Advanced analytics dashboard', included: true },
      { name: 'Audit log export', included: true }, { name: 'Custom retention policies', included: true },
      { name: 'API access with higher limits', included: true }, { name: 'Custom integrations', included: false },
    ], cta: 'Upgrade to Pro', popular: true,
  },
  {
    id: 'enterprise', name: 'Enterprise', price: null, period: '', description: 'For large organizations with advanced needs',
    features: [
      { name: 'Everything in Pro', included: true }, { name: 'Unlimited data retention', included: true },
      { name: 'Custom integrations', included: true }, { name: 'On-premise / private cloud', included: true },
      { name: 'Dedicated CSM', included: true }, { name: 'SLA guarantee (99.9% uptime)', included: true },
      { name: 'SOC 2, HIPAA compliance', included: true }, { name: 'BYOK encryption', included: true },
      { name: 'Custom reports & analytics', included: true }, { name: 'Audit log streaming (SIEM)', included: true },
      { name: 'White-label options', included: true }, { name: 'Migration assistance', included: true },
      { name: 'Training & onboarding', included: true }, { name: 'Custom contract terms', included: true },
    ], cta: 'Contact Sales', popular: false,
  },
];

const currentPlan: string = 'pro';

export default function BillingPage() {
  const [selectedCycle, setSelectedCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleUpgrade = async () => {
    setIsProcessing(true); await new Promise(r => setTimeout(r, 2000)); setIsProcessing(false);
    toast({ title: 'Upgrade initiated', description: 'You will be redirected to Stripe to complete the upgrade.' });
  };

  const getPrice = (plan: typeof plans[0]) => plan.price === null ? 'Custom' : `$${selectedCycle === 'yearly' ? plan.price * 10 : plan.price}`;
  const getPeriod = (plan: typeof plans[0]) => plan.price === null ? '' : selectedCycle === 'yearly' ? '/user/year' : `/${plan.period}`;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="animate-fade-in-up">
        <h1 className="text-3xl font-bold tracking-tight">Billing & Plans</h1>
        <p className="text-muted-foreground">Manage your subscription, payment methods, and billing history</p>
      </div>

      {/* Cycle + Status */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fade-in-up animate-delay-100">
        <div className="flex items-center bg-muted/50 border border-border/60 rounded-2xl p-1">
          <Button variant={selectedCycle === 'monthly' ? 'default' : 'ghost'} size="sm" onClick={() => setSelectedCycle('monthly')} className="rounded-xl">Monthly</Button>
          <Button variant={selectedCycle === 'yearly' ? 'default' : 'ghost'} size="sm" onClick={() => setSelectedCycle('yearly')} className="rounded-xl gap-1.5">Yearly <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-full font-medium">Save 17%</span></Button>
        </div>
        <div className="flex items-center gap-3">
          <span className="chip-success"><CheckCircle className="w-3 h-3 mr-1" />Pro Plan Active</span>
          <Button variant="outline" size="sm" className="h-9 rounded-xl" onClick={() => toast({ title: 'Invoice', description: 'Downloading latest invoice...' })}><Download className="w-4 h-4 mr-1" />Invoice</Button>
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid gap-6 md:grid-cols-3 animate-fade-in-up animate-delay-200">
        {plans.map((plan, i) => (
          <div key={plan.id} className={cn(
            'relative bg-card border border-border/60 rounded-2xl p-6 flex flex-col transition-all duration-300 hover:shadow-xl hover:-translate-y-1',
            plan.popular && 'border-primary/40 ring-1 ring-primary/20',
            plan.id === currentPlan && !plan.popular && 'ring-1 ring-emerald-500/30',
          )} style={{ animationDelay: `${i * 80}ms` }}>
            {plan.popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2"><Badge className="bg-gradient-to-r from-primary to-primary-700 shadow-lg shadow-primary/20 rounded-full px-3"><Sparkles className="w-3 h-3 mr-1" />Most Popular</Badge></div>}
            {plan.id === currentPlan && !plan.popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2"><Badge className="bg-emerald-500 rounded-full px-3">Current Plan</Badge></div>}
            <div className="mb-6">
              <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
              <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold">{getPrice(plan)}</span>
                <span className="text-muted-foreground text-sm">{getPeriod(plan)}</span>
              </div>
            </div>
            <ul className="space-y-2.5 mb-8 flex-1">
              {plan.features.map((feature) => (
                <li key={feature.name} className="flex items-start gap-2.5 text-sm">
                  {feature.included
                    ? <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    : <X className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />}
                  <span className={feature.included ? '' : 'text-muted-foreground line-through'}>{feature.name}</span>
                </li>
              ))}
            </ul>
            <Button
              className="w-full rounded-xl"
              variant={plan.id === currentPlan ? 'outline' : plan.popular ? 'default' : 'outline'}
              onClick={handleUpgrade}
              disabled={plan.id === currentPlan || isProcessing}
            >
              {isProcessing && plan.id !== currentPlan ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : plan.cta}
            </Button>
            {plan.id === currentPlan && plan.id !== 'free' && (
              <Button variant="ghost" className="w-full text-destructive mt-2 h-8 text-xs" disabled={isProcessing}>Downgrade to Free</Button>
            )}
          </div>
        ))}
      </div>

      {/* Tabs: Payment, Invoices, Usage */}
      <Tabs defaultValue="payment" className="space-y-6 animate-fade-in-up animate-delay-300">
        <TabsList className="grid w-full grid-cols-3 rounded-2xl p-1">
          <TabsTrigger value="payment" className="rounded-xl">Payment Method</TabsTrigger>
          <TabsTrigger value="invoices" className="rounded-xl">Invoices</TabsTrigger>
          <TabsTrigger value="usage" className="rounded-xl">Usage</TabsTrigger>
        </TabsList>

        <TabsContent value="payment">
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-border/60">
              <CardHeader><CardTitle>Payment Method</CardTitle><CardDescription>Manage your default payment method</CardDescription></CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-4 bg-muted/30 border border-border/60 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-7 bg-gradient-to-r from-blue-600 to-blue-400 rounded flex items-center justify-center"><CreditCard className="w-4 h-4 text-white" /></div>
                    <div><p className="text-sm font-medium">Visa ending in 4242</p><p className="text-xs text-muted-foreground">Expires 12/2026</p></div>
                  </div>
                  <div className="flex gap-1"><span className="chip-primary text-[10px]">Default</span><Button variant="outline" size="sm" className="h-7 rounded-lg text-xs">Update</Button></div>
                </div>
                <Separator className="my-4" />
                <Button variant="outline" className="rounded-xl"><Plus className="w-4 h-4 mr-2" />Add Payment Method</Button>
              </CardContent>
            </Card>
            <Card className="border-border/60">
              <CardHeader><CardTitle>Billing Information</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1"><Label className="text-xs">Company Name</Label><Input defaultValue="Acme Corporation" className="h-10 rounded-xl" /></div>
                <div className="space-y-1"><Label className="text-xs">Billing Email</Label><Input type="email" defaultValue="billing@acme.com" className="h-10 rounded-xl" /></div>
                <Button className="rounded-xl mt-2" onClick={() => toast({ title: 'Saved', description: 'Billing information updated.' })}>Save Changes</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="invoices">
          <Card className="border-border/60">
            <CardHeader><CardTitle>Invoice History</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { id: 'INV-2024-001', date: 'Jun 1, 2024', amount: '$120.00', status: 'paid', period: 'May 2024' },
                  { id: 'INV-2024-002', date: 'May 1, 2024', amount: '$120.00', status: 'paid', period: 'Apr 2024' },
                  { id: 'INV-2024-003', date: 'Apr 1, 2024', amount: '$120.00', status: 'paid', period: 'Mar 2024' },
                  { id: 'INV-2024-004', date: 'Mar 1, 2024', amount: '$0.00', status: 'paid', period: 'Feb 2024 (Free)' },
                ].map(invoice => (
                  <div key={invoice.id} className="flex items-center justify-between p-4 bg-muted/30 border border-border/60 rounded-xl">
                    <div><p className="text-sm font-medium">{invoice.id}</p><p className="text-xs text-muted-foreground">{invoice.period} · {invoice.date}</p></div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-sm">{invoice.amount}</span>
                      <span className="chip-success text-[10px]">Paid</span>
                      <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg" aria-label="Download invoice"><Download className="w-3.5 h-3.5" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="usage">
          <Card className="border-border/60">
            <CardHeader><CardTitle>Current Period Usage</CardTitle><CardDescription>Track your usage against plan limits</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Team Members', current: 12, limit: 'Unlimited', icon: Users, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' },
                  { label: 'Memories Stored', current: 45230, limit: 'Unlimited', icon: Database, color: 'text-emerald-500', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
                  { label: 'Search Queries', current: 1247, limit: 'Unlimited', icon: Search, color: 'text-violet-500', bg: 'bg-violet-100 dark:bg-violet-900/30' },
                  { label: 'AI Summaries', current: 892, limit: 'Unlimited', icon: Sparkles, color: 'text-orange-500', bg: 'bg-orange-100 dark:bg-orange-900/30' },
                ].map(metric => (
                  <div key={metric.label} className="p-4 bg-muted/30 border border-border/60 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', metric.bg)}><metric.icon className={cn('w-4 h-4', metric.color)} /></div>
                      <span className="text-sm font-medium">{metric.label}</span>
                    </div>
                    <div className="text-2xl font-bold">{metric.current.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">Unlimited</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
