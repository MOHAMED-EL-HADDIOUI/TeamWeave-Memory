'use client';

import { useSession } from 'next-auth/react';
import { Brain, Search, GitBranch, Bell, Zap, Users, TrendingUp, Clock, MessageSquare, Mail, FileText, ArrowRight, Sparkles, ChevronRight, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import Link from 'next/link';

const stats = [
  { name: 'Total Memories', value: '12.4K', change: '+12%', icon: Brain, color: 'text-violet-500', bg: 'bg-violet-100 dark:bg-violet-900/30' },
  { name: 'This Week', value: '342', change: '+8%', icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
  { name: 'Active Integrations', value: '5', change: '—', icon: Zap, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' },
  { name: 'Pending Reminders', value: '7', change: '-2', icon: Clock, color: 'text-amber-500', bg: 'bg-amber-100 dark:bg-amber-900/30' },
];

const recentMemories = [
  { id: '1', type: 'MESSAGE', title: 'Q4 Planning Decision', source: 'Slack #leadership', time: '2h ago', author: 'Sarah Chen', excerpt: 'Decided to move forward with the new architecture proposal...' },
  { id: '2', type: 'EMAIL', title: 'Contract Renewal - Acme Corp', source: 'Gmail', time: '4h ago', author: 'Legal Team', excerpt: 'Please review the updated terms for the Acme Corp renewal...' },
  { id: '3', type: 'DOCUMENT', title: 'API Design Doc v2.1', source: 'Google Drive', time: '6h ago', author: 'Mike Johnson', excerpt: 'Updated the authentication flow section with new OAuth2 details...' },
  { id: '4', type: 'MESSAGE', title: 'Bug Fix Deployed', source: 'Slack #engineering', time: '8h ago', author: 'Alex Kim', excerpt: 'Hotfix for the payment processing issue is now live...' },
  { id: '5', type: 'MEETING', title: 'Weekly Sync Notes', source: 'Calendar', time: '1d ago', author: 'Team Lead', excerpt: 'Action items: 1. Update docs 2. Review PRs 3. Plan sprint...' },
];

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  MESSAGE: MessageSquare, EMAIL: Mail, DOCUMENT: FileText, MEETING: Users,
  TASK: Clock, NOTE: FileText, EVENT: Clock, DECISION: TrendingUp, CONTACT: Users, FILE: FileText,
};

function getTypeStyle(type: string) {
  const styles: Record<string, string> = {
    MESSAGE: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 ring-purple-500/20',
    EMAIL: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 ring-red-500/20',
    DOCUMENT: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 ring-blue-500/20',
    MEETING: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 ring-emerald-500/20',
  };
  return styles[type] || 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const firstName = session?.user?.name?.split(' ')[0] || 'there';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="animate-fade-in-up">
          <h1 className="text-3xl font-bold tracking-tight">Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {firstName}</h1>
          <p className="text-muted-foreground">Here&apos;s what&apos;s happening in your workspace.</p>
        </div>
        <div className="flex gap-2 animate-fade-in-up animate-delay-100">
          <Button asChild className="rounded-xl h-10">
            <Link href="/dashboard/search">
              <Search className="w-4 h-4 mr-2" />
              Search
            </Link>
          </Button>
          <Button variant="outline" className="rounded-xl h-10" asChild>
            <Link href="/dashboard/memories">
              <Plus className="w-4 h-4 mr-2" />
              New Memory
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <div key={stat.name} className="animate-fade-in-up" style={{ animationDelay: `${(i + 1) * 80}ms` }}>
            <Card className="card-hover border-border/60">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.name}</CardTitle>
                <div className={cn(stat.bg, 'p-2 rounded-xl')}>
                  <stat.icon className={cn('h-4 w-4', stat.color)} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className={cn(
                  'text-xs flex items-center gap-1 mt-0.5',
                  stat.change.startsWith('+') ? 'text-emerald-500' : stat.change.startsWith('-') ? 'text-red-500' : 'text-muted-foreground'
                )}>
                  <TrendingUp className="w-3 h-3" />
                  {stat.change} vs last week
                </p>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-7">
        {/* Recent Memories */}
        <div className="lg:col-span-4 animate-fade-in-up animate-delay-200">
          <Card className="border-border/60 overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 pb-4">
              <CardTitle className="text-lg">Recent Memories</CardTitle>
              <Button variant="ghost" size="sm" className="text-muted-foreground gap-1" asChild>
                <Link href="/dashboard/memories">
                  View all <ChevronRight className="w-3 h-3" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/50">
                {recentMemories.map((memory, i) => {
                  const Icon = typeIcons[memory.type] || FileText;
                  return (
                    <Link
                      key={memory.id}
                      href={`/dashboard/memories/${memory.id}`}
                      className="flex items-start gap-4 p-4 hover:bg-muted/50 transition-all duration-150 group"
                    >
                      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ring-1', getTypeStyle(memory.type))}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <h4 className="font-medium text-sm truncate group-hover:text-primary transition-colors">{memory.title}</h4>
                          <span className="text-xs text-muted-foreground flex-shrink-0">{memory.source}</span>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{memory.excerpt}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <Avatar className="h-5 w-5">
                            <AvatarFallback className="text-[10px]">{memory.author[0]}</AvatarFallback>
                          </Avatar>
                          <span className="text-xs text-muted-foreground">{memory.author} · {memory.time}</span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground/0 group-hover:text-muted-foreground/50 transition-all flex-shrink-0 mt-2" />
                    </Link>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions & Topics */}
        <div className="lg:col-span-3 space-y-6">
          {/* Quick Actions */}
          <Card className="border-border/60 animate-fade-in-up animate-delay-300">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { href: '/dashboard/integrations', label: 'Connect Slack', icon: MessageSquare, color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/30' },
                { href: '/dashboard/integrations', label: 'Connect Gmail', icon: Mail, color: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/30' },
                { href: '/dashboard/memories', label: 'Create Memory', icon: Brain, color: 'text-primary', bg: 'bg-primary/10' },
                { href: '/dashboard/reminders', label: 'Set Reminder', icon: Clock, color: 'text-amber-500', bg: 'bg-amber-100 dark:bg-amber-900/30' },
                { href: '/dashboard/team', label: 'Invite Team Members', icon: Users, color: 'text-emerald-500', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
              ].map((action) => (
                <Button variant="ghost" className="w-full justify-start gap-3 h-11 rounded-xl hover:bg-muted/50" asChild key={action.label}>
                  <Link href={action.href}>
                    <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', action.bg)}>
                      <action.icon className={cn('w-4 h-4', action.color)} />
                    </div>
                    {action.label}
                  </Link>
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Top Topics */}
          <Card className="border-border/60 animate-fade-in-up animate-delay-400">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                Trending Topics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {['API Design', 'Q4 Planning', 'Bug Fixes', 'Client Onboarding', 'Security Audit', 'Performance', 'Documentation', 'Testing'].map((topic) => (
                  <span key={topic} className="inline-flex items-center px-3 py-1.5 rounded-xl bg-muted/50 border border-border/50 text-sm font-medium hover:bg-accent transition-colors cursor-pointer">
                    {topic}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
