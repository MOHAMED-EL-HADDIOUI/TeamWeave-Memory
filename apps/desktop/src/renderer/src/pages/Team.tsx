import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Plus, Search, SlidersHorizontal, MoreVertical, Edit, Trash2, Loader2, User, Shield, Crown, Mail, Key, Bell, Eye, EyeOff, Activity, LogOut, Send, X, Check, AlertTriangle, Users, Download, Settings, ShieldCheck, Globe, Lock, Unlock, Calendar, RefreshCw, Send as SendIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

const mockMembers = [
  { id: '1', userId: 'u1', name: 'Sarah Chen', email: 'sarah@company.com', avatar: '', role: 'OWNER', joinedAt: '2024-01-15', lastActive: '2h ago', status: 'active' },
  { id: '2', userId: 'u2', name: 'Mike Johnson', email: 'mike@company.com', avatar: '', role: 'ADMIN', joinedAt: '2024-02-20', lastActive: '30m ago', status: 'active' },
  { id: '3', userId: 'u3', name: 'Alex Kim', email: 'alex@company.com', avatar: '', role: 'MEMBER', joinedAt: '2024-03-10', lastActive: '1d ago', status: 'active' },
  { id: '4', userId: 'u4', name: 'Jordan Smith', email: 'jordan@company.com', avatar: '', role: 'MEMBER', joinedAt: '2024-04-05', lastActive: '5d ago', status: 'away' },
  { id: '5', userId: 'u5', name: 'Taylor Brown', email: 'taylor@company.com', avatar: '', role: 'VIEWER', joinedAt: '2024-05-01', lastActive: '2w ago', status: 'inactive' },
];

const pendingInvites = [
  { id: 'i1', email: 'newmember@company.com', role: 'MEMBER', invitedBy: 'Sarah Chen', invitedAt: '2024-06-20', expiresAt: '2024-06-27' },
];

const roleOptions = [
  { value: 'OWNER', label: 'Owner', description: 'Full control including billing and team deletion' },
  { value: 'ADMIN', label: 'Admin', description: 'Manage members, integrations, and settings' },
  { value: 'MEMBER', label: 'Member', description: 'Full access to memories, search, and integrations' },
  { value: 'VIEWER', label: 'Viewer', description: 'Read-only access to memories and search' },
];

