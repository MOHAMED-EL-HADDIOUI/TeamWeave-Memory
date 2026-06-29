'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Filter, MoreVertical, Edit, Trash2, Loader2, CheckCircle, AlertCircle, Shield, User, Eye, EyeOff, Send, X, Mail, Key, Lock, Unlock, Bell, BellOff, Globe, ShieldCheck, Download, Upload, Share2, Settings, Users, Activity, BarChart3, CreditCard, HelpCircle, LogOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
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
      return { ...data, id: Date.now().toString() };
    },
    onSuccess: () => {
      toast({ title: 'Invitation sent', description: 'The invitation has been sent to the email address.' });
      setIsInviting(false);
      setInviteData({ email: '', role: 'MEMBER', message: '' });
    },
    onError: () => toast({ title: 'Error', description: 'Failed to send invitation', variant: 'destructive' }),
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ id, role }: { id: string; role: string }) => { await new Promise(r => setTimeout(r, 500)); return { id, role }; },
    onSuccess: () => toast({ title: 'Role updated', description: 'Member role has been changed.' }),
  });

  const removeMemberMutation = useMutation({
    mutationFn: async (id: string) => { await new Promise(r => setTimeout(r, 500)); return id; },
    onSuccess: () => toast({ title: 'Member removed', description: 'The member has been removed from the team.' }),
  });

  const resendInviteMutation = useMutation({
    mutationFn: async (id: string) => { await new Promise(r => setTimeout(r, 500)); return id; },
    onSuccess: () => toast({ title: 'Invitation resent', description: 'A new invitation has been sent.' }),
  });

  const cancelInviteMutation = useMutation({
    mutationFn: async (id: string) => { await new Promise(r => setTimeout(r, 500)); return id; },
    onSuccess: () => toast({ title: 'Invitation cancelled', description: 'The invitation has been cancelled.' }),
  });

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'OWNER': return { variant: 'default' as const, icon: <Shield className="w-3 h-3 mr-1" /> };
      case 'ADMIN': return { variant: 'secondary' as const, icon: <ShieldCheck className="w-3 h-3 mr-1" /> };
      case 'MEMBER': return { variant: 'outline' as const, icon: <User className="w-3 h-3 mr-1" /> };
      case 'VIEWER': return { variant: 'outline' as const, icon: <Eye className="w-3 h-3 mr-1" /> };
      default: return { variant: 'outline' as const, icon: <User className="w-3 h-3 mr-1" /> };
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return { variant: 'success' as const };
      case 'away': return { variant: 'warning' as const };
      case 'inactive': return { variant: 'secondary' as const };
      default: return { variant: 'outline' as const };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Team</h1>
          <p className="text-muted-foreground">Manage team members, roles, and invitations</p>
        </div>
        <Button onClick={() => setIsInviting(true)}><Plus className="w-4 h-4 mr-2" /> Invite Member</Button>
      </div>

      <Dialog open={isInviting} onOpenChange={setIsInviting}>
        <DialogTrigger asChild><Button variant="outline"><Plus className="w-4 h-4 mr-2" /> Invite Member</Button></DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Invite Team Member</DialogTitle><DialogDescription>Send an invitation to join your TeamWeave Memory workspace</DialogDescription></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); inviteMutation.mutate(inviteData); }} className="space-y-4">
            <div className="space-y-2"><Label htmlFor="email">Email Address</Label><Input id="email" type="email" placeholder="teammate@company.com" value={inviteData.email} onChange={e => setInviteData({...inviteData, email: e.target.value})} required /></div>
            <div className="space-y-2"><Label htmlFor="role">Role</Label><Select value={inviteData.role} onValueChange={v => setInviteData({...inviteData, role: v})}><SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger><SelectContent><SelectItem value="ADMIN">Admin - Full access except billing</SelectItem><SelectItem value="MEMBER">Member - Standard access</SelectItem><SelectItem value="VIEWER">Viewer - Read-only access</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label htmlFor="message">Personal Message (optional)</Label><textarea id="message" value={inviteData.message} onChange={e => setInviteData({...inviteData, message: e.target.value})} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" rows={3} placeholder="Add a personal note..." /></div>
            <DialogFooter><DialogFooter><Button type="button" variant="outline" onClick={() => setIsInviting(false)}>Cancel</Button><Button type="submit" disabled={inviteMutation.isPending || !inviteData.email}>{inviteMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 'Send Invitation'}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Tabs defaultValue="members" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2"><TabsTrigger value="members">Members ({mockMembers.length})</TabsTrigger><TabsTrigger value="invitations">Invitations ({pendingInvites.length})</TabsTrigger></TabsList>

        <TabsContent value="members">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" /><Input placeholder="Search members..." value={query} onChange={e => setQuery(e.target.value)} className="pl-11" /></div>
            <DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" className="gap-2"><Filter className="w-4 h-4" /> Role: {filterRole === 'all' ? 'All' : filterRole}</Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuLabel>Filter by Role</DropdownMenuLabel><DropdownMenuSeparator />{['all', 'OWNER', 'ADMIN', 'MEMBER', 'VIEWER'].map(r => <DropdownMenuItem key={r} onClick={() => setFilterRole(r)}>{r === 'all' ? 'All Roles' : r}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
            <DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" className="gap-2"><Filter className="w-4 h-4" /> Status: {filterStatus === 'all' ? 'All' : filterStatus}</Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuLabel>Filter by Status</DropdownMenuLabel><DropdownMenuSeparator />{['all', 'active', 'away', 'inactive'].map(s => <DropdownMenuItem key={s} onClick={() => setFilterStatus(s)}>{s === 'all' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
          </div>

          {members && members.length > 0 ? (
            <div className="space-y-4">
              {members.map(member => {
                const roleBadge = getRoleBadge(member.role);
                const statusBadge = getStatusBadge(member.status);
                const isCurrentUser = member.userId === 'u1';
                return (
                  <Card key={member.id} className={cn('transition-colors', isCurrentUser && 'ring-2 ring-primary-500/50')}>
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="relative h-12 w-12"><Avatar className="h-12 w-12"><AvatarImage src={member.avatar} alt={member.name} /><AvatarFallback className="text-lg">{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback></Avatar></div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold">{member.name} {isCurrentUser && <Badge variant="secondary" className="text-xs">You</Badge>}</h4>
                            <Badge variant={roleBadge.variant}>{roleBadge.icon}{member.role}</Badge>
                            <Badge variant={statusBadge.variant as any}>{member.status}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{member.email}</p>
                          <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground"><span>Joined {new Date(member.joinedAt).toLocaleDateString()}</span><span>Last active {member.lastActive}</span></div>
                        </div>
                        <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuLabel>Member Actions</DropdownMenuLabel><DropdownMenuSeparator />{member.role !== 'OWNER' && (<><DropdownMenuItem onClick={() => updateRoleMutation.mutate({ id: member.id, role: 'ADMIN' })} disabled={member.role === 'ADMIN'}><Shield className="w-4 h-4 mr-2" />Make Admin</DropdownMenuItem><DropdownMenuItem onClick={() => updateRoleMutation.mutate({ id: member.id, role: 'MEMBER' })} disabled={member.role === 'MEMBER'}><User className="w-4 h-4 mr-2" />Make Member</DropdownMenuItem><DropdownMenuItem onClick={() => updateRoleMutation.mutate({ id: member.id, role: 'VIEWER' })} disabled={member.role === 'VIEWER'}><Eye className="w-4 h-4 mr-2" />Make Viewer</DropdownMenuItem><DropdownMenuSeparator /></>)}{!isCurrentUser && (<DropdownMenuItem className="text-destructive" onClick={() => removeMemberMutation.mutate(member.id)}><Trash2 className="w-4 h-4 mr-2" />Remove from Team</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="text-center py-12"><CardContent><Users className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" /><h3 className="text-lg font-medium mb-2">No members found</h3><p className="text-muted-foreground mb-4">Try adjusting your filters</p></CardContent></Card>
          )}
        </TabsContent>

        <TabsContent value="invitations">
          <Card><CardHeader className="flex flex-row items-center justify-between"><CardTitle>Pending Invitations</CardTitle></CardHeader><CardContent>{pendingInvites.length > 0 ? (<div className="space-y-4">{pendingInvites.map(invite => (<div key={invite.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg border border-border"><div><div className="flex items-center gap-2 mb-1"><span className="font-medium">{invite.email}</span><Badge variant="outline">{invite.role}</Badge></div><div className="flex items-center gap-4 text-sm text-muted-foreground"><span>Invited by {invite.invitedBy}</span><span>Expires {new Date(invite.expiresAt).toLocaleDateString()}</span></div></div><div className="flex items-center gap-2"><Button variant="outline" size="sm" onClick={() => resendInviteMutation.mutate(invite.id)}><Send className="w-4 h-4 mr-1" />Resend</Button><Button variant="outline" size="sm" onClick={() => cancelInviteMutation.mutate(invite.id)} className="text-destructive"><X className="w-4 h-4" /></Button></div></div>))}</div>) : (<div className="text-center py-12"><Mail className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" /><h3 className="text-lg font-medium mb-2">No pending invitations</h3><p className="text-muted-foreground mb-4">Invite team members to join your workspace</p><Button onClick={() => setIsInviting(true)}><Plus className="w-4 h-4 mr-2" />Invite Member</Button></div>)}</CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}