'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Plus, Search, MoreVertical, Loader2, Shield, User, Eye, EyeOff, Send, X, Mail, Users, Filter, SlidersHorizontal, CheckCircle, AlertCircle, Clock, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

const mockMembers = [
  { id: '1', userId: 'u1', name: 'Sarah Chen', email: 'sarah@company.com', role: 'OWNER', status: 'active', joinedAt: '2024-01-15', lastActive: '2 minutes ago', avatar: '' },
  { id: '2', userId: 'u2', name: 'Mike Johnson', email: 'mike@company.com', role: 'ADMIN', status: 'active', joinedAt: '2024-01-20', lastActive: '1 hour ago', avatar: '' },
  { id: '3', userId: 'u3', name: 'Alex Kim', email: 'alex@company.com', role: 'MEMBER', status: 'active', joinedAt: '2024-02-01', lastActive: '3 hours ago', avatar: '' },
  { id: '4', userId: 'u4', name: 'Emma Wilson', email: 'emma@company.com', role: 'MEMBER', status: 'away', joinedAt: '2024-02-15', lastActive: '2 days ago', avatar: '' },
  { id: '5', userId: 'u5', name: 'David Park', email: 'david@company.com', role: 'VIEWER', status: 'inactive', joinedAt: '2024-03-01', lastActive: '1 week ago', avatar: '' },
];

const pendingInvites = [
  { id: 'inv1', email: 'newmember@company.com', role: 'MEMBER', invitedBy: 'Sarah Chen', expiresAt: '2024-12-20' },
];

const roleConfig: Record<string, { label: string; icon: React.ComponentType<{ className?: string }>; color: string }> = {
  OWNER: { label: 'Owner', icon: Shield, color: 'chip-destructive' },
  ADMIN: { label: 'Admin', icon: Shield, color: 'chip-primary' },
  MEMBER: { label: 'Member', icon: User, color: 'chip' },
  VIEWER: { label: 'Viewer', icon: Eye, color: 'chip' },
};

const statusConfig: Record<string, string> = {
  active: 'chip-success',
  away: 'chip-warning',
  inactive: 'chip',
};

