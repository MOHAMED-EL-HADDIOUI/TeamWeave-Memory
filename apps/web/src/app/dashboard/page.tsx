'use client';

import { useSession } from 'next-auth/react';
import { useQuery } from '@tanstack/react-query';
import { Brain, Search, GitBranch, Bell, Zap, Users, TrendingUp, Clock, MessageSquare, Mail, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import Link from 'next/link';

const stats = [
  { name: 'Total Memories', value: '12.4K', change: '+12%', icon: Brain, color: 'text-primary-500', bg: 'bg-primary-100 dark:bg-primary-900/30' },
  { name: 'This Week', value: '342', change: '+8%', icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-900/30' },
  { name: 'Active Integrations', value: '5', change: '0', icon: Zap, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' },
  { name: 'Pending Reminders', value: '7', change: '-2', icon: Clock, color: 'text-orange-500', bg: 'bg-orange-100 dark:bg-orange-900/30' },
];

const recentMemories = [
  { id: '1', type: 'MESSAGE', title: 'Q4 Planning Decision', source: 'Slack #leadership', time: '2h ago', author: 'Sarah Chen', excerpt: 'Decided to move forward with the new architecture proposal...' },
  { id: '2', type: 'EMAIL', title: 'Contract Renewal - Acme Corp', source: 'Gmail', time: '4h ago', author: 'Legal Team', excerpt: 'Please review the updated terms for the Acme Corp renewal...' },
  { id: '3', type: 'DOCUMENT', title: 'API Design Doc v2.1', source: 'Google Drive', time: '6h ago', author: 'Mike Johnson', excerpt: 'Updated the authentication flow section with new OAuth2 details...' },
  { id: '4', type: 'MESSAGE', title: 'Bug Fix Deployed', source: 'Slack #engineering', time: '8h ago', author: 'Alex Kim', excerpt: 'Hotfix for the payment processing issue is now live...' },
  { id: '5', type: 'MEETING', title: 'Weekly Sync Notes', source: 'Calendar', time: '1d ago', author: 'Team Lead', excerpt: 'Action items: 1. Update docs 2. Review PRs 3. Plan sprint...' },
];

const typeIcons = {
  MESSAGE: MessageSquare,
  EMAIL: Mail,
  DOCUMENT: FileText,
  MEETING: Users,
  TASK: Clock,
  NOTE: FileText,
  EVENT: Clock,
  DECISION: TrendingUp,
  CONTACT: Users,
  FILE: FileText,
};

export default function DashboardPage() {
  const { data: session } = useSession();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {session?.user?.name?.split(' ')[0]}! Here&apos;s what&apos;s happening.</p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/dashboard/search">Search Memories</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard/memories/new">Add Memory</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.name}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.name}</CardTitle>
              <div className={cn(stat.bg, 'p-2 rounded-lg')}>
                <stat.icon className={cn('h-4 w-4', stat.color)} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className={cn('text-xs text-muted-foreground', stat.change.startsWith('+') ? 'text-green-500' : stat.change.startsWith('-') ? 'text-red-500' : '')}>
                {stat.change} vs last week
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="md:col-span-4 lg:col-span-4">
          <CardHeader>
            <CardTitle>Recent Memories</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {recentMemories.map((memory) => {
                const Icon = typeIcons[memory.type as keyof typeof typeIcons] || FileText;
                return (
                  <Link key={memory.id} href={`/dashboard/memories/${memory.id}`} className="flex items-start gap-4 p-4 hover:bg-muted/50 transition-colors">
                    <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0', getTypeColor(memory.type))}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium truncate">{memory.title}</h4>
                        <span className="text-xs text-muted-foreground">{memory.source}</span>
                      </div>
                      <p className="text-sm text-muted-foreground truncate">{memory.excerpt}</p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                        <Avatar className="h-5 w-5">
                          <AvatarFallback className="text-xs">{memory.author[0]}</AvatarFallback>
                        </Avatar>
                        <span>{memory.author} • {memory.time}</div>                    </div>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start gap-3" asChild>
              <Link href="/dashboard/integrations/new?type=slack">
                <MessageSquare className="w-4 h-4 text-purple-500" />
                Connect Slack
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-3" asChild>
              <Link href="/dashboard/integrations/new?type=gmail">
                <Mail className="w-4 h-4 text-red-500" />
                Connect Gmail
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-3" asChild>
              <Link href="/dashboard/integrations/new?type=drive">
                <FileText className="w-4 h-4 text-blue-500" />
                Connect Google Drive
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-3" asChild>
              <Link href="/dashboard/memories/new">
                <Brain className="w-4 h-4 text-primary-500" />
                Create Memory
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-3" asChild>
              <Link href="/dashboard/reminders/new">
                <Clock className="w-4 h-4 text-orange-500" />
                Set Reminder
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-3" asChild>
              <Link href="/dashboard/team/invite">
                <Users className="w-4 h-4 text-green-500" />
                Invite Team Members
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Top Topics This Week</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {['API Design', 'Q4 Planning', 'Bug Fixes', 'Client Onboarding', 'Security Audit', 'Performance', 'Documentation', 'Testing'].map((topic) => (
                <span key={topic} className="px-3 py-1 bg-muted rounded-full text-sm font-medium">
                  {topic}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function getTypeColor(type: string) {
  switch (type) {
    case 'MESSAGE': return 'bg-purple-100 dark:bg-purple-900/30';
    case 'EMAIL': return 'bg-red-100 dark:bg-red-900/30';
    case 'DOCUMENT': return 'bg-blue-100 dark:bg-blue-900/30';
    case 'MEETING': return 'bg-green-100 dark:bg-green-900/30';
    default: return 'bg-gray-100 dark:bg-gray-800';
  }
}