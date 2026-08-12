import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Plus, Search, Filter, MoreVertical, Edit, Trash2, Clock, Bell, Check, Calendar, Flag, Loader2, ChevronLeft, ChevronRight, X, Download, Share2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn, formatDate, formatRelativeTime } from '@/lib/utils';

const mockReminders = [
  { id: '1', type: 'FOLLOW_UP', title: 'Follow up on Q4 budget', description: 'Check with Sarah on budget approval status', dueAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), status: 'PENDING', memoryId: '1', snoozedUntil: null },
  { id: '2', type: 'DEADLINE', title: 'Contract review deadline', description: 'Acme Corp contract renewal due', dueAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), status: 'PENDING', memoryId: '2', snoozedUntil: null },
  { id: '3', type: 'MEETING', title: 'Weekly team sync', description: 'Regular Monday sync meeting', dueAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), status: 'PENDING', memoryId: null, snoozedUntil: null },
  { id: '4', type: 'TASK', title: 'Update API documentation', description: 'Add OAuth2 refresh token guide', dueAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), status: 'COMPLETED', memoryId: '3', snoozedUntil: null, completedAt: new Date() },
  { id: '5', type: 'CUSTOM', title: 'Send quarterly report', description: 'Q3 report to leadership', dueAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), status: 'SNOOZED', memoryId: null, snoozedUntil: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) },
  { id: '6', type: 'FOLLOW_UP', title: 'Review PR #234', description: 'Auth refactor PR needs review', dueAt: new Date(Date.now() + 3 * 60 * 60 * 1000), status: 'PENDING', memoryId: null, snoozedUntil: null },
];

const typeIcons = {
  FOLLOW_UP: Flag,
  DEADLINE: Calendar,
  MEETING: Clock,
  TASK: Check,
  CUSTOM: Bell,
};

const typeColors = {
  FOLLOW_UP: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  DEADLINE: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  MEETING: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  TASK: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  CUSTOM: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
};

const typeRingColors = {
  FOLLOW_UP: 'ring-orange-500/20',
  DEADLINE: 'ring-red-500/20',
  MEETING: 'ring-blue-500/20',
  TASK: 'ring-green-500/20',
  CUSTOM: 'ring-purple-500/20',
};

const statusChipClasses: Record<string, string> = {
  PENDING: 'chip chip-warning',
  SNOOZED: 'chip chip-primary',
  COMPLETED: 'chip chip-success',
  DISMISSED: 'chip chip-destructive',
};