export default function TeamPage() {
  const [query, setQuery] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isInviting, setIsInviting] = useState(false);
  const [inviteData, setInviteData] = useState({ email: '', role: 'MEMBER', message: '' });

  const { data: members } = useQuery({
    queryKey: ['members', query, filterRole, filterStatus],
    queryFn: async () => {
      await new Promise(r => setTimeout(r, 200));
      let filtered = mockMembers;
      if (query) filtered = filtered.filter(m => m.name.toLowerCase().includes(query.toLowerCase()) || m.email.toLowerCase().includes(query.toLowerCase()));
      if (filterRole !== 'all') filtered = filtered.filter(m => m.role === filterRole);
      if (filterStatus !== 'all') filtered = filtered.filter(m => m.status === filterStatus);
      return filtered;
    },
  });

  const inviteMutation = useMutation({
    mutationFn: async (data: typeof inviteData) => { await new Promise(r => setTimeout(r, 1000)); return { ...data, id: Date.now().toString() }; },
    onSuccess: () => { toast({ title: 'Invitation sent' }); setIsInviting(false); setInviteData({ email: '', role: 'MEMBER', message: '' }); },
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ id, role }: { id: string; role: string }) => { await new Promise(r => setTimeout(r, 500)); return { id, role }; },
    onSuccess: () => toast({ title: 'Role updated' }),
  });

  const removeMemberMutation = useMutation({
    mutationFn: async (id: string) => { await new Promise(r => setTimeout(r, 500)); return id; },
    onSuccess: () => toast({ title: 'Member removed' }),
  });

  const resendInviteMutation = useMutation({
    mutationFn: async (id: string) => { await new Promise(r => setTimeout(r, 500)); return id; },
    onSuccess: () => toast({ title: 'Invitation resent' }),
  });

  const cancelInviteMutation = useMutation({
    mutationFn: async (id: string) => { await new Promise(r => setTimeout(r, 500)); return id; },
    onSuccess: () => toast({ title: 'Invitation cancelled' }),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-in-up">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Team</h1>
          <p className="text-muted-foreground">Manage team members, roles, and invitations</p>
        </div>
        <Button onClick={() => setIsInviting(true)} className="rounded-xl h-10"><Plus className="w-4 h-4 mr-2" />Invite Member</Button>
      </div>

      <div className="animate-fade-in-up animate-delay-100">
        <Tabs defaultValue="members">
          <TabsList className="rounded-2xl p-1 mb-6">
            <TabsTrigger value="members" className="rounded-xl">Members ({mockMembers.length})</TabsTrigger>
            <TabsTrigger value="invitations" className="rounded-xl">Invitations ({pendingInvites.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="members">
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Search members..." value={query} onChange={e => setQuery(e.target.value)} className="pl-10 h-10 rounded-xl" />
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild><Button variant="outline" className="gap-2 h-10 rounded-xl"><SlidersHorizontal className="w-4 h-4" /> Role</Button></DropdownMenuTrigger>
                <DropdownMenuContent align="end"><DropdownMenuLabel>Filter by Role</DropdownMenuLabel><DropdownMenuSeparator />{['all', 'OWNER', 'ADMIN', 'MEMBER', 'VIEWER'].map(r => <DropdownMenuItem key={r} onClick={() => setFilterRole(r)}>{r === 'all' ? 'All Roles' : r}</DropdownMenuItem>)}</DropdownMenuContent>
              </DropdownMenu>
              <DropdownMenu>
                <DropdownMenuTrigger asChild><Button variant="outline" className="gap-2 h-10 rounded-xl"><SlidersHorizontal className="w-4 h-4" /> Status</Button></DropdownMenuTrigger>
                <DropdownMenuContent align="end"><DropdownMenuLabel>Filter by Status</DropdownMenuLabel><DropdownMenuSeparator />{['all', 'active', 'away', 'inactive'].map(s => <DropdownMenuItem key={s} onClick={() => setFilterStatus(s)}>{s === 'all' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}</DropdownMenuItem>)}</DropdownMenuContent>
              </DropdownMenu>
            </div>

            {members && members.length > 0 ? (
              <div className="space-y-3">
                {members.map((member, i) => {
                  const roleInfo = roleConfig[member.role] || roleConfig.MEMBER;
                  const RoleIcon = roleInfo.icon;
                  const isCurrentUser = member.userId === 'u1';
                  return (
                    <div key={member.id} className={cn('bg-card border border-border/60 rounded-2xl transition-all duration-200 hover:shadow-md animate-fade-in-up', isCurrentUser && 'ring-1 ring-primary/30')} style={{ animationDelay: `${i * 50}ms` }}>
                      <div className="p-5">
                        <div className="flex items-center gap-4">
                          <div className="relative h-12 w-12 flex-shrink-0">
                            <Avatar className="h-12 w-12">
                              <AvatarFallback className="font-semibold text-sm">{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                            </Avatar>
                            <div className={cn('absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-card', member.status === 'active' ? 'bg-emerald-500' : member.status === 'away' ? 'bg-amber-500' : 'bg-gray-400')} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-0.5">
                              <h4 className="font-semibold">{member.name} {isCurrentUser && <span className="text-xs text-muted-foreground font-normal">(you)</span>}</h4>
                              <span className={roleInfo.color}><RoleIcon className="w-3 h-3 mr-1" />{roleInfo.label}</span>
                              <span className={statusConfig[member.status]}>{member.status}</span>
                            </div>
                            <p className="text-sm text-muted-foreground">{member.email}</p>
                            <p className="text-xs text-muted-foreground mt-1">Joined {new Date(member.joinedAt).toLocaleDateString()} · Last active {member.lastActive}</p>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Member Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              {member.role !== 'OWNER' && (
                                <>
                                  <DropdownMenuItem onClick={() => updateRoleMutation.mutate({ id: member.id, role: 'ADMIN' })} disabled={member.role === 'ADMIN'}><Shield className="w-4 h-4 mr-2" />Make Admin</DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => updateRoleMutation.mutate({ id: member.id, role: 'MEMBER' })} disabled={member.role === 'MEMBER'}><User className="w-4 h-4 mr-2" />Make Member</DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => updateRoleMutation.mutate({ id: member.id, role: 'VIEWER' })} disabled={member.role === 'VIEWER'}><Eye className="w-4 h-4 mr-2" />Make Viewer</DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                </>
                              )}
                              {!isCurrentUser && <DropdownMenuItem className="text-destructive" onClick={() => removeMemberMutation.mutate(member.id)}><X className="w-4 h-4 mr-2" />Remove from Team</DropdownMenuItem>}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-20"><Users className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" /><h3 className="text-lg font-semibold mb-1">No members found</h3><p className="text-muted-foreground text-sm">Try adjusting your filters</p></div>
            )}
          </TabsContent>

          <TabsContent value="invitations">
            <Card className="border-border/60">
              <CardHeader><CardTitle>Pending Invitations</CardTitle></CardHeader>
              <CardContent>
                {pendingInvites.length > 0 ? (
                  <div className="space-y-3">{pendingInvites.map(invite => (
                    <div key={invite.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border border-border/60">
                      <div>
                        <div className="flex items-center gap-2 mb-1"><span className="font-medium">{invite.email}</span><Badge variant="outline" className="text-xs">{invite.role}</Badge></div>
                        <p className="text-xs text-muted-foreground">Invited by {invite.invitedBy} · Expires {new Date(invite.expiresAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex gap-1"><Button variant="outline" size="sm" className="h-8 rounded-lg text-xs" onClick={() => resendInviteMutation.mutate(invite.id)}><Send className="w-3 h-3 mr-1" />Resend</Button><Button variant="outline" size="sm" className="h-8 rounded-lg text-xs text-destructive" onClick={() => cancelInviteMutation.mutate(invite.id)}><X className="w-3 h-3" /></Button></div>
                    </div>
                  ))}</div>
                ) : (
                  <div className="text-center py-12"><Mail className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" /><h3 className="text-lg font-semibold mb-1">No pending invitations</h3><p className="text-muted-foreground text-sm">Invite team members to join your workspace</p></div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Invite Dialog */}
      <Dialog open={isInviting} onOpenChange={setIsInviting}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Invite Team Member</DialogTitle><DialogDescription>Send an invitation to join your TeamWeave Memory workspace</DialogDescription></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); inviteMutation.mutate(inviteData); }} className="space-y-4">
            <div className="space-y-1.5"><Label>Email Address</Label><Input type="email" placeholder="teammate@company.com" value={inviteData.email} onChange={e => setInviteData({...inviteData, email: e.target.value})} className="h-11 rounded-xl" required /></div>
            <div className="space-y-1.5"><Label>Role</Label><Select value={inviteData.role} onValueChange={v => setInviteData({...inviteData, role: v})}><SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Select role" /></SelectTrigger><SelectContent><SelectItem value="ADMIN">Admin - Full access except billing</SelectItem><SelectItem value="MEMBER">Member - Standard access</SelectItem><SelectItem value="VIEWER">Viewer - Read-only access</SelectItem></SelectContent></Select></div>
            <div className="space-y-1.5"><Label>Personal Message (optional)</Label><textarea value={inviteData.message} onChange={e => setInviteData({...inviteData, message: e.target.value})} className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm h-20 resize-none focus:ring-2 focus:ring-ring" placeholder="Add a personal note..." /></div>
            <DialogFooter><Button type="button" variant="outline" onClick={() => setIsInviting(false)}>Cancel</Button><Button type="submit" disabled={inviteMutation.isPending || !inviteData.email}>{inviteMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 'Send Invitation'}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
