'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Plus, Search, MoreVertical, Edit, Trash2, Clock, Bell, Check, Calendar, Flag, Loader2, ChevronLeft, ChevronRight, Sparkles, SlidersHorizontal, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn, formatDate, formatRelativeTime } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

const mockReminders = [
  { id: '1', type: 'FOLLOW_UP', title: 'Follow up on Q4 budget', description: 'Check with Sarah on budget approval status', dueAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), status: 'PENDING' },
  { id: '2', type: 'DEADLINE', title: 'Contract review deadline', description: 'Acme Corp contract renewal due', dueAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), status: 'PENDING' },
  { id: '3', type: 'MEETING', title: 'Weekly team sync', description: 'Regular Monday sync meeting', dueAt: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), status: 'PENDING' },
  { id: '4', type: 'TASK', title: 'Update API documentation', description: 'Add OAuth2 refresh token guide', dueAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), status: 'COMPLETED', completedAt: new Date() },
  { id: '5', type: 'CUSTOM', title: 'Send quarterly report', description: 'Q3 report to leadership', dueAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), status: 'SNOOZED', snoozedUntil: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) },
  { id: '6', type: 'FOLLOW_UP', title: 'Review PR #234', description: 'Auth refactor PR needs review', dueAt: new Date(Date.now() + 3 * 60 * 60 * 1000), status: 'PENDING' },
];

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  FOLLOW_UP: Flag, DEADLINE: Calendar, MEETING: Clock, TASK: Check, CUSTOM: Bell,
};

const typeStyles: Record<string, string> = {
  FOLLOW_UP: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 ring-orange-500/20',
  DEADLINE: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 ring-red-500/20',
  MEETING: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 ring-blue-500/20',
  TASK: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 ring-emerald-500/20',
  CUSTOM: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300 ring-violet-500/20',
};

const statusStyles: Record<string, string> = {
  PENDING: 'chip-warning',
  COMPLETED: 'chip-success',
  SNOOZED: 'chip',
  DISMISSED: 'chip',
};

