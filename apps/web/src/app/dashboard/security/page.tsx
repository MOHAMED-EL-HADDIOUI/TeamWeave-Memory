'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, Loader2, Shield, Key, Eye, EyeOff, Bell, AlertCircle, CheckCircle, Trash2, Download, Copy, Plus, RefreshCw, LogOut, Fingerprint, Smartphone, Tablet, Laptop, Wifi, MapPin, Clock, AlertTriangle, Lock, Unlock, Search, Filter, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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

export default function SecurityPage() {
  const [activeTab, setActiveTab] = useState('sessions');
  const [isCreatingKey, setIsCreatingKey] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyScopes, setNewKeyScopes] = useState<string[]>([]);
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);

  const availableScopes = [
    'memories:read', 'memories:write', 'memories:delete',
    'search:read', 'search:write',
    'graph:read', 'graph:write',
    'reminders:read', 'reminders:write',
    'integrations:read', 'integrations:write',
    'team:read', 'team:write',
    'export:read', 'admin:read',
  ];

  const createKeyMutation = useMutation({
    mutationFn: async ({ name, scopes }: { name: string; scopes: string[] }) => {
      await new Promise(r => setTimeout(r, 1000));
      const prefix = 'twm_';
      const key = prefix + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      return { key, prefix: key.substring(0, 12) + '...', name, scopes, createdAt: new Date().toISOString().split('T')[0] };
    },
    onSuccess: (data) => {
      setGeneratedKey(data.key);
      setIsCreatingKey(false);
      setNewKeyName('');
      setNewKeyScopes([]);
      toast({ title: 'API Key created', description: 'Copy the key now - it won\'t be shown again.' });
    },
    onError: () => toast({ title: 'Error', description: 'Failed to create API key', variant: 'destructive' }),
  });

  const revokeKeyMutation = useMutation({
    mutationFn: async (id: string) => { await new Promise(r => setTimeout(r, 500)); return id; },
    onSuccess: () => toast({ title: 'API Key revoked', description: 'The key has been permanently revoked.' }),
  });

  const revokeSessionMutation = useMutation({
    mutationFn: async (id: string) => { await new Promise(r => setTimeout(r, 500)); return id; },
    onSuccess: () => toast({ title: 'Session revoked', description: 'The session has been terminated.' }),
  });

  const revokeAllSessionsMutation = useMutation({
    mutationFn: async () => { await new Promise(r => setTimeout(r, 500)); },
    onSuccess: () => toast({ title: 'All sessions revoked', description: 'You will need to sign in again on other devices.' }),
  });

  const tabs = [
    { id: 'sessions', label: 'Active Sessions', icon: Laptop },
    { id: 'api-keys', label: 'API Keys', icon: Key },
    { id: 'audit-log', label: 'Audit Log', icon: Shield },
    { id: '2fa', label: 'Two-Factor Auth', icon: Fingerprint },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Security</h1>
        <p className="text-muted-foreground">Manage your account security, sessions, and access tokens</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          {tabs.map(tab => (
            <TabsTrigger key={tab.id} value={tab.id} className="gap-2">
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="sessions">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Active Sessions</CardTitle>
                <CardDescription>Manage your active login sessions across devices</CardDescription>
              </div>
              <Button variant="outline" onClick={() => revokeAllSessionsMutation.mutate()}>Revoke All Other Sessions</Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockSessions.map(session => (
                  <div key={session.id} className={cn('flex items-center justify-between p-4 rounded-lg border', session.current && 'bg-primary-50 dark:bg-primary-900/20 border-primary-500/50')}>
                    <div className="flex items-center gap-4">
                      <div className={cn('w-12 h-12 rounded-lg flex items-center justify-center', session.current ? 'bg-primary-100 dark:bg-primary-900/30' : 'bg-muted')}>
                        {session.device.includes('iPhone') && <Smartphone className="w-6 h-6" />}
                        {session.device.includes('macOS') && <Laptop className="w-6 h-6" />}
                        {session.device.includes('Windows') && <Laptop className="w-6 h-6" />}
                        {session.device.includes('Linux') && <Laptop className="w-6 h-6" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{session.device}</span>
                          {session.current && <Badge variant="secondary" className="text-xs">Current</Badge>}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{session.location}</span>
                          <span className="flex items-center gap-1"><Wifi className="w-3 h-3" />{session.ip}</span>
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{session.lastActive}</span>
                        </div>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Session Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => toast({ title: 'Session details', description: `User Agent: ${session.userAgent}` })}><Eye className="w-4 h-4 mr-2" />View Details</DropdownMenuItem>
                        {!session.current && (
                          <DropdownMenuItem className="text-destructive" onClick={() => revokeSessionMutation.mutate(session.id)}><Trash2 className="w-4 h-4 mr-2" />Revoke Session</DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api-keys">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>API Keys</CardTitle>
                <CardDescription>Manage API keys for programmatic access to TeamWeave Memory</CardDescription>
              </div>
              <Dialog open={isCreatingKey} onOpenChange={setIsCreatingKey}>
                <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2" />Create API Key</Button></DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader><DialogTitle>Create New API Key</DialogTitle><DialogDescription>Generate an API key for integrating with TeamWeave Memory</DialogDescription></DialogHeader>
                  <form onSubmit={e => { e.preventDefault(); createKeyMutation.mutate({ name: newKeyName, scopes: newKeyScopes }); }} className="space-y-4">
                    <div className="space-y-2"><Label htmlFor="keyName">Key Name</Label><Input id="keyName" value={newKeyName} onChange={e => setNewKeyName(e.target.value)} placeholder="e.g., CI/CD Pipeline" required /></div>
                    <div className="space-y-2"><Label>Scopes</Label><div className="flex flex-wrap gap-2">{availableScopes.map(scope => (<label key={scope} className="inline-flex items-center gap-2 px-3 py-1 rounded border text-sm cursor-pointer hover:bg-accent"><input type="checkbox" checked={newKeyScopes.includes(scope)} onChange={e => setNewKeyScopes(e.target.checked ? [...newKeyScopes, scope] : newKeyScopes.filter(s => s !== scope))} className="rounded" />{scope}</label>))}</div></div>
                    <DialogFooter><Button type="button" variant="outline" onClick={() => setIsCreatingKey(false)}>Cancel</Button><Button type="submit" disabled={createKeyMutation.isPending || !newKeyName || newKeyScopes.length === 0}>{createKeyMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 'Generate Key'}</Button></DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {generatedKey && (
                <div className="mb-6 p-4 bg-muted rounded-lg border">
                  <div className="flex items-center justify-between mb-2">
                    <Label>Your New API Key</Label>
                    <Button variant="ghost" size="icon" onClick={() => { navigator.clipboard.writeText(generatedKey!); toast({ title: 'Copied', description: 'API key copied to clipboard' }); }}><Copy className="w-4 h-4" /></Button>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 font-mono text-sm bg-background px-3 py-2 rounded border">{showKey ? generatedKey : '••••••••••••••••••••••••••••••••'}</code>
                    <Button variant="outline" size="icon" onClick={() => setShowKey(!showKey)}>{showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</Button>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">Store this key securely. It will not be shown again.</p>
                </div>
              )}
              <div className="space-y-4">
                {mockApiKeys.map(key => (
                  <div key={key.id} className="flex items-center justify-between p-4 rounded-lg border">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium">{key.name}</span>
                        <Badge variant="outline">{key.prefix}</Badge>
                      </div>
                      <div className="flex flex-wrap gap-1 text-xs text-muted-foreground">
                        {key.scopes.map(scope => <Badge key={scope} variant="secondary" className="text-xs">{scope}</Badge>)}
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span>Created {new Date(key.createdAt).toLocaleDateString()}</span>
                        <span>Last used: {key.lastUsed}</span>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>API Key Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive" onClick={() => revokeKeyMutation.mutate(key.id)}><Trash2 className="w-4 h-4 mr-2" />Revoke Key</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ))}
                {mockApiKeys.length === 0 && (
                  <div className="text-center py-12">
                    <Key className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                    <h3 className="text-lg font-medium mb-2">No API keys yet</h3>
                    <p className="text-muted-foreground mb-4">Create an API key to integrate with external tools</p>
                    <Button onClick={() => setIsCreatingKey(true)}><Plus className="w-4 h-4 mr-2" />Create API Key</Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit-log">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Audit Log</CardTitle>
                <CardDescription>Track all security-relevant actions on your account</CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm"><Download className="w-4 h-4 mr-2" />Export Log</Button>
                <Button variant="outline" size="sm"><RefreshCw className="w-4 h-4 mr-2" />Refresh</Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b text-left text-sm text-muted-foreground">
                      <th className="pb-3">Time</th>
                      <th className="pb-3">Action</th>
                      <th className="pb-3">Resource</th>
                      <th className="pb-3">Details</th>
                      <th className="pb-3">IP Address</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockAuditLogs.map(log => (
                      <tr key={log.id} className="border-b">
                        <td className="py-3 text-sm">{new Date(log.timestamp).toLocaleString()}</td>
                        <td className="py-3">
                          <Badge variant="outline">{log.action}</Badge>
                        </td>
                        <td className="py-3 text-sm">{log.resource}</td>
                        <td className="py-3 text-sm">{log.details}</td>
                        <td className="py-3 text-sm text-muted-foreground font-mono">{log.ip}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="2fa">
          <Card>
            <CardHeader>
              <CardTitle>Two-Factor Authentication</CardTitle>
              <CardDescription>Add an extra layer of security with authenticator app codes</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Fingerprint className="w-8 h-8 text-primary-500" />
                  <div>
                    <Label>Authenticator App</Label>
                    <p className="text-sm text-muted-foreground">Use Google Authenticator, Authy, or 1Password</p>
                  </div>
                </div>
                <Button variant="outline"><Plus className="w-4 h-4 mr-2" />Set Up 2FA</Button>
              </div>
              <Separator />
              <div>
                <Label>Backup Codes</Label>
                <p className="text-sm text-muted-foreground mb-4">Store these codes in a safe place. Each code can be used once.</p>
                <Button variant="outline"><Download className="w-4 h-4 mr-2" />Generate Backup Codes</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}