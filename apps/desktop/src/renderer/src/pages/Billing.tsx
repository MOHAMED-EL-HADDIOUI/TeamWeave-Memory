import { useState } from 'react';
import { Check, X, Loader2, CreditCard, Sparkles, Shield, Users, Database, Search, Zap, Globe, Lock, Award, ArrowRight, HelpCircle, AlertCircle, CheckCircle, Calendar, Download, Settings, RefreshCw, ArrowUpRight, Building2, Crown, FileText, TrendingUp, Globe as GlobeIcon, Plus, Clock } from 'lucide-react';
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
    id: 'free',
    name: 'Free',
    price: 0,
    period: 'month',
    description: 'Perfect for small teams getting started',
    features: [
      { name: 'Up to 5 team members', included: true },
      { name: '10,000 memories/month', included: true },
      { name: 'Slack + Email sync', included: true },
      { name: 'Basic keyword search', included: true },
      { name: '7-day data retention', included: true },
      { name: 'Community support', included: true },
      { name: 'Semantic vector search', included: false },
      { name: 'Knowledge graph', included: false },
      { name: 'AI-powered summaries', included: false },
      { name: '90-day retention', included: false },
      { name: 'SSO (SAML/OIDC)', included: false },
      { name: 'Priority support', included: false },
      { name: 'Advanced analytics', included: false },
      { name: 'Audit log export', included: false },
    ],
    cta: 'Current Plan',
    popular: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 12,
    period: 'user/month',
    description: 'For growing teams that need intelligence',
    features: [
      { name: 'Unlimited team members', included: true },
      { name: 'Unlimited memories', included: true },
      { name: 'All integrations (Slack, Gmail, Drive, Outlook, Notion, GitHub, Linear, Jira, Confluence)', included: true },
      { name: 'Semantic vector search', included: true },
      { name: 'Knowledge graph visualization', included: true },
      { name: 'AI-powered summaries & entity extraction', included: true },
      { name: '90-day data retention', included: true },
      { name: 'Priority email support', included: true },
      { name: 'SSO (SAML/OIDC)', included: true },
      { name: 'Advanced analytics dashboard', included: true },
      { name: 'Audit log export', included: true },
      { name: 'Custom retention policies', included: true },
      { name: 'API access with higher limits', included: true },
      { name: 'Custom integrations', included: false },
    ],
    cta: 'Upgrade to Pro',
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: null,
    period: '',
    description: 'For large organizations with advanced needs',
    features: [
      { name: 'Everything in Pro', included: true },
      { name: 'Unlimited data retention', included: true },
      { name: 'Custom integrations & dedicated connectors', included: true },
      { name: 'On-premise / private cloud deployment', included: true },
      { name: 'Dedicated customer success manager', included: true },
      { name: 'SLA guarantee (99.9% uptime)', included: true },
      { name: 'Advanced security & compliance (SOC 2, HIPAA)', included: true },
      { name: 'Custom encryption keys (BYOK)', included: true },
      { name: 'Advanced analytics & custom reports', included: true },
      { name: 'Audit log streaming (SIEM integration)', included: true },
      { name: 'White-label options', included: true },
      { name: 'Migration assistance', included: true },
      { name: 'Training & onboarding sessions', included: true },
      { name: 'Custom contract terms', included: true },
    ],
    cta: 'Contact Sales',
    popular: false,
  },
];

const currentPlan: string = 'pro';
const billingCycle = 'monthly';

