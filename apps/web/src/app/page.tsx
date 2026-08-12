'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { Brain, Shield, Search, Zap, Users, Lock, Check, ArrowRight, Sparkles, Layers, Globe, Star, ChevronRight, Quote, Menu, X, MessageSquare, FileText, GitBranch, Bell } from 'lucide-react';
import { Logo } from '@/components/Logo';

const features = [
  { icon: Brain, title: 'AI-Powered Summaries', desc: 'Automatic, intelligent summaries of Slack conversations, emails, and documents — so nothing gets lost.', color: 'from-violet-500 to-purple-600', gradient: 'group-hover:shadow-purple-500/25' },
  { icon: Search, title: 'Semantic Vector Search', desc: 'Find any conversation, decision, or document instantly — even if you cant remember the exact words.', color: 'from-blue-500 to-cyan-500', gradient: 'group-hover:shadow-blue-500/25' },
  { icon: Users, title: 'Auto-Generated Knowledge Graph', desc: 'Watch your teams knowledge map itself: people, projects, decisions, and their relationships — surfaced automatically.', color: 'from-emerald-500 to-teal-500', gradient: 'group-hover:shadow-emerald-500/25' },
  { icon: Zap, title: 'Multi-Source Auto-Sync', desc: 'Slack, Gmail, Outlook, Google Drive, Notion, GitHub — your knowledge stays current without lifting a finger.', color: 'from-amber-500 to-orange-500', gradient: 'group-hover:shadow-amber-500/25' },
  { icon: Shield, title: 'Enterprise-Grade Security', desc: 'End-to-end encryption, SOC 2 compliance, audit logs, and role-based access. Your data stays yours.', color: 'from-rose-500 to-pink-500', gradient: 'group-hover:shadow-rose-500/25' },
  { icon: Lock, title: 'SSO & Access Control', desc: 'SAML/OIDC single sign-on, granular role-based permissions, and automated user provisioning.', color: 'from-indigo-500 to-violet-500', gradient: 'group-hover:shadow-indigo-500/25' },
];

const stats = [
  { value: '10K+', label: 'Memories indexed per team / month' },
  { value: '12+', label: 'Integrations supported' },
  { value: '99.9%', label: 'Uptime SLA' },
  { value: '< 500ms', label: 'Average search latency' },
];

const testimonials = [
  { quote: 'We went from losing decisions in Slack threads to having a searchable knowledge base. Game changer for our remote team.', author: 'Sarah Chen', role: 'CTO, Acme Corp', rating: 5 },
  { quote: 'The knowledge graph alone is worth it. We discovered connections between projects wed never seen before.', author: 'Mike Johnson', role: 'Engineering Lead, BuildRight', rating: 5 },
  { quote: 'Set up took 5 minutes. Now every Slack thread, email, and document is automatically captured and searchable.', author: 'Alex Kim', role: 'Product Manager, ScaleUp', rating: 5 },
];

