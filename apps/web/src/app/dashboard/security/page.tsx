'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Save, Loader2, Shield, Key, Eye, EyeOff, Bell, AlertCircle, CheckCircle, Trash2, Download, Copy, Plus, RefreshCw, LogOut, Fingerprint, Smartphone, Laptop, MapPin, Clock, AlertTriangle, Lock, Unlock, Search, MoreVertical, Wifi } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

const mockSessions = [
  { id: '1', device: 'Chrome on macOS', location: 'San Francisco, CA', ip: '192.168.1.1', current: true, lastActive: 'Now', userAgent: 'Mozilla/5.0...' },
  { id: '2', device: 'Safari on iPhone', location: 'San Francisco, CA', ip: '192.168.1.1', current: false, lastActive: '2 hours ago', userAgent: 'Mozilla/5.0...' },
  { id: '3', device: 'Firefox on Windows', location: 'New York, NY', ip: '10.0.0.1', current: false, lastActive: '1 day ago', userAgent: 'Mozilla/5.0...' },
  { id: '4', device: 'Edge on Linux', location: 'London, UK', ip: '172.16.0.1', current: false, lastActive: '3 days ago', userAgent: 'Mozilla/5.0...' },
];

const mockApiKeys = [
  { id: '1', name: 'CI/CD Pipeline', prefix: 'twm_abc123...', createdAt: '2024-01-15', lastUsed: '2 hours ago', scopes: ['memories:read', 'memories:write', 'search:read'] },
  { id: '2', name: 'Analytics Dashboard', prefix: 'twm_def456...', createdAt: '2024-02-20', lastUsed: '1 day ago', scopes: ['search:read', 'graph:read'] },
  { id: '3', name: 'Backup Script', prefix: 'twm_ghi789...', createdAt: '2024-03-10', lastUsed: 'Never', scopes: ['memories:read', 'export:read'] },
];

const mockAuditLogs = [
  { id: '1', action: 'LOGIN', resource: 'Session', details: 'Successful login from Chrome on macOS', ip: '192.168.1.1', timestamp: '2024-06-20T10:30:00Z' },
  { id: '2', action: 'CREATE', resource: 'Memory', details: 'Created memory "Q4 Planning Decision"', ip: '192.168.1.1', timestamp: '2024-06-20T10:35:00Z' },
  { id: '3', action: 'SEARCH', resource: 'Search', details: 'Searched for "budget planning"', ip: '192.168.1.1', timestamp: '2024-06-20T11:00:00Z' },
  { id: '4', action: 'INTEGRATION_SYNC', resource: 'Integration', details: 'Slack sync completed - 47 new items', ip: '192.168.1.1', timestamp: '2024-06-20T12:00:00Z' },
  { id: '5', action: 'EXPORT_DATA', resource: 'Export', details: 'Exported 1,234 memories to JSON', ip: '192.168.1.1', timestamp: '2024-06-20T14:30:00Z' },
];

const availableScopes = ['memories:read', 'memories:write', 'memories:delete', 'search:read', 'search:write', 'graph:read', 'graph:write', 'reminders:read', 'reminders:write', 'integrations:read', 'integrations:write', 'team:read', 'team:write', 'export:read', 'admin:read'];