export default function RemindersPage() {
  const [query, setQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [page, setPage] = useState(1);
  const [isCreating, setIsCreating] = useState(false);
  const [newReminder, setNewReminder] = useState({ title: '', description: '', type: 'FOLLOW_UP', dueAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16) });

  const { data: reminders } = useQuery({
    queryKey: ['reminders', query, filterStatus, filterType, page],
    queryFn: async () => {
      await new Promise(r => setTimeout(r, 200));
      let filtered = mockReminders;
      if (query) filtered = filtered.filter(r => r.title.toLowerCase().includes(query.toLowerCase()) || r.description?.toLowerCase().includes(query.toLowerCase()));
      if (filterStatus !== 'all') filtered = filtered.filter(r => r.status === filterStatus);
      if (filterType !== 'all') filtered = filtered.filter(r => r.type === filterType);
      return filtered.sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof newReminder) => { await new Promise(r => setTimeout(r, 300)); return { ...data, id: Date.now().toString(), status: 'PENDING', snoozedUntil: null }; },
    onSuccess: () => { toast({ title: 'Reminder created', description: "You'll be notified when it's due." }); setIsCreating(false); setNewReminder({ title: '', description: '', type: 'FOLLOW_UP', dueAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16) }); },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => { await new Promise(r => setTimeout(r, 200)); return { id, status }; },
    onSuccess: () => toast({ title: 'Updated', description: 'Reminder status changed.' }),
  });

  const snoozeMutation = useMutation({
    mutationFn: async ({ id, until }: { id: string; until: Date }) => { await new Promise(r => setTimeout(r, 200)); return { id, snoozedUntil: until }; },
    onSuccess: () => toast({ title: 'Snoozed', description: 'Reminder snoozed until selected time.' }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { await new Promise(r => setTimeout(r, 200)); return id; },
    onSuccess: () => toast({ title: 'Deleted', description: 'Reminder removed.' }),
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-in-up">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reminders</h1>
          <p className="text-muted-foreground">Stay on top of follow-ups, deadlines, and important tasks</p>
        </div>
        <Dialog open={isCreating} onOpenChange={setIsCreating}>
          <DialogTrigger asChild>
            <Button className="rounded-xl h-10"><Plus className="w-4 h-4 mr-2" />Add Reminder</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Create Reminder</DialogTitle><DialogDescription>Set a reminder for yourself or link it to a memory</DialogDescription></DialogHeader>
            <form onSubmit={e => { e.preventDefault(); createMutation.mutate(newReminder); }} className="space-y-4">
              <div className="space-y-1.5"><Label>Title</Label><Input value={newReminder.title} onChange={e => setNewReminder({...newReminder, title: e.target.value})} placeholder="What do you need to do?" /></div>
              <div className="space-y-1.5"><Label>Description (optional)</Label><Textarea value={newReminder.description} onChange={e => setNewReminder({...newReminder, description: e.target.value})} placeholder="Add details..." rows={3} /></div>
              <div className="space-y-1.5"><Label>Type</Label><Select value={newReminder.type} onValueChange={v => setNewReminder({...newReminder, type: v as any})}><SelectTrigger className="rounded-xl h-11"><SelectValue placeholder="Select type" /></SelectTrigger><SelectContent>{types.slice(1).map(t => <SelectItem key={t} value={t}>{t.replace('_', ' ')}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-1.5"><Label>Due Date & Time</Label><Input type="datetime-local" value={newReminder.dueAt} onChange={e => setNewReminder({...newReminder, dueAt: e.target.value})} className="rounded-xl h-11" /></div>
              <DialogFooter><Button type="button" variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button><Button type="submit" disabled={createMutation.isPending}>{createMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 'Create Reminder'}</Button></DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 animate-fade-in-up animate-delay-100">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search reminders..." value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} className="pl-10 h-10 rounded-xl" />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="outline" className="gap-2 h-10 rounded-xl"><SlidersHorizontal className="w-4 h-4" /> Status</Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end"><DropdownMenuLabel>Filter by Status</DropdownMenuLabel><DropdownMenuSeparator />{statuses.map(s => <DropdownMenuItem key={s} onClick={() => setFilterStatus(s)}>{s === 'all' ? 'All Statuses' : s}</DropdownMenuItem>)}</DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="outline" className="gap-2 h-10 rounded-xl"><SlidersHorizontal className="w-4 h-4" /> Type</Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end"><DropdownMenuLabel>Filter by Type</DropdownMenuLabel><DropdownMenuSeparator />{types.map(t => <DropdownMenuItem key={t} onClick={() => setFilterType(t)}>{t === 'all' ? 'All Types' : t.replace('_', ' ')}</DropdownMenuItem>)}</DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Reminder List */}
      {reminders && reminders.length > 0 ? (
        <div className="space-y-3">
          {reminders.map((reminder, i) => {
            const Icon = typeIcons[reminder.type] || Bell;
            const typeStyle = typeStyles[reminder.type] || typeStyles.FOLLOW_UP;
            const isOverdue = new Date(reminder.dueAt) < new Date() && reminder.status === 'PENDING';
            const isDueSoon = new Date(reminder.dueAt) < new Date(Date.now() + 24 * 60 * 60 * 1000) && reminder.status === 'PENDING';
            const isCompleted = reminder.status === 'COMPLETED';

            return (
              <div
                key={reminder.id}
                className={cn(
                  'bg-card border border-border/60 rounded-2xl transition-all duration-200 animate-fade-in-up',
                  isOverdue && 'border-red-400/50 bg-red-500/[0.02]',
                  isCompleted && 'opacity-60',
                  !isCompleted && 'hover:shadow-md hover:-translate-y-0.5'
                )}
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="p-5">
                  <div className="flex gap-4">
                    <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ring-1', typeStyle)}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-start gap-2 mb-1">
                        <h4 className={cn('font-semibold', isCompleted && 'line-through text-muted-foreground')}>{reminder.title}</h4>
                        <Badge variant="outline" className={cn('text-[10px] px-1.5 py-0 h-5', typeStyle)}>{reminder.type.replace('_', ' ').toLowerCase()}</Badge>
                        <span className={cn(statusStyles[reminder.status] || 'chip')}>{reminder.status}</span>
                        {isOverdue && <span className="chip-destructive">Overdue</span>}
                        {isDueSoon && !isOverdue && <span className="chip-primary">Due soon</span>}
                      </div>
                      {reminder.description && <p className="text-sm text-muted-foreground mb-2">{reminder.description}</p>}
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          <span className={cn(isOverdue && 'text-red-500 font-medium', isDueSoon && !isOverdue && 'text-orange-500')}>
                            {formatDate(reminder.dueAt)} at {new Date(reminder.dueAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </span>
                      </div>
                    </div>
                    <div className="flex items-start gap-1 flex-shrink-0">
                      {reminder.status === 'PENDING' && (
                        <>
                          <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg" onClick={() => updateStatusMutation.mutate({ id: reminder.id, status: 'COMPLETED' })}><Check className="w-4 h-4 text-emerald-500" /></Button>
                          <Popover>
                            <PopoverTrigger asChild><Button variant="outline" size="icon" className="h-8 w-8 rounded-lg"><Clock className="w-4 h-4" /></Button></PopoverTrigger>
                            <PopoverContent className="w-44 p-2" align="end">
                              <p className="text-xs font-medium text-muted-foreground mb-2 px-1">Snooze for...</p>
                              {snoozeOptions.map(opt => (
                                <button key={opt.label} onClick={() => { const until = new Date(); if (opt.hours) until.setHours(until.getHours() + opt.hours); if (opt.days) until.setDate(until.getDate() + opt.days); snoozeMutation.mutate({ id: reminder.id, until }); }} className="w-full px-3 py-1.5 text-left text-sm hover:bg-accent rounded-lg transition-colors">{opt.label}</button>
                              ))}
                            </PopoverContent>
                          </Popover>
                        </>
                      )}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => updateStatusMutation.mutate({ id: reminder.id, status: reminder.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED' })}>{reminder.status === 'COMPLETED' ? 'Mark Incomplete' : 'Mark Complete'}</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive" onClick={() => deleteMutation.mutate(reminder.id)}><Trash2 className="w-4 h-4 mr-2" />Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
            <Bell className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-1">No reminders found</h3>
          <p className="text-muted-foreground text-sm mb-4">Try adjusting your filters</p>
          <Button onClick={() => setIsCreating(true)} className="rounded-xl"><Plus className="w-4 h-4 mr-2" />Create Reminder</Button>
        </div>
      )}
    </div>
  );
}