export default function Reminders() {
  const [query, setQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [isCreating, setIsCreating] = useState(false);
  const [newReminder, setNewReminder] = useState({
    title: '',
    description: '',
    type: 'FOLLOW_UP' as const,
    dueAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
  });

  const { data: reminders } = useQuery({
    queryKey: ['reminders', query, filterStatus, filterType, page],
    queryFn: async () => {
      await new Promise(r => setTimeout(r, 200));
      let filtered = mockReminders;
      if (query) {
        filtered = filtered.filter(r =>
          r.title.toLowerCase().includes(query.toLowerCase()) ||
          r.description?.toLowerCase().includes(query.toLowerCase())
        );
      }
      if (filterStatus !== 'all') {
        filtered = filtered.filter(r => r.status === filterStatus);
      }
      if (filterType !== 'all') {
        filtered = filtered.filter(r => r.type === filterType);
      }
      return filtered.sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof newReminder) => {
      await new Promise(r => setTimeout(r, 300));
      return { ...data, id: Date.now().toString(), status: 'PENDING', snoozedUntil: null };
    },
    onSuccess: () => {
      setIsCreating(false);
      setNewReminder({ title: '', description: '', type: 'FOLLOW_UP', dueAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16) });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await new Promise(r => setTimeout(r, 200));
      return { id, status };
    },
  });

  const snoozeMutation = useMutation({
    mutationFn: async ({ id, until }: { id: string; until: Date }) => {
      await new Promise(r => setTimeout(r, 200));
      return { id, snoozedUntil: until };
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await new Promise(r => setTimeout(r, 200));
      return id;
    },
  });

  const statuses = ['all', 'PENDING', 'SNOOZED', 'COMPLETED', 'DISMISSED'];
  const types = ['all', 'FOLLOW_UP', 'DEADLINE', 'MEETING', 'TASK', 'CUSTOM'];

  const snoozeOptions = [
    { label: '1 hour', hours: 1 },
    { label: '3 hours', hours: 3 },
    { label: 'Tomorrow', days: 1 },
    { label: 'Next week', days: 7 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reminders</h1>
          <p className="text-muted-foreground">Stay on top of follow-ups, deadlines, and important tasks</p>
        </div>
        <Dialog open={isCreating} onOpenChange={setIsCreating}>
          <DialogTrigger asChild>
            <Button size="lg" className="rounded-xl"><Plus className="w-4 h-4 mr-2" /> Add Reminder</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md rounded-2xl">
            <DialogHeader>
              <DialogTitle>Create Reminder</DialogTitle>
              <DialogDescription>Set a reminder for yourself or link it to a memory</DialogDescription>
            </DialogHeader>
            <form onSubmit={e => { e.preventDefault(); createMutation.mutate(newReminder); }} className="space-y-4">
              <div className="space-y-2"><Label htmlFor="title">Title</Label><Input id="title" value={newReminder.title} onChange={e => setNewReminder({...newReminder, title: e.target.value})} placeholder="What do you need to do?" className="rounded-xl" /></div>
              <div className="space-y-2"><Label htmlFor="description">Description (optional)</Label><Textarea id="description" value={newReminder.description} onChange={e => setNewReminder({...newReminder, description: e.target.value})} placeholder="Add details..." rows={3} className="rounded-xl" /></div>
              <div className="space-y-2"><Label htmlFor="type">Type</Label><Select value={newReminder.type} onValueChange={v => setNewReminder({...newReminder, type: v as any})}><SelectTrigger className="rounded-xl"><SelectValue placeholder="Select type" /></SelectTrigger><SelectContent className="rounded-xl">{types.slice(1).map(t => <SelectItem key={t} value={t}>{t.replace('_', ' ')}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-2"><Label htmlFor="dueAt">Due Date & Time</Label><Input id="dueAt" type="datetime-local" value={newReminder.dueAt} onChange={e => setNewReminder({...newReminder, dueAt: e.target.value})} className="rounded-xl" /></div>
              <DialogFooter><Button type="button" variant="outline" className="rounded-xl" onClick={() => setIsCreating(false)}>Cancel</Button><Button type="submit" className="rounded-xl" disabled={createMutation.isPending}>{createMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 'Create Reminder'}</Button></DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="rounded-2xl border-border/60">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" /><Input placeholder="Search reminders..." value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} className="pl-11 rounded-xl" /></div>
            <DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" className="gap-2 rounded-xl"><Filter className="w-4 h-4" /> Status: {filterStatus === 'all' ? 'All' : filterStatus}</Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="rounded-xl"><DropdownMenuLabel>Filter by Status</DropdownMenuLabel><DropdownMenuSeparator />{statuses.map(s => <DropdownMenuItem key={s} onClick={() => setFilterStatus(s)}>{s === 'all' ? 'All Statuses' : s}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
            <DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" className="gap-2 rounded-xl"><Filter className="w-4 h-4" /> Type: {filterType === 'all' ? 'All' : filterType}</Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="rounded-xl"><DropdownMenuLabel>Filter by Type</DropdownMenuLabel><DropdownMenuSeparator />{types.map(t => <DropdownMenuItem key={t} onClick={() => setFilterType(t)}>{t === 'all' ? 'All Types' : t.replace('_', ' ')}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
          </div>

          {reminders && reminders.length > 0 ? (
            <div className="space-y-3">
              {reminders.map((reminder, idx) => {
                const Icon = typeIcons[reminder.type as keyof typeof typeIcons] || Bell;
                const typeColor = typeColors[reminder.type as keyof typeof typeColors] || typeColors.FOLLOW_UP;
                const typeRing = typeRingColors[reminder.type as keyof typeof typeRingColors] || 'ring-orange-500/20';
                const isOverdue = new Date(reminder.dueAt) < new Date() && reminder.status === 'PENDING';
                const isDueSoon = new Date(reminder.dueAt) < new Date(Date.now() + 24 * 60 * 60 * 1000) && reminder.status === 'PENDING';

                return (
                  <Card key={reminder.id} className={cn('rounded-2xl border-border/60 card-hover transition-all', isOverdue && 'border-red-500/60 ring-1 ring-red-500/10', reminder.status === 'COMPLETED' && 'opacity-60', `animate-fade-in-up animate-delay-${idx * 100}`)}>
                    <CardContent className="p-5">
                      <div className="flex gap-4">
                        <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ring-1', typeColor, typeRing)}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-start gap-2 mb-2">
                            <h4 className={cn('font-semibold', reminder.status === 'COMPLETED' && 'line-through text-muted-foreground')}>{reminder.title}</h4>
                            <span className={cn('chip', typeColor.replace('bg-', 'chip-').replace(' text-', ' chip-').split(' ')[0])}>
                              {reminder.type.replace('_', ' ').toLowerCase()}
                            </span>
                            <span className={statusChipClasses[reminder.status] || 'chip'}>{reminder.status}</span>
                          </div>
                          {reminder.description && <p className="text-muted-foreground text-sm mb-3">{reminder.description}</p>}
                          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /><span className={cn(isOverdue && 'text-red-500 font-medium', isDueSoon && 'text-orange-500')}>{formatDate(reminder.dueAt)} at {new Date(reminder.dueAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></div>
                            {reminder.snoozedUntil && <div className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /><span>Snoozed until {formatRelativeTime(reminder.snoozedUntil)}</span></div>}
                            {reminder.memoryId && <div className="flex items-center gap-1.5"><Flag className="w-3.5 h-3.5" /><span>Linked to memory</span></div>}
                          </div>
                        </div>
                        <div className="flex flex-col gap-1 flex-shrink-0">
                          {reminder.status === 'PENDING' && (
                            <>
                              <Button variant="outline" size="icon" className="h-8 w-8 rounded-xl hover:-translate-y-0.5 transition-all hover:border-green-500/50 hover:text-green-500" onClick={() => updateStatusMutation.mutate({ id: reminder.id, status: 'COMPLETED' })}><Check className="w-4 h-4 text-green-500" /></Button>
                              <Popover><PopoverTrigger asChild><Button variant="outline" size="icon" className="h-8 w-8 rounded-xl hover:-translate-y-0.5 transition-all"><Clock className="w-4 h-4" /></Button></PopoverTrigger><PopoverContent className="w-40 p-1.5 rounded-xl" align="end">{snoozeOptions.map(opt => <button key={opt.label} onClick={() => { const until = new Date(); if (opt.hours) until.setHours(until.getHours() + opt.hours); if (opt.days) until.setDate(until.getDate() + opt.days); snoozeMutation.mutate({ id: reminder.id, until }); }} className="w-full px-3 py-1.5 text-sm text-left rounded-lg hover:bg-accent transition-colors">{opt.label}</button>)}</PopoverContent></Popover>
                            </>
                          )}
                          {reminder.status === 'SNOOZED' && (
                            <Button variant="outline" size="icon" className="h-8 w-8 rounded-xl hover:-translate-y-0.5 transition-all" onClick={() => updateStatusMutation.mutate({ id: reminder.id, status: 'PENDING' })}><Clock className="w-4 h-4 text-orange-500" /></Button>
                          )}
                          <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl opacity-60 hover:opacity-100 transition-opacity"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="rounded-xl"><DropdownMenuItem className="rounded-lg" onClick={() => updateStatusMutation.mutate({ id: reminder.id, status: reminder.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED' })}>{reminder.status === 'COMPLETED' ? 'Mark Incomplete' : 'Mark Complete'}</DropdownMenuItem><DropdownMenuItem className="rounded-lg text-destructive" onClick={() => deleteMutation.mutate(reminder.id)}><Trash2 className="w-4 h-4 mr-2" />Delete</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="text-center py-12 rounded-2xl border-border/60"><CardContent><Bell className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" /><h3 className="text-lg font-medium mb-2">No reminders found</h3><p className="text-muted-foreground mb-4">Try adjusting your filters, or create your first reminder</p><Button className="rounded-xl" onClick={() => setIsCreating(true)}><Plus className="w-4 h-4 mr-2" />Create Reminder</Button></CardContent></Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
