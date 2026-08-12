import { useState } from 'react';
import { Save, Loader2, Shield, Key, Bell, Eye, EyeOff, Globe, Users, Database, Palette, Moon, Sun, Monitor, CheckCircle, AlertCircle, Info, Trash2, Download, Upload, RefreshCw, LogOut, Mail, Smartphone, Tablet, Wifi, WifiOff, Brain, Sparkles, Zap, Clock, Calendar, User, Fingerprint } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

export default function Settings() {
  const [activeTab, setActiveTab] = useState('general');
  const [isSaving, setIsSaving] = useState(false);
  const [settings, setSettings] = useState({
    displayName: 'Sarah Chen',
    email: 'sarah@company.com',
    timezone: 'America/Los_Angeles',
    language: 'en',
    dateFormat: 'MM/DD/YYYY',
    emailNotifications: true,
    pushNotifications: true,
    desktopNotifications: false,
    weeklyDigest: true,
    reminderAlerts: true,
    mentionAlerts: true,
    theme: 'system',
    density: 'comfortable',
    sidebarCollapsed: false,
    profileVisibility: 'team',
    activityStatus: true,
    readReceipts: true,
    dataCollection: true,
    twoFactorEnabled: false,
    sessionTimeout: '30',
    loginAlerts: true,
    autoSync: true,
    syncFrequency: '6',
    apiAccess: false,
    debugMode: false,
  });

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 1000));
    setIsSaving(false);
  };

  const SwitchRow = ({ label, description, checked, onCheckedChange, disabled }: { label: string; description: string; checked: boolean; onCheckedChange: (v: boolean) => void; disabled?: boolean }) => (
    <div className="flex items-center justify-between p-3 rounded-xl border border-border/60 bg-card hover:bg-accent/30 transition-colors">
      <div className="space-y-0.5">
        <Label className="text-sm font-medium">{label}</Label>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} />
    </div>
  );

  const tabs = [
    { id: 'general', label: 'General', icon: Mail },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'privacy', label: 'Privacy', icon: Shield },
    { id: 'security', label: 'Security', icon: Key },
    { id: 'integrations', label: 'Integrations', icon: Database },
    { id: 'advanced', label: 'Advanced', icon: Settings },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your preferences and account settings</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="rounded-2xl p-1 grid w-full grid-cols-4 lg:grid-cols-7">
          {tabs.map(tab => (
            <TabsTrigger key={tab.id} value={tab.id} className="gap-2 rounded-xl text-xs lg:text-sm">
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="general">
          <Card className="rounded-2xl border-border/60">
            <CardHeader><CardTitle>Profile</CardTitle><CardDescription>How others see you on TeamWeave Memory</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center text-2xl font-semibold text-muted-foreground">SC</div>
                <div className="flex-1 space-y-4">
                  <div className="space-y-2"><Label htmlFor="displayName">Display Name</Label><Input id="displayName" value={settings.displayName} onChange={e => setSettings({...settings, displayName: e.target.value})} className="rounded-xl" /></div>
                  <div className="space-y-2"><Label htmlFor="email">Email Address</Label><Input id="email" type="email" value={settings.email} onChange={e => setSettings({...settings, email: e.target.value})} disabled className="rounded-xl" /></div>
                </div>
                <Button variant="outline" className="rounded-xl">Change Avatar</Button>
              </div>
              <Separator />
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="timezone">Timezone</Label><Select value={settings.timezone} onValueChange={v => setSettings({...settings, timezone: v})}><SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="America/Los_Angeles">Pacific Time</SelectItem><SelectItem value="America/New_York">Eastern Time</SelectItem><SelectItem value="Europe/London">GMT</SelectItem><SelectItem value="Asia/Tokyo">Japan Time</SelectItem></SelectContent></Select></div>
                <div className="space-y-2"><Label htmlFor="language">Language</Label><Select value={settings.language} onValueChange={v => setSettings({...settings, language: v})}><SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="en">English</SelectItem><SelectItem value="es">Spanish</SelectItem><SelectItem value="fr">French</SelectItem><SelectItem value="de">German</SelectItem></SelectContent></Select></div>
                <div className="space-y-2"><Label htmlFor="dateFormat">Date Format</Label><Select value={settings.dateFormat} onValueChange={v => setSettings({...settings, dateFormat: v})}><SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem><SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem><SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem></SelectContent></Select></div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card className="rounded-2xl border-border/60">
            <CardHeader><CardTitle>Email Notifications</CardTitle><CardDescription>Choose which emails you receive</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <SwitchRow label="All Email Notifications" description="Master toggle for all email notifications" checked={settings.emailNotifications} onCheckedChange={v => setSettings({...settings, emailNotifications: v})} />
                <Separator />
                <SwitchRow label="Weekly Digest" description="Summary of your team&apos;s activity each week" checked={settings.weeklyDigest} onCheckedChange={v => setSettings({...settings, weeklyDigest: v})} disabled={!settings.emailNotifications} />
                <SwitchRow label="Reminder Alerts" description="Email when reminders are due" checked={settings.reminderAlerts} onCheckedChange={v => setSettings({...settings, reminderAlerts: v})} disabled={!settings.emailNotifications} />
                <SwitchRow label="Mention Alerts" description="Email when you&apos;re mentioned in memories" checked={settings.mentionAlerts} onCheckedChange={v => setSettings({...settings, mentionAlerts: v})} disabled={!settings.emailNotifications} />
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-border/60">
            <CardHeader><CardTitle>Push & Desktop Notifications</CardTitle><CardDescription>Real-time notifications in your browser</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <SwitchRow label="Push Notifications" description="Receive push notifications on mobile" checked={settings.pushNotifications} onCheckedChange={v => setSettings({...settings, pushNotifications: v})} />
                <SwitchRow label="Desktop Notifications" description="Show notifications on desktop" checked={settings.desktopNotifications} onCheckedChange={v => setSettings({...settings, desktopNotifications: v})} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance">
          <Card className="rounded-2xl border-border/60">
            <CardHeader><CardTitle>Theme</CardTitle><CardDescription>Choose your preferred color scheme</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                {['light', 'dark', 'system'].map(theme => (
                  <button key={theme} onClick={() => {
                    setSettings({...settings, theme});
                    // Apply theme to DOM
                    const root = document.documentElement;
                    root.classList.remove('light', 'dark');
                    if (theme === 'system') {
                      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                      root.classList.add(systemTheme);
                    } else {
                      root.classList.add(theme);
                    }
                    // Save to localStorage
                    localStorage.setItem('theme', theme);
                  }} className={cn('relative p-6 rounded-2xl border-2 transition-all card-hover', settings.theme === theme ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 shadow-md' : 'border-border/60 hover:border-primary-300')}>
                    <input type="radio" name="theme" value={theme} checked={settings.theme === theme} className="sr-only" onChange={() => setSettings({...settings, theme})} />
                    <div className="flex flex-col items-center gap-3">
                      {theme === 'light' && <Sun className="w-10 h-10" />}
                      {theme === 'dark' && <Moon className="w-10 h-10" />}
                      {theme === 'system' && <Monitor className="w-10 h-10" />}
                      <span className="font-medium capitalize text-base">{theme}</span>
                    </div>
                    {settings.theme === theme && <CheckCircle className="absolute top-3 right-3 w-6 h-6 text-primary-500" />}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-border/60">
            <CardHeader><CardTitle>Layout & Density</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <SwitchRow label="Compact Mode" description="Reduce spacing for more content" checked={settings.density === 'compact'} onCheckedChange={v => setSettings({...settings, density: v ? 'compact' : 'comfortable'})} />
                <SwitchRow label="Collapse Sidebar" description="Start with sidebar collapsed" checked={settings.sidebarCollapsed} onCheckedChange={v => setSettings({...settings, sidebarCollapsed: v})} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy">
          <Card className="rounded-2xl border-border/60">
            <CardHeader><CardTitle>Privacy Settings</CardTitle><CardDescription>Control your data and visibility</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="space-y-2"><Label>Profile Visibility</Label><Select value={settings.profileVisibility} onValueChange={v => setSettings({...settings, profileVisibility: v})}><SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="team">Team Only</SelectItem><SelectItem value="organization">Organization</SelectItem><SelectItem value="private">Private</SelectItem></SelectContent></Select><p className="text-sm text-muted-foreground">Who can see your profile and activity</p></div>
                <Separator />
                <SwitchRow label="Activity Status" description="Show when you&apos;re active to team members" checked={settings.activityStatus} onCheckedChange={v => setSettings({...settings, activityStatus: v})} />
                <SwitchRow label="Read Receipts" description="Let others know when you&apos;ve seen their content" checked={settings.readReceipts} onCheckedChange={v => setSettings({...settings, readReceipts: v})} />
                <SwitchRow label="Data Collection" description="Help improve TeamWeave with anonymous usage data" checked={settings.dataCollection} onCheckedChange={v => setSettings({...settings, dataCollection: v})} />
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-destructive/50 border-2 border-destructive/30">
            <CardHeader><CardTitle className="text-destructive">Danger Zone</CardTitle><CardDescription>Irreversible actions</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-4">
                <Button variant="destructive" className="rounded-xl" onClick={() => toast({ title: 'Account deletion', description: 'Please contact support to delete your account.' })}>Delete Account</Button>
                <Button variant="outline" className="rounded-xl" onClick={() => toast({ title: 'Export started', description: 'Your data export is being prepared.' })}><Download className="w-4 h-4 mr-2" />Export My Data</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card className="rounded-2xl border-border/60">
            <CardHeader><CardTitle>Two-Factor Authentication</CardTitle><CardDescription>Add an extra layer of security to your account</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl border border-border/60">
                <div className="flex items-center gap-3"><Fingerprint className="w-6 h-6 text-primary-500" /><div><Label>Two-Factor Authentication</Label><p className="text-sm text-muted-foreground">{settings.twoFactorEnabled ? 'Enabled' : 'Disabled'}</p></div></div>
                <Button variant={settings.twoFactorEnabled ? 'outline' : 'default'} className="rounded-xl" onClick={() => setSettings({...settings, twoFactorEnabled: !settings.twoFactorEnabled})}>{settings.twoFactorEnabled ? 'Disable' : 'Enable 2FA'}</Button>
              </div>
              {!settings.twoFactorEnabled && <p className="text-sm text-muted-foreground">Enabling 2FA will require an authenticator app code when signing in.</p>}
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-border/60">
            <CardHeader><CardTitle>Session Management</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label><Select value={settings.sessionTimeout} onValueChange={v => setSettings({...settings, sessionTimeout: v})}><SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="15">15 minutes</SelectItem><SelectItem value="30">30 minutes</SelectItem><SelectItem value="60">1 hour</SelectItem><SelectItem value="480">8 hours</SelectItem><SelectItem value="1440">24 hours</SelectItem></SelectContent></Select></div>
              <SwitchRow label="Login Alerts" description="Get notified of new logins" checked={settings.loginAlerts} onCheckedChange={v => setSettings({...settings, loginAlerts: v})} />
              <Button variant="outline" className="rounded-xl" onClick={() => toast({ title: 'Sessions revoked', description: 'All other sessions have been signed out.' })}>Revoke All Other Sessions</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations">
          <Card className="rounded-2xl border-border/60">
            <CardHeader><CardTitle>Sync Settings</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <SwitchRow label="Auto Sync" description="Automatically sync connected integrations" checked={settings.autoSync} onCheckedChange={v => setSettings({...settings, autoSync: v})} />
                <div className="space-y-2"><Label htmlFor="syncFrequency">Sync Frequency</Label><Select value={settings.syncFrequency} onValueChange={v => setSettings({...settings, syncFrequency: v})} disabled={!settings.autoSync}><SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="1">Every hour</SelectItem><SelectItem value="6">Every 6 hours</SelectItem><SelectItem value="12">Every 12 hours</SelectItem><SelectItem value="24">Daily</SelectItem></SelectContent></Select></div>
                <Button variant="outline" className="rounded-xl" onClick={() => toast({ title: 'Sync started', description: 'All integrations are syncing now.' })}><RefreshCw className="w-4 h-4 mr-2" />Sync Now</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advanced">
          <Card className="rounded-2xl border-border/60">
            <CardHeader><CardTitle>Developer Options</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <SwitchRow label="API Access" description="Enable API key generation for integrations" checked={settings.apiAccess} onCheckedChange={v => setSettings({...settings, apiAccess: v})} />
                <SwitchRow label="Debug Mode" description="Show debug information in console" checked={settings.debugMode} onCheckedChange={v => setSettings({...settings, debugMode: v})} />
                <Button variant="outline" className="rounded-xl" onClick={() => toast({ title: 'API Keys', description: 'API key management coming soon.' })}>Manage API Keys</Button>
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-border/60">
            <CardHeader><CardTitle>Data Management</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-4">
                <Button variant="outline" className="rounded-xl" onClick={() => toast({ title: 'Export started', description: 'Your data export is being prepared.' })}><Download className="w-4 h-4 mr-2" />Export All Data</Button>
                <Button variant="outline" className="rounded-xl" onClick={() => toast({ title: 'Import', description: 'Import functionality coming soon.' })}><Upload className="w-4 h-4 mr-2" />Import Data</Button>
                <Button variant="outline" className="rounded-xl" onClick={() => toast({ title: 'Cache cleared', description: 'Local cache has been cleared.' })}><RefreshCw className="w-4 h-4 mr-2" />Clear Cache</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-4 pt-4 border-t">
        <Button variant="outline" className="rounded-xl" onClick={() => setSettings({...settings, displayName: 'Sarah Chen', email: 'sarah@company.com', timezone: 'America/Los_Angeles', language: 'en', dateFormat: 'MM/DD/YYYY', emailNotifications: true, pushNotifications: true, desktopNotifications: false, weeklyDigest: true, reminderAlerts: true, mentionAlerts: true, theme: 'system', density: 'comfortable', sidebarCollapsed: false, profileVisibility: 'team', activityStatus: true, readReceipts: true, dataCollection: true, twoFactorEnabled: false, sessionTimeout: '30', loginAlerts: true, autoSync: true, syncFrequency: '6', apiAccess: false, debugMode: false})}>Reset to Defaults</Button>
        <Button className="rounded-xl" onClick={handleSave} disabled={isSaving}>{isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 'Save Changes'}</Button>
      </div>
    </div>
  );
}
