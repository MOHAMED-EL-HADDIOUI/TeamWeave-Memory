import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Plus, Search, SlidersHorizontal, MoreVertical, Edit, Trash2, Clock, Bell, Check, Calendar, Flag, Loader2, ChevronLeft, ChevronRight, X, Download, Share2, AlertCircle, RefreshCw, ExternalLink, Slack, Mail, Database, Github, Wifi, WifiOff, Settings, CheckCircle, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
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
  { type: 'SLACK', name: 'Slack', description: 'Sync channels, messages, and files', icon: Slack, color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/30', categories: ['Messaging'] },
  { type: 'GMAIL', name: 'Gmail', description: 'Sync emails and attachments', icon: Mail, color: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/30', categories: ['Email'] },
  { type: 'OUTLOOK', name: 'Outlook', description: 'Sync emails, calendar, and contacts', icon: Mail, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30', categories: ['Email', 'Calendar'] },
  { type: 'GOOGLE_DRIVE', name: 'Google Drive', description: 'Sync documents, spreadsheets, and files', icon: Database, color: 'text-yellow-500', bg: 'bg-yellow-100 dark:bg-yellow-900/30', categories: ['Storage', 'Documents'] },
  { type: 'ONEDRIVE', name: 'OneDrive', description: 'Sync files and documents from Microsoft', icon: Database, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30', categories: ['Storage'] },
  { type: 'NOTION', name: 'Notion', description: 'Sync pages, databases, and comments', icon: FileText, color: 'text-gray-500', bg: 'bg-gray-100 dark:bg-gray-800', categories: ['Documents', 'Wiki'] },
  { type: 'LINEAR', name: 'Linear', description: 'Sync issues, projects, and cycles', icon: Github, color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/30', categories: ['Project Management'] },
  { type: 'GITHUB', name: 'GitHub', description: 'Sync repos, issues, PRs, and commits', icon: Github, color: 'text-gray-500', bg: 'bg-gray-100 dark:bg-gray-800', categories: ['Development'] },
  { type: 'JIRA', name: 'Jira', description: 'Sync issues, sprints, and boards', icon: Github, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30', categories: ['Project Management'] },
  { type: 'CONFLUENCE', name: 'Confluence', description: 'Sync pages, spaces, and comments', icon: FileText, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30', categories: ['Wiki', 'Documents'] },
];

const statusConfig = {
  connected: { label: 'Connected', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300', icon: CheckCircle },
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300', icon: AlertCircle },
  error: { label: 'Error', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300', icon: AlertCircle },
  disconnected: { label: 'Disconnected', color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300', icon: WifiOff },
};

export default function Integrations() {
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
      if (query) {
        filtered = filtered.filter(i => i.name.toLowerCase().includes(query.toLowerCase()) || i.type.toLowerCase().includes(query.toLowerCase()));
      }
      if (filterStatus !== 'all') {
        filtered = filtered.filter(i => i.status === filterStatus);
      }
      return filtered;
    },
  });

  const syncMutation = useMutation({
    mutationFn: async (id: string) => {
      await new Promise(r => setTimeout(r, 1500));
      return id;
    },
    onSuccess: () => toast({ title: 'Sync started', description: 'Integration sync has been initiated.' }),
  });

  const disconnectMutation = useMutation({
    mutationFn: async (id: string) => { await new Promise(r => setTimeout(r, 500)); return id; },
    onSuccess: () => toast({ title: 'Disconnected', description: 'Integration has been disconnected.' }),
  });

  const reconnectMutation = useMutation({
    mutationFn: async (id: string) => { await new Promise(r => setTimeout(r, 1000)); return id; },
    onSuccess: () => toast({ title: 'Reconnected', description: 'Integration has been reconnected.' }),
  });

  const connectMutation = useMutation({
    mutationFn: async (type: string) => {
      await new Promise(r => setTimeout(r, 2000));
      return { id: Date.now().toString(), type, name: 'New Integration', status: 'connected', lastSync: 'just now', itemsSynced: 0 };
    },
    onSuccess: () => { setIsConnecting(false); },
  });

  const handleConnect = (type: string) => { setIsConnecting(true); connectMutation.mutate(type); };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Integrations</h1>
          <p className="text-muted-foreground">Connect your tools to automatically sync conversations, documents, and data</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="rounded-2xl p-1 grid w-full grid-cols-2">
          <TabsTrigger value="connected" className="rounded-xl">Connected ({integrations.filter(i => i.status === 'connected').length})</TabsTrigger>
          <TabsTrigger value="browse" className="rounded-xl">Browse Integrations</TabsTrigger>
        </TabsList>

        <TabsContent value="connected">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" /><Input placeholder="Search integrations..." value={query} onChange={e => setQuery(e.target.value)} className="pl-11" /></div>
            <DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" className="gap-2 rounded-xl"><SlidersHorizontal className="w-4 h-4" /> Status: {filterStatus === 'all' ? 'All' : filterStatus}</Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuLabel>Filter by Status</DropdownMenuLabel><DropdownMenuSeparator />{['all', 'connected', 'pending', 'error', 'disconnected'].map(s => <DropdownMenuItem key={s} onClick={() => setFilterStatus(s)}>{s === 'all' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
          </div>

          {connectedIntegrations && connectedIntegrations.length > 0 ? (
            <div className="space-y-4">
              {connectedIntegrations.map((integration, idx) => {
                const status = statusConfig[integration.status as keyof typeof statusConfig];
                const StatusIcon = status.icon;
                const IntegrationIcon = availableIntegrations.find(a => a.type === integration.type)?.icon || ExternalLink;
                return (
                  <Card key={integration.id} className={cn('card-hover border-border/60 animate-fade-in-up', `animate-delay-${(idx % 5) * 100}`, integration.status === 'error' && 'border-red-500/50')}>
                    <CardContent className="p-6">
                      <div className="flex gap-4">
                        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0', availableIntegrations.find(a => a.type === integration.type)?.bg || 'bg-gray-100 dark:bg-gray-800')}>
                          <IntegrationIcon className={cn('w-6 h-6', availableIntegrations.find(a => a.type === integration.type)?.color || 'text-gray-500')} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <h4 className="font-semibold">{integration.name}</h4>
                            <Badge variant="outline" className={cn('chip', status.color)}><StatusIcon className="w-3 h-3 mr-1" />{status.label}</Badge>
                            {integration.config.workspaceId && <Badge variant="secondary" className="text-xs">{integration.config.workspaceId}</Badge>}
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">{availableIntegrations.find(a => a.type === integration.type)?.description}</p>
                          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1"><RefreshCw className="w-4 h-4" />Last sync: {integration.lastSync || 'Never'}</div>
                            <div className="flex items-center gap-1"><Database className="w-4 h-4" />{integration.itemsSynced.toLocaleString()} items</div>
                            {integration.error && <div className="flex items-center gap-1 text-red-500"><AlertCircle className="w-4 h-4" />{integration.error}</div>}
                          </div>
                        </div>
                        <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuLabel>Actions</DropdownMenuLabel><DropdownMenuSeparator /><DropdownMenuItem onClick={() => syncMutation.mutate(integration.id)} disabled={syncMutation.isPending || integration.status !== 'connected'}><RefreshCw className="w-4 h-4 mr-2" />Sync Now</DropdownMenuItem><DropdownMenuItem onClick={() => setSelectedIntegration(integration)}><Settings className="w-4 h-4 mr-2" />Configure</DropdownMenuItem><DropdownMenuItem onClick={() => disconnectMutation.mutate(integration.id)} disabled={disconnectMutation.isPending} className="text-destructive"><WifiOff className="w-4 h-4 mr-2" />Disconnect</DropdownMenuItem>{integration.status === 'error' && <DropdownMenuItem onClick={() => reconnectMutation.mutate(integration.id)} disabled={reconnectMutation.isPending}><Wifi className="w-4 h-4 mr-2" />Reconnect</DropdownMenuItem>}<DropdownMenuSeparator /><DropdownMenuItem className="text-destructive" onClick={() => disconnectMutation.mutate(integration.id)}><Trash2 className="w-4 h-4 mr-2" />Remove</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="text-center py-12 rounded-2xl border-border/60"><CardContent><ExternalLink className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" /><h3 className="text-lg font-medium mb-2">No integrations found</h3><p className="text-muted-foreground mb-4">Try adjusting your search or filters</p></CardContent></Card>
          )}
        </TabsContent>

        <TabsContent value="browse">
          <div className="mb-6"><Input placeholder="Search integrations..." value={query} onChange={e => setQuery(e.target.value)} className="max-w-md rounded-xl" /></div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {availableIntegrations.map((integration, idx) => {
              const isConnected = integrations.some(i => i.type === integration.type);
              const connectedIntegration = integrations.find(i => i.type === integration.type);
              return (
                <Card key={integration.type} className={cn('card-hover border-border/60 rounded-2xl animate-fade-in-up', `animate-delay-${(idx % 5) * 100}`, 'hover:-translate-y-0.5 transition-all duration-200', isConnected && 'ring-2 ring-primary-500/50')}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0', integration.bg)}>
                        <integration.icon className={cn('w-6 h-6', integration.color)} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-semibold">{integration.name}</h4>
                          {isConnected && <Badge variant="outline" className="chip bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"><CheckCircle className="w-3 h-3 mr-1" />Connected</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{integration.description}</p>
                        <div className="flex flex-wrap gap-1 mb-4">{integration.categories.map(cat => <Badge key={cat} variant="secondary" className="chip text-xs">{cat}</Badge>)}</div>
                        <Button className="w-full rounded-xl" variant={isConnected ? 'outline' : 'default'} onClick={() => isConnected ? setSelectedIntegration(connectedIntegration!) : handleConnect(integration.type)} disabled={isConnecting || (isConnected && disconnectMutation.isPending)}>
                          {isConnected ? (connectedIntegration?.status === 'error' ? 'Reconnect' : 'Configure') : 'Connect'}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {selectedIntegration && (
        <Dialog open={!!selectedIntegration} onOpenChange={open => !open && setSelectedIntegration(null)}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto rounded-2xl">
            <DialogHeader><div className="flex items-center justify-between"><div><DialogTitle>{selectedIntegration.name}</DialogTitle><DialogDescription>Manage your {availableIntegrations.find(a => a.type === selectedIntegration.type)?.name} integration</DialogDescription></div><Badge variant="outline" className={cn('chip', statusConfig[selectedIntegration.status as keyof typeof statusConfig]?.color)}>{selectedIntegration.status}</Badge></div></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid gap-4 md:grid-cols-2"><div><Label>Last Sync</Label><p className="text-muted-foreground">{selectedIntegration.lastSync || 'Never'}</p></div><div><Label>Items Synced</Label><p className="text-muted-foreground">{selectedIntegration.itemsSynced.toLocaleString()}</p></div><div><Label>Status</Label><Badge variant="outline" className={cn('chip', statusConfig[selectedIntegration.status as keyof typeof statusConfig]?.color)}>{statusConfig[selectedIntegration.status as keyof typeof statusConfig]?.label}</Badge></div><div><Label>Type</Label><p className="text-muted-foreground capitalize">{selectedIntegration.type.toLowerCase()}</p></div></div>
              {selectedIntegration.error && <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl"><div className="flex items-center gap-2 text-red-600 dark:text-red-400 mb-1"><AlertCircle className="w-4 h-4" />Error</div><p className="text-sm text-red-600 dark:text-red-400">{selectedIntegration.error}</p></div>}
              <div className="space-y-2"><Label>Configuration</Label><pre className="bg-muted p-4 rounded-xl text-sm overflow-x-auto max-h-64"><code>{JSON.stringify(selectedIntegration.config, null, 2)}</code></pre></div>
            </div>
            <DialogFooter><Button variant="outline" className="rounded-xl" onClick={() => setSelectedIntegration(null)}>Close</Button><Button className="rounded-xl" onClick={() => syncMutation.mutate(selectedIntegration.id)} disabled={syncMutation.isPending || selectedIntegration.status !== 'connected'}><RefreshCw className="w-4 h-4 mr-2" />Sync Now</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
