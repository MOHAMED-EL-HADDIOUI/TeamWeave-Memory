'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { Brain, Shield, Search, Zap, Users, Lock } from 'lucide-react';

const features = [
  { icon: Brain, title: 'AI-Powered Summaries', desc: 'Automatic summaries of Slack, email, and documents' },
  { icon: Search, title: 'Semantic Search', desc: 'Find anything instantly with vector similarity search' },
  { icon: Users, title: 'Knowledge Graph', desc: 'Auto-generated entity relationships and connections' },
  { icon: Zap, title: 'Auto-Sync Integrations', desc: 'Slack, Gmail, Outlook, Google Drive, and more' },
  { icon: Shield, title: 'Privacy-First', desc: 'End-to-end encryption, audit logs, data ownership' },
  { icon: Lock, title: 'Multi-Team SSO', desc: 'SAML, OIDC, and role-based access control' },
];

export default function LandingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'authenticated') router.push('/dashboard');
  }, [status, router]);

  if (status === 'loading') return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white dark:from-gray-900 dark:to-gray-950">
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl">TeamWeave Memory</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground">Features</Link>
            <Link href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground">Pricing</Link>
            <Link href="/auth/signin" className="text-sm font-medium text-muted-foreground hover:text-foreground">Sign In</Link>
            <Link href="/auth/signup" className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700">
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6 animate-fade-in">
              Your Team&apos;s <span className="text-primary-600">Collective Memory</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto animate-slide-up">
              Automatically capture, organize, and search every conversation, document, and decision.
              AI-powered summaries, knowledge graphs, and semantic search for modern teams.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up">
              <Link href="/auth/signup" className="w-full sm:w-auto bg-primary-600 text-white px-8 py-3 rounded-lg font-medium text-lg hover:bg-primary-700 transition-colors">
                Start Free - No Credit Card
              </Link>
              <Link href="#demo" className="w-full sm:w-auto border-2 border-border bg-background px-8 py-3 rounded-lg font-medium text-lg hover:border-primary-500 transition-colors">
                Watch Demo
              </Link>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">SOC 2 Type II • GDPR • End-to-End Encryption</p>
          </div>
        </section>

        <section id="features" className="py-20 lg:py-32 bg-background/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Everything Your Team Needs to Remember</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Powerful features built for how modern teams actually work</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, i) => (
                <div key={i} className="bg-background p-6 rounded-xl border border-border hover:border-primary-500/50 transition-all duration-300 animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
                  <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 lg:py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold mb-6">Search Like You Think, Not Like You Type</h2>
                <p className="text-muted-foreground text-lg mb-6">
                  Semantic search understands context and meaning. Find that decision from last quarter&apos;s Slack thread,
                  the attachment from an email six months ago, or the meeting notes about the API redesign.
                </p>
                <ul className="space-y-3">
                  {['Natural language queries', 'Filter by source, date, author, type', 'Related memory suggestions', 'Search across all integrations'].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-muted-foreground">
                      <Search className="w-5 h-5 text-primary-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-background border border-border rounded-xl p-8 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-transparent" />
                <div className="relative space-y-4 font-mono text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <kbd className="px-2 py-1 bg-muted rounded">⌘</kbd>
                    <kbd className="px-2 py-1 bg-muted rounded">K</kbd>
                    <span>Open command palette</span>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4 border border-border">
                    <div className="text-primary-500 mb-2">🔍 Search memories...</div>
                    <div className="text-muted-foreground">"Q3 budget decision"</div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 p-2 bg-muted/30 rounded border border-border">
                      <Brain className="w-4 h-4 text-primary-500" />
                      <span>Slack #finance • Dec 15 • Sarah Chen</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-muted/30 rounded border border-border">
                      <Search className="w-4 h-4 text-primary-500" />
                      <span>Email: "Q3 Budget Approval" • Dec 14</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-muted/30 rounded border border-border">
                      <Users className="w-4 h-4 text-primary-500" />
                      <span>Drive: "Budget_Final_v3.xlsx" • Dec 10</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="pricing" className="py-20 lg:py-32 bg-background/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">All plans include a 14-day free trial. No credit card required.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {[
                { name: 'Starter', price: '$0', period: '/month', features: ['Up to 5 team members', '10K memories/month', 'Slack + Email sync', 'Basic search', '7-day retention', 'Community support'], cta: 'Start Free', popular: false },
                { name: 'Pro', price: '$12', period: '/user/month', features: ['Unlimited members', 'Unlimited memories', 'All integrations', 'Semantic search', 'Knowledge graph', 'AI summaries', '90-day retention', 'Priority support', 'SSO (SAML/OIDC)'], cta: 'Start Trial', popular: true },
                { name: 'Enterprise', price: 'Custom', period: '', features: ['Everything in Pro', 'Unlimited retention', 'Custom integrations', 'On-premise option', 'Dedicated support', 'SLA guarantee', 'Advanced analytics', 'Audit logs export', 'Custom encryption'], cta: 'Contact Sales', popular: false },
              ].map((plan) => (
                <div key={plan.name} className={`relative bg-background border border-border rounded-xl p-6 ${plan.popular ? 'border-primary-500 ring-2 ring-primary-500/20' : ''}`}>
                  {plan.popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary-500 text-white text-xs font-medium px-3 py-1 rounded-full">Most Popular</div>}
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-4xl font-bold">{plan.price}</span>
                      <span className="text-muted-foreground">{plan.period}</span>
                    </div>
                  </div>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Check className="w-4 h-4 text-primary-500 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <button className={`w-full py-3 rounded-lg font-medium transition-colors ${plan.popular ? 'bg-primary-600 text-white hover:bg-primary-700' : 'bg-muted text-foreground hover:bg-muted/80'}`}>
                    {plan.cta}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 lg:py-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">Ready to Remember Everything?</h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
              Join thousands of teams who never lose track of decisions, conversations, or knowledge again.
            </p>
            <Link href="/auth/signup" className="inline-flex items-center gap-2 bg-primary-600 text-white px-8 py-4 rounded-lg font-medium text-lg hover:bg-primary-700 transition-colors">
              <Zap className="w-5 h-5" />
              Start Free Trial
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/50 py-12 bg-background/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 font-bold mb-4">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <span>TeamWeave Memory</span>
              </div>
              <p className="text-muted-foreground text-sm">AI-powered team knowledge base with semantic search, knowledge graphs, and automated sync.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#" className="hover:text-foreground">Features</Link></li>
                <li><Link href="#" className="hover:text-foreground">Pricing</Link></li>
                <li><Link href="#" className="hover:text-foreground">Integrations</Link></li>
                <li><Link href="#" className="hover:text-foreground">API Docs</Link></li>
                <li><Link href="#" className="hover:text-foreground">Changelog</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#" className="hover:text-foreground">About</Link></li>
                <li><Link href="#" className="hover:text-foreground">Blog</Link></li>
                <li><Link href="#" className="hover:text-foreground">Careers</Link></li>
                <li><Link href="#" className="hover:text-foreground">Press</Link></li>
                <li><Link href="#" className="hover:text-foreground">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#" className="hover:text-foreground">Privacy</Link></li>
                <li><Link href="#" className="hover:text-foreground">Terms</Link></li>
                <li><Link href="#" className="hover:text-foreground">Security</Link></li>
                <li><Link href="#" className="hover:text-foreground">Cookies</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border/50 pt-8 text-center text-sm text-muted-foreground">
            © 2024 TeamWeave Memory. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}