export default function Billing() {
  const [selectedCycle, setSelectedCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleUpgrade = async (planId: string) => {
    setIsProcessing(true);
    await new Promise(r => setTimeout(r, 2000));
    setIsProcessing(false);
    if (planId === 'enterprise') {
      toast({ title: 'Contact sales', description: 'Our team will reach out to you shortly.' });
    } else {
      toast({ title: 'Redirecting to Stripe', description: 'Opening payment page...' });
    }
  };

  const handleDowngrade = async () => {
    setIsProcessing(true);
    await new Promise(r => setTimeout(r, 1000));
    setIsProcessing(false);
    toast({ title: 'Plan updated', description: 'Your plan has been downgraded.' });
  };

  const getPrice = (plan: typeof plans[0]) => {
    if (plan.price === null) return 'Custom';
    const price = selectedCycle === 'yearly' ? plan.price * 10 : plan.price;
    return `$${price}`;
  };

  const getPeriod = (plan: typeof plans[0]) => {
    if (plan.price === null) return '';
    return selectedCycle === 'yearly' ? '/user/year (save 17%)' : `/${plan.period}`;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Billing & Plans</h1>
        <p className="text-muted-foreground">Manage your subscription, payment methods, and billing history</p>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <Label className="mr-3">Billing Cycle</Label>
          <div className="inline-flex items-center p-1 bg-muted rounded-2xl">
            <Button variant={selectedCycle === 'monthly' ? 'default' : 'ghost'} size="sm" onClick={() => setSelectedCycle('monthly')} className="rounded-xl">Monthly</Button>
            <Button variant={selectedCycle === 'yearly' ? 'default' : 'ghost'} size="sm" onClick={() => setSelectedCycle('yearly')} className="rounded-xl">Yearly <Badge variant="secondary" className="ml-1 text-xs chip-success">Save 17%</Badge></Button>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="chip bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
            <CheckCircle className="w-3 h-3 mr-1" />
            Pro Plan Active
          </Badge>
          <Button variant="outline" size="sm" className="rounded-xl" onClick={() => toast({ title: 'Download', description: 'Downloading latest invoice...' })}><Download className="w-4 h-4 mr-1" />Invoice</Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {plans.map(plan => (
          <Card key={plan.id} className={cn('relative flex flex-col rounded-2xl border-border/60', plan.popular && 'border-primary-500 ring-2 ring-primary-500/20', plan.id === currentPlan && 'ring-2 ring-green-500')}>
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-gradient-to-r from-primary-500 to-primary-700 text-white shadow-lg">Most Popular</Badge>
              </div>
            )}
            {plan.id === currentPlan && !plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg" variant="default">Current Plan</Badge>
              </div>
            )}
            <CardHeader>
              <div className="text-center">
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-4 flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-bold">{getPrice(plan)}</span>
                  <span className="text-muted-foreground">{getPeriod(plan)}</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
              <ul className="space-y-3">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    {feature.included ? (
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    ) : (
                      <X className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5 opacity-50" />
                    )}
                    <span className={cn('text-sm', !feature.included && 'text-muted-foreground line-through')}>{feature.name}</span>
                  </li>
                ))}
              </ul>
              <Button
                className="w-full mt-auto rounded-xl"
                variant={plan.id === currentPlan ? 'outline' : plan.popular ? 'default' : 'outline'}
                onClick={() => handleUpgrade(plan.id)}
                disabled={plan.id === currentPlan || isProcessing}
              >
                {isProcessing && plan.id !== currentPlan ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : plan.cta}
              </Button>
              {plan.id === currentPlan && plan.id !== 'free' && (
                <Button variant="ghost" className="w-full text-destructive rounded-xl" onClick={handleDowngrade} disabled={isProcessing}>
                  Downgrade to Free
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="payment" className="space-y-6">
        <TabsList className="rounded-2xl p-1 grid w-full grid-cols-3">
          <TabsTrigger value="payment" className="rounded-xl">Payment Method</TabsTrigger>
          <TabsTrigger value="invoices" className="rounded-xl">Invoices</TabsTrigger>
          <TabsTrigger value="usage" className="rounded-xl">Usage</TabsTrigger>
        </TabsList>

        <TabsContent value="payment">
          <Card className="rounded-2xl border-border/60">
            <CardHeader><CardTitle>Payment Method</CardTitle><CardDescription>Manage your default payment method for automatic billing</CardDescription></CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 border border-border/60 rounded-xl">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-8 bg-gradient-to-r from-blue-600 to-blue-400 rounded flex items-center justify-center"><CreditCard className="w-5 h-5 text-white" /></div>
                  <div>
                    <p className="font-medium">Visa ending in 4242</p>
                    <p className="text-sm text-muted-foreground">Expires 12/2026</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="chip">Default</Badge>
                  <Button variant="outline" size="sm" className="rounded-xl">Update</Button>
                  <Button variant="ghost" size="sm" className="rounded-xl text-destructive">Remove</Button>
                </div>
              </div>
              <Separator className="my-4" />
              <Button variant="outline" className="rounded-xl" onClick={() => toast({ title: 'Add payment', description: 'Opening Stripe portal...' })}><Plus className="w-4 h-4 mr-2" />Add Payment Method</Button>
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-border/60">
            <CardHeader><CardTitle>Billing Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2"><Label>Company Name</Label><Input defaultValue="Acme Corporation" className="rounded-xl" /></div>
                <div className="space-y-2"><Label>VAT / Tax ID</Label><Input placeholder="Optional" className="rounded-xl" /></div>
                <div className="space-y-2"><Label>Billing Email</Label><Input type="email" defaultValue="billing@acme.com" className="rounded-xl" /></div>
                <div className="space-y-2"><Label>Address</Label><textarea className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" rows={3} defaultValue="123 Market St\nSan Francisco, CA 94102\nUSA" /></div>
              </div>
              <Button className="rounded-xl" onClick={() => toast({ title: 'Saved', description: 'Billing information updated.' })}>Save Changes</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices">
          <Card className="rounded-2xl border-border/60">
            <CardHeader><CardTitle>Invoice History</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { id: 'INV-2024-001', date: 'Jun 1, 2024', amount: '$120.00', status: 'paid', period: 'May 2024' },
                  { id: 'INV-2024-002', date: 'May 1, 2024', amount: '$120.00', status: 'paid', period: 'Apr 2024' },
                  { id: 'INV-2024-003', date: 'Apr 1, 2024', amount: '$120.00', status: 'paid', period: 'Mar 2024' },
                  { id: 'INV-2024-004', date: 'Mar 1, 2024', amount: '$0.00', status: 'paid', period: 'Feb 2024 (Free)' },
                ].map(invoice => (
                  <div key={invoice.id} className="flex items-center justify-between p-4 border border-border/60 rounded-xl">
                    <div>
                      <p className="font-medium">{invoice.id}</p>
                      <p className="text-sm text-muted-foreground">{invoice.period} • {invoice.date}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-medium">{invoice.amount}</span>
                      <Badge variant={invoice.status === 'paid' ? 'success' : 'outline'} className="chip">
                        {invoice.status === 'paid' ? <CheckCircle className="w-3 h-3 mr-1" /> : <AlertCircle className="w-3 h-3 mr-1" />}
                        {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                      </Badge>
                      <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => toast({ title: 'Download', description: `Downloading invoice ${invoice.id}...` })}><Download className="w-4 h-4" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="usage">
          <Card className="rounded-2xl border-border/60">
            <CardHeader><CardTitle>Current Period Usage</CardTitle><CardDescription>Track your usage against plan limits</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Team Members', current: 12, limit: 'Unlimited', unit: '', icon: Users, color: 'text-blue-500' },
                  { label: 'Memories Stored', current: 45230, limit: 'Unlimited', unit: '', icon: Database, color: 'text-green-500' },
                  { label: 'Search Queries', current: 1247, limit: 'Unlimited', unit: '/month', icon: Search, color: 'text-purple-500' },
                  { label: 'AI Summaries', current: 892, limit: 'Unlimited', unit: '/month', icon: Sparkles, color: 'text-orange-500' },
                ].map(metric => (
                  <div key={metric.label} className="p-4 border border-border/60 rounded-xl card-hover">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <metric.icon className={cn('w-5 h-5', metric.color)} />
                        <span className="font-medium">{metric.label}</span>
                      </div>
                      <Badge variant="success" className="chip-success">Unlimited</Badge>
                    </div>
                    <div className="text-3xl font-bold">{metric.current.toLocaleString()}</div>
                    <p className="text-sm text-muted-foreground">This period</p>
                  </div>
                ))}
              </div>
              <Separator />
              <div>
                <h4 className="font-medium mb-4">Integration Sync Status</h4>
                <div className="space-y-3">
                  {[
                    { name: 'Slack', status: 'synced', lastSync: '2 hours ago', items: 1247 },
                    { name: 'Gmail', status: 'synced', lastSync: '30 minutes ago', items: 3421 },
                    { name: 'Google Drive', status: 'synced', lastSync: '1 hour ago', items: 892 },
                    { name: 'Notion', status: 'pending', lastSync: 'Never', items: 0 },
                    { name: 'GitHub', status: 'error', lastSync: '2 days ago', items: 156 },
                  ].map(integration => (
                    <div key={integration.name} className="flex items-center justify-between p-3 border border-border/60 rounded-xl card-hover">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-muted">{integration.name.charAt(0)}</div>
                        <div>
                          <p className="font-medium">{integration.name}</p>
                          <p className="text-sm text-muted-foreground">{integration.items.toLocaleString()} items • Last sync: {integration.lastSync}</p>
                        </div>
                      </div>
                      <Badge variant={
                        integration.status === 'synced' ? 'success' :
                        integration.status === 'pending' ? 'secondary' : 'destructive'
                      } className="chip">
                        {integration.status === 'synced' && <CheckCircle className="w-3 h-3 mr-1" />}
                        {integration.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                        {integration.status === 'error' && <AlertCircle className="w-3 h-3 mr-1" />}
                        {integration.status.charAt(0).toUpperCase() + integration.status.slice(1)}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
