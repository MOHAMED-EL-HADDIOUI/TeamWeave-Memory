'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Plus, Search, MoreVertical, Edit, Trash2, Loader2, CheckCircle, AlertCircle, Link2, RefreshCw, Settings, Slack, Database, GitBranch, FileText, Zap, Wifi, WifiOff, SlidersHorizontal, ChevronRight, Sparkles, ExternalLink, Plug } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

const integrations = [
  { id: '1', type: 'SLACK', name: 'TeamWeave Workspace', status: 'connected', lastSync: '2h ago', itemsSynced: 1247, config: { workspaceId: 'T123456', channels: ['general', 'engineering', 'random'] } },
  { id: '2', type: 'GMAIL', name: 'team@company.com', status: 'connected', lastSync: '30m ago', itemsSynced: 3421, config: { email: 'team@company.com', labels: ['INBOX', 'IMPORTANT'] } },
  { id: '3', type: 'GOOGLE_DRIVE', name: 'Team Shared Drive', status: 'connected', lastSync: '1h ago', itemsSynced: 892, config: { driveId: '0ABCD1234', folders: ['Projects', 'Docs'] } },
  { id: '4', type: 'OUTLOOK', name: 'Outlook Team', status: 'error', lastSync: '2d ago', itemsSynced: 1105, config: { email: 'team@company.com' }, error: 'Token expired - reauthentication required' },
  { id: '5', type: 'NOTION', name: 'Engineering Wiki', status: 'pending', lastSync: null, itemsSynced: 0, config: { workspaceId: 'notion-ws-123' } },
  { id: '6', type: 'LINEAR', name: 'TeamWeave Project', status: 'disconnected', lastSync: null, itemsSynced: 0, config: { teamId: 'linear-team-456' } },
];