export default function SecurityPage() {
  const [activeTab, setActiveTab] = useState('sessions');
  const [isCreatingKey, setIsCreatingKey] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyScopes, setNewKeyScopes] = useState<string[]>([]);
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);

  const createKeyMutation = useMutation({
    mutationFn: async ({ name, scopes }: { name: string; scopes: string[] }) => {
      await new Promise(r => setTimeout(r, 1000));
      return { key: 'twm_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15), name, scopes, createdAt: new Date().toISOString().split('T')[0] };
    },
    onSuccess: (data) => { setGeneratedKey(data.key); setIsCreatingKey(false); setNewKeyName(''); setNewKeyScopes([]); toast({ title: 'API Key created' }); },
  });

  const revokeKeyMutation = useMutation({ mutationFn: async (id: string) => { await new Promise(r => setTimeout(r, 500)); return id; }, onSuccess: () => toast({ title: 'API Key revoked' }) });
  const revokeSessionMutation = useMutation({ mutationFn: async (id: string) => { await new Promise(r => setTimeout(r, 500)); return id; }, onSuccess: () => toast({ title: 'Session revoked' }) });

  const tabs = [
    { id: 'sessions', label: 'Active Sessions', icon: Laptop },
    { id: 'api-keys', label: 'API Keys', icon: Key },
    { id: 'audit-log', label: 'Audit Log', icon: Shield },
    { id: '2fa', label: 'Two-Factor Auth', icon: Fingerprint },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="animate-fade-in-up">
        <h1 className="text-3xl font-bold tracking-tight">Security</h1>
        <p className="text-muted-foreground">Manage your account security, sessions, and access tokens</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 rounded-2xl p-1">
          {tabs.map(tab => (
            <TabsTrigger key={tab.id} value={tab.id} className="gap-2 rounded-xl">
              <tab.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="sessions">
          <Card className="border-border/60">
            <CardHeader className="flex flex-row items-center justify-between">
              <div><CardTitle>Active Sessions</CardTitle><CardDescription>Manage your active login sessions across devices</CardDescription></div>
              <Button variant="outline" className="h-9 rounded-xl" onClick={() => toast({ title: 'Sessions revoked', description: 'All other sessions have been logged out.' })}>Revoke All Others</Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockSessions.map(session => (
                  <div key={session.id} className={cn('flex items-center justify-between p-4 rounded-2xl border border-border/60 transition-colors', session.current && 'bg-primary/5 border-primary/20')}>
                    <div className="flex items-center gap-4">
                      <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center ring-1 ring-black/5', session.current ? 'bg-primary/10' : 'bg-muted')}>
                        {session.device.includes('iPhone') ? <Smartphone className="w-5 h-5" /> : <Laptop className="w-5 h-5" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{session.device}</span>
                          {session.current && <span className="chip-primary text-[10px]">Current</span>}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mt-1">
                          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{session.location}</span>
                          <span className="flex items-center gap-1"><Wifi className="w-3 h-3" />{session.ip}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{session.lastActive}</span>
                        </div>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {!session.current && <DropdownMenuItem className="text-destructive" onClick={() => revokeSessionMutation.mutate(session.id)}><Trash2 className="w-4 h-4 mr-2" />Revoke Session</DropdownMenuItem>}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api-keys">
          <Card className="border-border/60">
            <CardHeader className="flex flex-row items-center justify-between">
              <div><CardTitle>API Keys</CardTitle><CardDescription>Manage API keys for programmatic access</CardDescription></div>
              <Dialog open={isCreatingKey} onOpenChange={setIsCreatingKey}>
                <DialogTrigger asChild><Button className="h-9 rounded-xl"><Plus className="w-4 h-4 mr-2" />Create API Key</Button></DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader><DialogTitle>Create New API Key</DialogTitle><DialogDescription>Generate an API key for integrating with TeamWeave Memory</DialogDescription></DialogHeader>
                  <form onSubmit={e => { e.preventDefault(); createKeyMutation.mutate({ name: newKeyName, scopes: newKeyScopes }); }} className="space-y-4">
                    <div className="space-y-1.5"><Label>Key Name</Label><Input value={newKeyName} onChange={e => setNewKeyName(e.target.value)} placeholder="e.g., CI/CD Pipeline" required className="h-11 rounded-xl" /></div>
                    <div className="space-y-1.5"><Label>Scopes</Label><div className="flex flex-wrap gap-1.5">{availableScopes.map(scope => (<label key={scope} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs cursor-pointer hover:bg-accent"><input type="checkbox" checked={newKeyScopes.includes(scope)} onChange={e => setNewKeyScopes(e.target.checked ? [...newKeyScopes, scope] : newKeyScopes.filter(s => s !== scope))} className="rounded" />{scope}</label>))}</div></div>
                    <DialogFooter><Button type="button" variant="outline" onClick={() => setIsCreatingKey(false)}>Cancel</Button><Button type="submit" disabled={createKeyMutation.isPending || !newKeyName || newKeyScopes.length === 0}>{createKeyMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 'Generate Key'}</Button></DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {generatedKey && (
                <div className="mb-6 p-4 bg-muted/30 border border-border/60 rounded-2xl">
                  <div className="flex items-center justify-between mb-2"><Label className="text-sm">Your New API Key</Label><Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg" onClick={() => { navigator.clipboard.writeText(generatedKey); toast({ title: 'Copied' }); }} aria-label="Copy API key"><Copy className="w-3.5 h-3.5" /></Button></div>
                  <div className="flex items-center gap-2"><code className="flex-1 font-mono text-xs bg-background px-3 py-2 rounded-xl border break-all">{showKey ? generatedKey : '••••••••••••••••••••••••••••••••'}</code><Button variant="outline" size="icon" className="h-8 w-8 rounded-lg" onClick={() => setShowKey(!showKey)} aria-label={showKey ? 'Hide API key' : 'Show API key'}>{showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}</Button></div>
                  <p className="text-xs text-muted-foreground mt-2">Store this key securely. It will not be shown again.</p>
                </div>
              )}
              {mockApiKeys.length > 0 ? (
                <div className="space-y-3">
                  {mockApiKeys.map(key => (
                    <div key={key.id} className="flex items-center justify-between p-4 bg-muted/30 border border-border/60 rounded-xl">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1"><span className="text-sm font-medium">{key.name}</span><Badge variant="outline" className="text-[10px]">{key.prefix}</Badge></div>
                        <div className="flex flex-wrap gap-1 mb-1">{key.scopes.map(s => <span key={s} className="chip text-[10px]">{s}</span>)}</div>
                        <p className="text-xs text-muted-foreground">Created {new Date(key.createdAt).toLocaleDateString()} · Last used: {key.lastUsed}</p>
                      </div>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-destructive flex-shrink-0" onClick={() => revokeKeyMutation.mutate(key.id)}><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12"><Key className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" /><h3 className="text-lg font-semibold mb-1">No API keys yet</h3><p className="text-muted-foreground text-sm mb-4">Create an API key to integrate with external tools</p><Button onClick={() => setIsCreatingKey(true)} className="rounded-xl"><Plus className="w-4 h-4 mr-2" />Create API Key</Button></div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit-log">
          <Card className="border-border/60">
            <CardHeader className="flex flex-row items-center justify-between">
              <div><CardTitle>Audit Log</CardTitle><CardDescription>Track all security-relevant actions on your account</CardDescription></div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="h-9 rounded-xl"><Download className="w-4 h-4 mr-1" />Export</Button>
                <Button variant="outline" size="sm" className="h-9 rounded-xl"><RefreshCw className="w-4 h-4 mr-1" />Refresh</Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-border/60 text-left text-xs text-muted-foreground">
                    <th scope="col" className="pb-3 font-medium">Time</th>
                    <th scope="col" className="pb-3 font-medium">Action</th>
                    <th scope="col" className="pb-3 font-medium">Resource</th>
                    <th scope="col" className="pb-3 font-medium hidden md:table-cell">Details</th>
                    <th scope="col" className="pb-3 font-medium hidden lg:table-cell">IP Address</th>
                  </tr></thead>
                  <tbody>
                    {mockAuditLogs.map(log => (
                      <tr key={log.id} className="border-b border-border/40 hover:bg-muted/30 transition-colors">
                        <td className="py-3 text-xs">{new Date(log.timestamp).toLocaleString()}</td>
                        <td className="py-3"><span className="chip text-[10px]">{log.action}</span></td>
                        <td className="py-3 text-sm">{log.resource}</td>
                        <td className="py-3 text-xs text-muted-foreground hidden md:table-cell">{log.details}</td>
                        <td className="py-3 text-xs font-mono text-muted-foreground hidden lg:table-cell">{log.ip}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="2fa">
          <Card className="border-border/60">
            <CardHeader><CardTitle>Two-Factor Authentication</CardTitle><CardDescription>Add an extra layer of security with authenticator app codes</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-muted/30 border border-border/60 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center"><Fingerprint className="w-5 h-5 text-primary" /></div>
                  <div><Label className="text-sm">Authenticator App</Label><p className="text-xs text-muted-foreground">Use Google Authenticator, Authy, or 1Password</p></div>
                </div>
                <Button variant="outline" className="h-9 rounded-xl"><Plus className="w-4 h-4 mr-2" />Set Up 2FA</Button>
              </div>
              <Separator />
              <div><Label className="text-sm">Backup Codes</Label><p className="text-xs text-muted-foreground mb-3">Store these codes in a safe place. Each code can be used once.</p><Button variant="outline" className="h-9 rounded-xl"><Download className="w-4 h-4 mr-2" />Generate Backup Codes</Button></div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
