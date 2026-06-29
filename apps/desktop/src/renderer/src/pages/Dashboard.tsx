import { useQuery } from '@tanstack/react-query';
import { Brain, TrendingUp, Zap, Clock, Search, Plus, MessageSquare, Mail, FileText, Users, Clock as ClockIcon, Download, Share2, Flag, MoreVertical, Edit, Trash2, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from './ui/dropdown-menu';
import { cn, formatRelativeTime, truncate } from '../lib/utils';
import { Link } from 'react-router-dom';

const stats = [
  { name: 'Total Memories', value: '12.4K', change: '+12%', icon: Brain, color: 'text-primary-500', bg: 'bg-primary/10' },
  { name: 'This Week', value: '342', change: '+8%', icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-500/10' },
  { name: 'Active Integrations', value: '5', change: '0', icon: Zap, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { name: 'Pending Reminders', value: '7', change: '-2', icon: ClockIcon, color: 'text-orange-500', bg: 'bg-orange-500/10' },
];

const recentMemories = [
  { id: '1', type: 'MESSAGE', title: 'Q4 Planning Decision', source: 'Slack #leadership', time: '2h ago', author: 'Sarah Chen', excerpt: 'Decided to move forward with the new architecture proposal...', tags: ['decision', 'architecture', 'q4'] },
  { id: '2', type: 'EMAIL', title: 'Contract Renewal - Acme Corp', source: 'Gmail', time: '4h ago', author: 'Legal Team', excerpt: 'Please review the updated terms for the Acme Corp renewal...', tags: ['contract', 'legal', 'acme'] },
  { id: '3', type: 'DOCUMENT', title: 'API Design Doc v2.1', source: 'Google Drive', time: '6h ago', author: 'Mike Johnson', excerpt: 'Updated the authentication flow section with new OAuth2 details...', tags: ['api', 'auth', 'docs'] },
  { id: '4', type: 'MESSAGE', title: 'Bug Fix Deployed', source: 'Slack #engineering', time: '8h ago', author: 'Alex Kim', excerpt: 'Hotfix for the payment processing issue is now live...', tags: ['bug', 'payment', 'hotfix'] },
  { id: '5', type: 'MEETING', title: 'Weekly Sync Notes', source: 'Calendar', time: '1d ago', author: 'Team Lead', excerpt: 'Action items: 1. Update docs 2. Review PRs 3. Plan sprint...', tags: ['meeting', 'sync', 'action-items'] },
];

const typeIcons = {
  MESSAGE: MessageSquare,
  EMAIL: Mail,
  DOCUMENT: FileText,
  MEETING: Users,
  TASK: ClockIcon,
  NOTE: FileText,
  EVENT: ClockIcon,
  DECISION: TrendingUp,
  CONTACT: Users,
  FILE: FileText,
};

const typeColors = {
  MESSAGE: 'bg-purple-500/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400',
  EMAIL: 'bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-red-400',
  DOCUMENT: 'bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400',
  MEETING: 'bg-green-500/10 text-green-600 dark:bg-green-500/20 dark:text-green-400',
  DEFAULT: 'bg-gray-500/10 text-gray-600 dark:bg-gray-500/20 dark:text-gray-400',
};

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here&apos;s what&apos;s happening with your team&apos;s memory.</p>
        </div>
        <div className="flex gap-2">
          <Button asChild><Link to="/search"><Search className="w-4 h-4 mr-2" />Search Memories</Link></Button>
          <Button variant="outline" asChild><Link to="/memories/new"><Plus className="w-4 h-4 mr-2" />Add Memory</Link></Button>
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
                const typeColor = typeColors[memory.type as keyof typeof typeColors] || typeColors.DEFAULT;
                return (
                  <Link key={memory.id} to={`/memories/${memory.id}`} className="flex items-start gap-4 p-4 hover:bg-muted/50 transition-colors">
                    <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0', typeColor)}>
                      <Icon className="w-5 h-5" />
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
                        <span>{memory.author} • {memory.time}</span>
                      </div>
                    </div>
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
              <Link to="/integrations/new?type=slack"><MessageSquare className="w-4 h-4 text-purple-500" />Connect Slack</Link>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-3" asChild>
              <Link to="/integrations/new?type=gmail"><Mail className="w-4 h-4 text-red-500" />Connect Gmail</Link>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-3" asChild>
              <Link to="/integrations/new?type=drive"><FileText className="w-4 h-4 text-blue-500" />Connect Google Drive</Link>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-3" asChild>
              <Link to="/memories/new"><Brain className="w-4 h-4 text-primary-500" />Create Memory</Link>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-3" asChild>
              <Link to="/reminders/new"><ClockIcon className="w-4 h-4 text-orange-500" />Set Reminder</Link>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-3" asChild>
              <Link to="/team/invite"><Users className="w-4 h-4 text-green-500" />Invite Team Members</Link>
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
                <span key={topic} className="px-3 py-1 bg-muted rounded-full text-sm font-medium">{topic}</span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}