const availableIntegrations = [
  { type: 'SLACK', name: 'Slack', description: 'Sync channels, messages, and files', icon: Slack, color: 'text-violet-500', bg: 'bg-violet-100 dark:bg-violet-900/30', categories: ['Messaging'] },
  { type: 'GMAIL', name: 'Gmail', description: 'Sync emails and attachments', icon: MailIcon, color: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/30', categories: ['Email'] },
  { type: 'OUTLOOK', name: 'Outlook', description: 'Sync emails, calendar, and contacts', icon: MailIcon, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30', categories: ['Email', 'Calendar'] },
  { type: 'GOOGLE_DRIVE', name: 'Google Drive', description: 'Sync documents, spreadsheets, and files', icon: DatabaseIcon, color: 'text-amber-500', bg: 'bg-amber-100 dark:bg-amber-900/30', categories: ['Storage', 'Documents'] },
  { type: 'ONEDRIVE', name: 'OneDrive', description: 'Sync files and documents from Microsoft', icon: DatabaseIcon, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30', categories: ['Storage'] },
  { type: 'NOTION', name: 'Notion', description: 'Sync pages, databases, and comments', icon: FileTextIcon, color: 'text-gray-500', bg: 'bg-gray-100 dark:bg-gray-800', categories: ['Documents', 'Wiki'] },
  { type: 'LINEAR', name: 'Linear', description: 'Sync issues, projects, and cycles', icon: GitBranch, color: 'text-violet-500', bg: 'bg-violet-100 dark:bg-violet-900/30', categories: ['Project Management'] },
  { type: 'GITHUB', name: 'GitHub', description: 'Sync repos, issues, PRs, and commits', icon: GitBranch, color: 'text-gray-500', bg: 'bg-gray-100 dark:bg-gray-800', categories: ['Development'] },
  { type: 'JIRA', name: 'Jira', description: 'Sync issues, sprints, and boards', icon: GitBranch, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30', categories: ['Project Management'] },
  { type: 'CONFLUENCE', name: 'Confluence', description: 'Sync pages, spaces, and comments', icon: FileTextIcon, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30', categories: ['Wiki', 'Documents'] },
];

const statusStyles = {
  connected: 'chip-success',
  pending: 'chip-warning',
  error: 'chip-destructive',
  disconnected: 'chip',
};

function MailIcon({ className }: { className?: string }) { return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>; }
function DatabaseIcon({ className }: { className?: string }) { return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" /></svg>; }
function FileTextIcon({ className }: { className?: string }) { return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /><line x1="16" x2="8" y1="13" y2="13" /><line x1="16" x2="8" y1="17" y2="17" /><line x1="10" x2="8" y1="9" y2="9" /></svg>; }

export default function IntegrationsPage() {
  const [query, setQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [activeTab, setActiveTab] = useState('connected');
  const [isConnecting, setIsConnecting] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<typeof integrations[0] | null>(null);

  const { data: connectedIntegrations } = useQuery({
    queryKey: ['integrations', query, filterStatus],
    queryFn: async () => {
      await new Promise(r => setTimeout(r, 200));
      let filtered = integrations;
      if (query) filtered = filtered.filter(i => i.name.toLowerCase().includes(query.toLowerCase()) || i.type.toLowerCase().includes(query.toLowerCase()));
      if (filterStatus !== 'all') filtered = filtered.filter(i => i.status === filterStatus);
      return filtered;
    },
  });

  const syncMutation = useMutation({
    mutationFn: async (id: string) => { await new Promise(r => setTimeout(r, 1500)); return id; },
    onSuccess: () => toast({ title: 'Sync started', description: 'Integration sync has been initiated.' }),
  });
  const disconnectMutation = useMutation({
    mutationFn: async (id: string) => { await new Promise(r => setTimeout(r, 500)); return id; },
    onSuccess: () => toast({ title: 'Disconnected', description: 'Integration has been disconnected.' }),
  });
  const connectMutation = useMutation({
    mutationFn: async (type: string) => { await new Promise(r => setTimeout(r, 2000)); return { id: Date.now().toString(), type, name: 'New Integration', status: 'connected', lastSync: 'just now', itemsSynced: 0 }; },
    onSuccess: () => { toast({ title: 'Connected!', description: 'Integration has been set up successfully.' }); setIsConnecting(false); },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-in-up">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Integrations</h1>
          <p className="text-muted-foreground">Connect your tools to automatically sync conversations, documents, and data</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 rounded-2xl p-1">
          <TabsTrigger value="connected" className="rounded-xl">Connected ({integrations.filter(i => i.status === 'connected').length})</TabsTrigger>
          <TabsTrigger value="browse" className="rounded-xl">Browse Integrations</TabsTrigger>
        </TabsList>

        <TabsContent value="connected">
          <div className="flex flex-col sm:flex-row gap-3 mb-6 animate-fade-in-up">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search integrations..." value={query} onChange={e => setQuery(e.target.value)} className="pl-10 h-10 rounded-xl" />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2 h-10 rounded-xl"><SlidersHorizontal className="w-4 h-4" /> Status</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {['all', 'connected', 'pending', 'error', 'disconnected'].map(s => (
                  <DropdownMenuItem key={s} onClick={() => setFilterStatus(s)}>{s === 'all' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}</DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {connectedIntegrations && connectedIntegrations.length > 0 ? (
            <div className="space-y-3">
              {connectedIntegrations.map((integration, i) => {
                const IntegrationIcon = availableIntegrations.find(a => a.type === integration.type)?.icon || Plug;
                const color = availableIntegrations.find(a => a.type === integration.type)?.bg || 'bg-muted';
                const iconColor = availableIntegrations.find(a => a.type === integration.type)?.color || 'text-muted-foreground';
                return (
                  <div key={integration.id} className="group bg-card border border-border/60 rounded-2xl hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 animate-fade-in-up" style={{ animationDelay: `${i * 50}ms` }}>
                    <div className="p-5">
                      <div className="flex gap-4">
                        <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0', color)}>
                          <IntegrationIcon className={cn('w-5 h-5', iconColor)} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <h4 className="font-semibold">{integration.name}</h4>
                            <span className={cn(statusStyles[integration.status as keyof typeof statusStyles])}>{integration.status}</span>
                            {integration.config.workspaceId && <Badge variant="outline" className="text-[10px]">{integration.config.workspaceId}</Badge>}
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{availableIntegrations.find(a => a.type === integration.type)?.description}</p>
                          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                            <span>Last sync: {integration.lastSync || 'Never'}</span>
                            <span>{integration.itemsSynced.toLocaleString()} items</span>
                            {integration.error && <span className="text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{integration.error}</span>}
                          </div>
                        </div>
                        <div className="flex items-start gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="outline" size="sm" className="h-8 rounded-lg text-xs" onClick={() => syncMutation.mutate(integration.id)} disabled={syncMutation.isPending || integration.status !== 'connected'}><RefreshCw className="w-3 h-3 mr-1" />Sync</Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setSelectedIntegration(integration)}><Settings className="w-4 h-4 mr-2" />Configure</DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive" onClick={() => disconnectMutation.mutate(integration.id)}><Trash2 className="w-4 h-4 mr-2" />Remove</DropdownMenuItem>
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
            <div className="text-center py-20"><div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4"><Link2 className="w-8 h-8 text-muted-foreground" /></div><h3 className="text-lg font-semibold mb-1">No integrations found</h3><p className="text-muted-foreground text-sm">Try adjusting your search or filters</p></div>
          )}
        </TabsContent>

        <TabsContent value="browse">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {availableIntegrations.map((integration, i) => {
              const isConnected = integrations.some(i => i.type === integration.type);
              return (
                <div key={integration.type} className={cn('bg-card border border-border/60 rounded-2xl p-5 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 animate-fade-in-up', isConnected && 'ring-1 ring-primary/30')} style={{ animationDelay: `${i * 50}ms` }}>
                  <div className="flex flex-col h-full">
                    <div className="flex items-start gap-4 mb-4">
                      <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0', integration.bg)}>
                        <integration.icon className={cn('w-5 h-5', integration.color)} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <h4 className="font-semibold">{integration.name}</h4>
                          {isConnected && <span className="chip-success"><CheckCircle className="w-3 h-3" />Connected</span>}
                        </div>
                        <p className="text-sm text-muted-foreground">{integration.description}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1 mb-4">
                      {integration.categories.map(cat => <span key={cat} className="chip">{cat}</span>)}
                    </div>
                    <div className="mt-auto">
                      <Button
                        className="w-full rounded-xl"
                        variant={isConnected ? 'outline' : 'default'}
                        onClick={() => isConnected ? setSelectedIntegration(integrations.find(i => i.type === integration.type)!) : (setIsConnecting(true), connectMutation.mutate(integration.type))}
                        disabled={isConnecting}
                      >
                        {isConnected ? 'Configure' : 'Connect'}
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Detail Dialog */}
      <Dialog open={!!selectedIntegration} onOpenChange={open => !open && setSelectedIntegration(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{selectedIntegration?.name}</DialogTitle>
            <DialogDescription>Manage your integration settings and sync status</DialogDescription>
          </DialogHeader>
          {selectedIntegration && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="p-3 rounded-xl bg-muted/50"><Label className="text-xs text-muted-foreground">Last Sync</Label><p className="text-sm font-medium mt-0.5">{selectedIntegration.lastSync || 'Never'}</p></div>
                <div className="p-3 rounded-xl bg-muted/50"><Label className="text-xs text-muted-foreground">Items Synced</Label><p className="text-sm font-medium mt-0.5">{selectedIntegration.itemsSynced.toLocaleString()}</p></div>
                <div className="p-3 rounded-xl bg-muted/50"><Label className="text-xs text-muted-foreground">Status</Label><p className="text-sm font-medium mt-0.5 capitalize">{selectedIntegration.status}</p></div>
                <div className="p-3 rounded-xl bg-muted/50"><Label className="text-xs text-muted-foreground">Type</Label><p className="text-sm font-medium mt-0.5 capitalize">{selectedIntegration.type.toLowerCase()}</p></div>
              </div>
              {selectedIntegration.error && (
                <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-sm text-destructive flex items-center gap-2"><AlertCircle className="w-4 h-4" />{selectedIntegration.error}</div>
              )}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Configuration</Label>
                <pre className="bg-muted/50 p-3 rounded-xl text-xs overflow-x-auto"><code>{JSON.stringify(selectedIntegration.config, null, 2)}</code></pre>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedIntegration(null)}>Close</Button>
            {selectedIntegration?.status === 'connected' && (
              <Button onClick={() => syncMutation.mutate(selectedIntegration.id)} disabled={syncMutation.isPending}><RefreshCw className="w-4 h-4 mr-2" />Sync Now</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