export default function LandingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'authenticated') router.push('/dashboard');
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-hero">
        <div className="flex flex-col items-center gap-4">
          <Logo size="md" />
          <span className="text-sm text-muted-foreground">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-hidden">
      {/* Noise overlay */}
      <div className="fixed inset-0 bg-noise pointer-events-none z-0" />

      {/* Background gradient orbs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-violet-500/5 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-blue-500/3 blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-border/50 bg-background/70 backdrop-blur-xl supports-[backdrop-filter]:bg-background/50 sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2.5 group">
              <Logo size="sm" />
              <span className="font-bold text-xl tracking-tight">TeamWeave Memory</span>
            </Link>
            <nav className="hidden md:flex items-center gap-8">
              <Link href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Features</Link>
              <Link href="#testimonials" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Testimonials</Link>
              <Link href="#pricing" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Pricing</Link>
              <div className="flex items-center gap-3 pl-8 border-l border-border">
                <Link href="/auth/signin" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
                  Sign In
                </Link>
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all hover:shadow-lg hover:shadow-primary/25 active:scale-[0.98]"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </nav>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 lg:pt-28 lg:pb-32">
            <div className="text-center max-w-4xl mx-auto">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-sm font-medium text-primary mb-8 animate-fade-in">
                <Sparkles className="w-4 h-4" />
                <span>AI-Powered Team Knowledge Base</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold tracking-tight mb-6 text-balance animate-fade-in-up">
                Your Team&apos;s{' '}
                <span className="bg-gradient-to-r from-primary-500 via-primary-600 to-primary-700 bg-clip-text text-transparent">
                  Collective Memory
                </span>
              </h1>
              <p className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed animate-fade-in-up animate-delay-200">
                Automatically capture, organize, and search every Slack conversation, email thread, document, and decision.
                <span className="block mt-1">Never lose track of what your team knows.</span>
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up animate-delay-300">
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold text-lg hover:bg-primary/90 transition-all duration-200 hover:shadow-xl hover:shadow-primary/25 active:scale-[0.98] w-full sm:w-auto justify-center"
                >
                  Start Free
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  href="#demo"
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-card border border-border font-semibold text-lg hover:border-primary/50 hover:bg-accent transition-all duration-200 active:scale-[0.98] w-full sm:w-auto justify-center"
                >
                  <PlayIcon />
                  Watch Demo
                </Link>
              </div>
              <p className="mt-4 text-sm text-muted-foreground animate-fade-in animate-delay-500">
                <span className="inline-flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> SOC 2 Type II</span>
                <span className="mx-2">•</span>
                <span className="inline-flex items-center gap-1"><Lock className="w-3.5 h-3.5" /> GDPR Compliant</span>
                <span className="mx-2">•</span>
                <span className="inline-flex items-center gap-1"><Check className="w-3.5 h-3.5" /> No credit card required</span>
              </p>
            </div>
          </div>
        </section>

        {/* Stats Marquee */}
        <section className="relative border-y border-border/50 bg-background/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, i) => (
                <div key={stat.label} className="text-center animate-fade-in-up" style={{ animationDelay: `${(i + 1) * 100}ms` }}>
                  <div className="text-3xl sm:text-4xl font-bold text-primary mb-1">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Integrated Apps Marquee */}
        <section className="py-16 bg-background/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-center text-sm font-medium text-muted-foreground mb-8 uppercase tracking-wider">Works with your existing tools</p>
            <div className="flex flex-wrap justify-center gap-x-12 gap-y-6 opacity-60">
              {[
                { name: 'Slack', icon: MessageSquare },
                { name: 'Gmail', icon: Mail },
                { name: 'Google Drive', icon: FileText },
                { name: 'GitHub', icon: GitBranch },
                { name: 'Notion', icon: FileText },
                { name: 'Outlook', icon: Mail },
                { name: 'Jira', icon: GitBranch },
                { name: 'Linear', icon: GitBranch },
              ].map((tool) => (
                <div key={tool.name} className="flex items-center gap-2 text-muted-foreground">
                  <tool.icon className="w-5 h-5" />
                  <span className="font-medium text-sm">{tool.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-20 lg:py-28">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 text-balance">
                Everything your team needs to <span className="text-primary">remember</span>
              </h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Powerful features that capture, organize, and surface your team&apos;s collective intelligence automatically.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, i) => (
                <div
                  key={feature.title}
                  className="group relative bg-card border border-border/60 hover:border-primary/30 rounded-2xl p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 animate-fade-in-up"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} style={{ filter: 'blur(40px)', transform: 'translateY(20px)' }} />
                  <div className="relative">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg`}>
                      <feature.icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Search Demo Section */}
        <section className="py-20 lg:py-28 bg-background/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="animate-fade-in-up">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 text-balance">
                  Search the way you <span className="text-primary">think</span>
                </h2>
                <p className="text-muted-foreground text-lg mb-6 leading-relaxed">
                  Semantic search understands context and meaning, not just keywords. Find that Slack thread from last quarter,
                  the critical email from six months ago, or the meeting notes about the API redesign — instantly.
                </p>
                <ul className="space-y-3">
                  {[
                    'Natural language queries — "the budget decision Sarah made last quarter"',
                    'Cross-source search across Slack, email, Drive, and more',
                    'Smart filters by source, date, author, type, and content',
                    'Related memory suggestions that surface what you didn\'t know to ask'
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-muted-foreground">
                      <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check className="w-3 h-3 text-primary" />
                      </div>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="relative animate-fade-in-up animate-delay-200">
                {/* Decorative gradient */}
                <div className="absolute -inset-4 bg-gradient-to-br from-primary-500/20 via-transparent to-violet-500/20 rounded-3xl blur-xl" />
                <div className="relative bg-card border border-border/60 rounded-2xl p-6 shadow-xl overflow-hidden">
                  <div className="absolute inset-0 bg-noise opacity-30 pointer-events-none" />
                  <div className="relative space-y-4">
                    {/* Search bar */}
                    <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-xl border border-border/50">
                      <Search className="w-5 h-5 text-muted-foreground" />
                      <span className="text-muted-foreground flex-1">Search memories...</span>
                      <kbd className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 bg-background border rounded-md text-xs text-muted-foreground font-mono">
                        <span>⌘</span>K
                      </kbd>
                    </div>
                    {/* Search results */}
                    <div className="space-y-2">
                      {[
                        { icon: MessageSquare, color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/30', title: '"Q3 budget decision"', subtitle: 'Slack #finance · Dec 15 · Sarah Chen' },
                        { icon: Mail, color: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/30', title: '"Budget Approval"', subtitle: 'Email · Dec 14 · Legal Team' },
                        { icon: FileText, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30', title: '"Budget_Final_v3.xlsx"', subtitle: 'Google Drive · Dec 10 · Finance' },
                      ].map((result, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors cursor-pointer border border-transparent hover:border-border/50">
                          <div className={`w-9 h-9 rounded-lg ${result.bg} flex items-center justify-center flex-shrink-0`}>
                            <result.icon className={`w-4 h-4 ${result.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{result.title}</p>
                            <p className="text-xs text-muted-foreground">{result.subtitle}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section id="testimonials" className="py-20 lg:py-28">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 text-balance">
                Loved by <span className="text-primary">teams</span> worldwide
              </h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                See what teams are saying about how TeamWeave Memory transformed their workflow.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {testimonials.map((t, i) => (
                <div key={i} className="bg-card border border-border/60 rounded-2xl p-6 animate-fade-in-up" style={{ animationDelay: `${i * 150}ms` }}>
                  <div className="flex gap-0.5 mb-4">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <Quote className="w-6 h-6 text-primary/30 mb-3" />
                  <p className="text-muted-foreground mb-6 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                  <div className="flex items-center gap-3 pt-4 border-t border-border/50">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-sm font-semibold">
                      {t.author.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{t.author}</p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="py-20 lg:py-28 bg-background/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 text-balance">
                Simple, <span className="text-primary">transparent</span> pricing
              </h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                All plans include a 14-day free trial. No credit card required.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {[
                { name: 'Starter', price: '$0', period: '/month', desc: 'Perfect for small teams getting started', features: ['Up to 5 team members', '10K memories/month', 'Slack + Email sync', 'Basic search', '7-day retention', 'Community support'], cta: 'Get Started', popular: false, color: 'from-blue-500 to-cyan-500' },
                { name: 'Pro', price: '$12', period: '/user/month', desc: 'For growing teams that need AI intelligence', features: ['Unlimited members', 'Unlimited memories', 'All integrations', 'Semantic search', 'Knowledge graph', 'AI summaries', '90-day retention', 'Priority support', 'SSO (SAML/OIDC)'], cta: 'Start 14-Day Trial', popular: true, color: 'from-primary-500 to-primary-700' },
                { name: 'Enterprise', price: 'Custom', period: '', desc: 'For large organizations with advanced needs', features: ['Everything in Pro', 'Unlimited retention', 'Custom integrations', 'On-premise option', 'Dedicated support', 'SLA guarantee', 'Advanced analytics', 'Audit logs', 'BYOK encryption'], cta: 'Contact Sales', popular: false, color: 'from-violet-500 to-purple-600' },
              ].map((plan, i) => (
                <div
                  key={plan.name}
                  className={`relative bg-card border ${plan.popular ? 'border-primary/40 ring-1 ring-primary/20' : 'border-border/60'} rounded-2xl p-6 flex flex-col transition-all duration-300 hover:shadow-xl hover:-translate-y-1 animate-fade-in-up`}
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-primary-500 to-primary-700 text-white text-xs font-semibold shadow-lg">
                        <Sparkles className="w-3 h-3" />
                        Most Popular
                      </span>
                    </div>
                  )}
                  <div className="mb-6">
                    <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{plan.desc}</p>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold">{plan.price}</span>
                      <span className="text-muted-foreground text-sm">{plan.period}</span>
                    </div>
                  </div>
                  <ul className="space-y-2.5 mb-8 flex-1">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-sm">
                        <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/auth/signup"
                    className={`inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
                      plan.popular
                        ? 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20'
                        : 'bg-accent text-accent-foreground hover:bg-accent/80'
                    }`}
                  >
                    {plan.cta}
                    {plan.popular && <ArrowRight className="w-4 h-4" />}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="relative py-20 lg:py-28 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 via-primary-600/5 to-violet-500/10" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6 text-balance">
              Ready to remember <span className="text-primary">everything</span>?
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
              Join thousands of teams who never lose track of decisions, conversations, or knowledge again.
            </p>
            <Link
              href="/auth/signup"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold text-lg hover:bg-primary/90 transition-all shadow-xl hover:shadow-2xl hover:shadow-primary/30 active:scale-[0.98]"
            >
              <Sparkles className="w-5 h-5" />
              Start Free Trial
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/50 bg-background/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-1">
              <Link href="/" className="flex items-center gap-2 font-bold mb-4">
                <Logo size="sm" />
                <span>TeamWeave Memory</span>
              </Link>
              <p className="text-muted-foreground text-sm leading-relaxed">
                AI-powered team knowledge base with semantic search, knowledge graphs, and automated sync.
              </p>
            </div>
            {[
              { title: 'Product', links: ['Features', 'Pricing', 'Integrations', 'API Docs', 'Changelog'] },
              { title: 'Company', links: ['About', 'Blog', 'Careers', 'Press', 'Contact'] },
              { title: 'Legal', links: ['Privacy', 'Terms', 'Security', 'Cookies', 'GDPR'] },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="font-semibold mb-4 text-sm">{col.title}</h4>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link}>
                      <Link href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                        {link}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-border/50 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} TeamWeave Memory. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <Link href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                <span className="sr-only">Twitter</span>
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" /></svg>
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                <span className="sr-only">GitHub</span>
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" /></svg>
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function PlayIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  );
}

function Mail({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}