export default function Team() {
  const [query, setQuery] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isInviting, setIsInviting] = useState(false);
  const [inviteData, setInviteData] = useState({ email: '', role: 'MEMBER', message: '' });

  const { data: members } = useQuery({
    queryKey: ['team-members', query, filterRole, filterStatus],
    queryFn: async () => {
      await new Promise(r => setTimeout(r, 200));
      let filtered = mockMembers;
      if (query) {
        filtered = filtered.filter(m => m.name.toLowerCase().includes(query.toLowerCase()) || m.email.toLowerCase().includes(query.toLowerCase()));
      }
      if (filterRole !== 'all') filtered = filtered.filter(m => m.role === filterRole);
      if (filterStatus !== 'all') filtered = filtered.filter(m => m.status === filterStatus);
      return filtered;
    },
  });

  const inviteMutation = useMutation({
    mutationFn: async (data: typeof inviteData) => {
      await new Promise(r => setTimeout(r, 1000));
      return { ...data, id: Date.now().toString(), invitedAt: new Date().toISOString().split('T')[0], expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] };
    },
    onSuccess: () => { setIsInviting(false); setInviteData({ email: '', role: 'MEMBER', message: '' }); },
  });

  const resendInviteMutation = useMutation({
    mutationFn: async (id: string) => { await new Promise(r => setTimeout(r, 500)); return id; },
  });

  const cancelInviteMutation = useMutation({
    mutationFn: async (id: string) => { await new Promise(r => setTimeout(r, 500)); return id; },
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ id, role }: { id: string; role: string }) => { await new Promise(r => setTimeout(r, 500)); return { id, role }; },
  });

  const removeMemberMutation = useMutation({
    mutationFn: async (id: string) => { await new Promise(r => setTimeout(r, 500)); return id; },
  });

  const getRoleBadge = (role: string) => {
    const badges: Record<string, { variant: 'default' | 'outline' | 'secondary' | 'destructive'; icon?: React.ReactNode }> = {
      OWNER: { variant: 'default', icon: <Crown className="w-3 h-3 mr-1" /> },
      ADMIN: { variant: 'secondary', icon: <Shield className="w-3 h-3 mr-1" /> },
      MEMBER: { variant: 'outline', icon: <User className="w-3 h-3 mr-1" /> },
      VIEWER: { variant: 'outline', icon: <Eye className="w-3 h-3 mr-1" /> },
    };
    return badges[role] || { variant: 'outline' };
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, { variant: 'default' | 'outline' | 'secondary' | 'destructive' | 'success' | 'warning'; color?: string }> = {
      active: { variant: 'success', color: 'text-green-700' },
      away: { variant: 'warning', color: 'text-yellow-700' },
      inactive: { variant: 'secondary', color: 'text-gray-700' },
    };
    return badges[status] || { variant: 'outline' };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Team Members</h1>
          <p className="text-muted-foreground">Manage team members, roles, and invitations</p>
        </div>
        <Dialog open={isInviting} onOpenChange={setIsInviting}>
          <DialogTrigger asChild><Button size="lg" className="rounded-xl"><Plus className="w-4 h-4 mr-2" /> Invite Member</Button></DialogTrigger>
          <DialogContent className="max-w-md rounded-2xl">
            <DialogHeader><DialogTitle>Invite Team Member</DialogTitle><DialogDescription>Send an invitation email to add a new member to your team</DialogDescription></DialogHeader>
            <form onSubmit={e => { e.preventDefault(); inviteMutation.mutate(inviteData); }} className="space-y-4">
              <div className="space-y-2"><Label htmlFor="email">Email Address</Label><Input id="email" type="email" value={inviteData.email} onChange={e => setInviteData({...inviteData, email: e.target.value})} placeholder="colleague@company.com" autoFocus className="rounded-xl" /></div>
              <div className="space-y-2"><Label htmlFor="role">Role</Label><Select value={inviteData.role} onValueChange={v => setInviteData({...inviteData, role: v})}><SelectTrigger className="rounded-xl"><SelectValue placeholder="Select role" /></SelectTrigger><SelectContent>{roleOptions.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-2"><Label htmlFor="message">Personal Message (optional)</Label><Textarea id="message" value={inviteData.message} onChange={e => setInviteData({...inviteData, message: e.target.value})} placeholder="Add a personal note..." rows={3} className="rounded-xl" /></div>
              <DialogFooter><Button type="button" variant="outline" className="rounded-xl" onClick={() => setIsInviting(false)}>Cancel</Button><Button type="submit" className="rounded-xl" disabled={inviteMutation.isPending || !inviteData.email}>{inviteMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 'Send Invitation'}</Button></DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="members" className="space-y-6">
        <TabsList className="rounded-2xl p-1 grid w-full grid-cols-2">
          <TabsTrigger value="members" className="rounded-xl">Members ({mockMembers.length})</TabsTrigger>
          <TabsTrigger value="invitations" className="rounded-xl">Invitations ({pendingInvites.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="members">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" /><Input placeholder="Search members..." value={query} onChange={e => setQuery(e.target.value)} className="pl-11" /></div>
            <DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" className="gap-2 rounded-xl"><SlidersHorizontal className="w-4 h-4" /> Role: {filterRole === 'all' ? 'All' : filterRole}</Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuLabel>Filter by Role</DropdownMenuLabel><DropdownMenuSeparator />{['all', 'OWNER', 'ADMIN', 'MEMBER', 'VIEWER'].map(r => <DropdownMenuItem key={r} onClick={() => setFilterRole(r)}>{r === 'all' ? 'All Roles' : r}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
            <DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" className="gap-2 rounded-xl"><SlidersHorizontal className="w-4 h-4" /> Status: {filterStatus === 'all' ? 'All' : filterStatus}</Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuLabel>Filter by Status</DropdownMenuLabel><DropdownMenuSeparator />{['all', 'active', 'away', 'inactive'].map(s => <DropdownMenuItem key={s} onClick={() => setFilterStatus(s)}>{s === 'all' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
          </div>

          {members && members.length > 0 ? (
            <div className="space-y-4">
              {members.map((member, idx) => {
                const roleBadge = getRoleBadge(member.role);
                const statusBadge = getStatusBadge(member.status);
                const isCurrentUser = member.userId === 'u1';
                return (
                  <Card key={member.id} className={cn('card-hover border-border/60 rounded-2xl animate-fade-in-up', `animate-delay-${(idx % 5) * 100}`, isCurrentUser && 'ring-2 ring-primary-500/50')}>
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center text-lg font-semibold text-muted-foreground">{member.name.split(' ').map(n => n[0]).join('')}</div>
                          <span className={cn(
                            'absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-background',
                            member.status === 'active' && 'bg-green-500',
                            member.status === 'away' && 'bg-yellow-500',
                            member.status === 'inactive' && 'bg-gray-400'
                          )} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold">{member.name} {isCurrentUser && <Badge variant="secondary" className="chip text-xs">You</Badge>}</h4>
                            <Badge variant={roleBadge.variant} className="chip">{roleBadge.icon}{member.role}</Badge>
                            <Badge variant={statusBadge.variant as any} className="chip">{member.status}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{member.email}</p>
                          <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
                            <span>Joined {new Date(member.joinedAt).toLocaleDateString()}</span>
                            <span>Last active {member.lastActive}</span>
                          </div>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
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
                            {!isCurrentUser && (
                              <DropdownMenuItem className="text-destructive" onClick={() => removeMemberMutation.mutate(member.id)}><Trash2 className="w-4 h-4 mr-2" />Remove from Team</DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="text-center py-12 rounded-2xl border-border/60"><CardContent><User className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" /><h3 className="text-lg font-medium mb-2">No members found</h3><p className="text-muted-foreground mb-4">Try adjusting your filters</p></CardContent></Card>
          )}
        </TabsContent>

        <TabsContent value="invitations">
          <Card className="rounded-2xl border-border/60">
            <CardHeader className="flex flex-row items-center justify-between"><CardTitle>Pending Invitations</CardTitle></CardHeader>
            <CardContent>
              {pendingInvites.length > 0 ? (
                <div className="space-y-4">
                  {pendingInvites.map(invite => (
                    <div key={invite.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-xl border border-border/60">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium">{invite.email}</span>
                          <Badge variant="outline" className="chip">{invite.role}</Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>Invited by {invite.invitedBy}</span>
                          <span>Expires {new Date(invite.expiresAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" className="rounded-xl" onClick={() => resendInviteMutation.mutate(invite.id)}><SendIcon className="w-4 h-4 mr-1" />Resend</Button>
                        <Button variant="outline" size="sm" className="rounded-xl text-destructive" onClick={() => cancelInviteMutation.mutate(invite.id)}><X className="w-4 h-4" /></Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12"><Mail className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" /><h3 className="text-lg font-medium mb-2">No pending invitations</h3><p className="text-muted-foreground mb-4">Invite team members to join your workspace</p><Button className="rounded-xl" onClick={() => setIsInviting(true)}><Plus className="w-4 h-4 mr-2" />Invite Member</Button></div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
