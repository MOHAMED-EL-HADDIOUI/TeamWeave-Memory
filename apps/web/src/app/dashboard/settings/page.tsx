'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, Loader2, Shield, Key, Bell, Eye, EyeOff, Globe, Users, Database, Palette, Moon, Sun, Monitor, CheckCircle, AlertCircle, Info, Trash2, Download, Upload, RefreshCw, LogOut, Mail, Smartphone, Tablet, Desktop, Wifi, WifiOff } from 'lucide-react';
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

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [isSaving, setIsSaving] = useState(false);
  const [settings, setSettings] = useState({
    // General
    displayName: 'Sarah Chen',
    email: 'sarah@company.com',
    timezone: 'America/Los_Angeles',
    language: 'en',
    dateFormat: 'MM/DD/YYYY',
    // Notifications
    emailNotifications: true,
    pushNotifications: true,
    desktopNotifications: false,
    weeklyDigest: true,
    reminderAlerts: true,
    mentionAlerts: true,
    // Appearance
    theme: 'system',
    density: 'comfortable',
    sidebarCollapsed: false,
    // Privacy
    profileVisibility: 'team',
    activityStatus: true,
    readReceipts: true,
    dataCollection: true,
    // Security
    twoFactorEnabled: false,
    sessionTimeout: '30',
    loginAlerts: true,
    // Integrations
    autoSync: true,
    syncFrequency: '6',
    // Advanced
    apiAccess: false,
    debugMode: false,
  });

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 1000));
    setIsSaving(false);
    toast({ title: 'Settings saved', description: 'Your preferences have been updated.' });
  };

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
    <div classNameGenerator.generate = function*() {
  let index = 0;
  while (index < 10) {
    yield index++;
  }
}>

    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your preferences and account settings</p>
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

        <TabsContent value="general">
          <Card>
            <CardHeader><CardTitle>Profile</CardTitle><CardDescription>How others see you on TeamWeave Memory</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar className="h-20 w-20"><AvatarImage src="" alt="" /><AvatarFallback className="text-2xl">SC</AvatarFallback></Avatar>
                <div className="flex-1 space-y-4">
                  <div className="space-y-2"><Label htmlFor="displayName">Display Name</Label><Input id="displayName" value={settings.displayName} onChange={e => setSettings({...settings, displayName: e.target.value})} /></div>
                  <div className="space-y-2"><Label htmlFor="email">Email Address</Label><Input id="email" type="email" value={settings.email} onChange={e => setSettings({...settings, email: e.target.value})} disabled /></div>
                </div>
                <Button variant="outline">Change Avatar</Button>
              </div>
              <Separator />
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="timezone">Timezone</Label><Select value={settings.timezone} onValueChange={v => setSettings({...settings, timezone: v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="America/Los_Angeles">Pacific Time</SelectItem><SelectItem value="America/New_York">Eastern Time</SelectItem><SelectItem value="Europe/London">GMT</SelectItem><SelectItem value="Asia/Tokyo">Japan Time</SelectItem></SelectContent></Select></div>
                <div className="space-y-2"><Label htmlFor="language">Language</Label><Select value={settings.language} onValueChange={v => setSettings({...settings, language: v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="en">English</SelectItem><SelectItem value="es">Spanish</SelectItem><SelectItem value="fr">French</SelectItem><SelectItem value="de">German</SelectItem></SelectContent></Select></div>
                <div className="space-y-2"><Label htmlFor="dateFormat">Date Format</Label><Select value={settings.dateFormat} onValueChange={v => setSettings({...settings, dateFormat: v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem><SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem><SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem></SelectContent></Select></div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader><CardTitle>Email Notifications</CardTitle><CardDescription>Choose which emails you receive</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between"><div><Label>All Email Notifications</Label><p className="text-sm text-muted-foreground">Master toggle for all email notifications</p></div><Switch checked={settings.emailNotifications} onCheckedChange={v => setSettings({...settings, emailNotifications: v})} /></div>
                <Separator />
                <div className="flex items-center justify-between"><div><Label>Weekly Digest</Label><p className="text-sm text-muted-foreground">Summary of your team&apos;s activity each week</p></div><Switch checked={settings.weeklyDigest} onCheckedChange={v => setSettings({...settings, weeklyDigest: v})} disabled={!settings.emailNotifications} /></div>
                <div className="flex items-center justify-between"><div><Label>Reminder Alerts</Label><p className="text-sm text-muted-foreground">Email when reminders are due</p></div><Switch checked={settings.reminderAlerts} onCheckedChange={v => setSettings({...settings, reminderAlerts: v})} disabled={!settings.emailNotifications} /></div>
                <div className="flex items-center justify-between"><div><Label>Mention Alerts</Label><p className="text-sm text-muted-foreground">Email when you&apos;re mentioned in memories</p></div><Switch checked={settings.mentionAlerts} onCheckedChange={v => setSettings({...settings, mentionAlerts: v})} disabled={!settings.emailNotifications} /></div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Push & Desktop Notifications</CardTitle><CardDescription>Real-time notifications in your browser</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between"><div><Label>Push Notifications</Label><p className="text-sm text-muted-foreground">Receive push notifications on mobile</p></div><Switch checked={settings.pushNotifications} onCheckedChange={v => setSettings({...settings, pushNotifications: v})} /></div>
                <div className="flex items-center justify-between"><div><Label>Desktop Notifications</Label><p className="text-sm text-muted-foreground">Show notifications on desktop</p></div><Switch checked={settings.desktopNotifications} onCheckedChange={v => setSettings({...settings, desktopNotifications: v})} /></div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance">
          <Card>
            <CardHeader><CardTitle>Theme</CardTitle><CardDescription>Choose your preferred color scheme</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                {['light', 'dark', 'system'].map(theme => (
                  <button key={theme} onClick={() => setSettings({...settings, theme})} className={cn('relative p-4 rounded-lg border-2 transition-all', settings.theme === theme ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-border hover:border-primary-300')}>
                    <input type="radio" name="theme" value={theme} checked={settings.theme === theme} className="sr-only" onChange={() => setSettings({...settings, theme})} />
                    <div className="flex flex-col items-center gap-2">
                      {theme === 'light' && <Sun className="w-8 h-8" />}
                      {theme === 'dark' && <Moon className="w-8 h-8" />}
                      {theme === 'system' && <Monitor className="w-8 h-8" />}
                      <span className="font-medium capitalize">{theme}</span>
                    </div>
                    {settings.theme === theme && <CheckCircle className="absolute top-2 right-2 w-5 h-5 text-primary-500" />}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Layout & Density</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between"><div><Label>Compact Mode</Label><p className="text-sm text-muted-foreground">Reduce spacing for more content</p></div><Switch checked={settings.density === 'compact'} onCheckedChange={v => setSettings({...settings, density: v ? 'compact' : 'comfortable'})} /></div>
                <div className="flex items-center justify-between"><div><Label>Collapse Sidebar</Label><p className="text-sm text-muted-foreground">Start with sidebar collapsed</p></div><Switch checked={settings.sidebarCollapsed} onCheckedChange={v => setSettings({...settings, sidebarCollapsed: v})} /></div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy">
          <Card>
            <CardHeader><CardTitle>Privacy Settings</CardTitle><CardDescription>Control your data and visibility</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="space-y-2"><Label>Profile Visibility</Label><Select value={settings.profileVisibility} onValueChange={v => setSettings({...settings, profileVisibility: v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="team">Team Only</SelectItem><SelectItem value="organization">Organization</SelectItem><SelectItem value="private">Private</SelectItem></SelectContent></Select><p className="text-sm text-muted-foreground">Who can see your profile and activity</p></div>
                <Separator />
                <div className="flex items-center justify-between"><div><Label>Activity Status</Label><p className="text-sm text-muted-foreground">Show when you&apos;re active to team members</p></div><Switch checked={settings.activityStatus} onCheckedChange={v => setSettings({...settings, activityStatus: v})} /></div>
                <div className="flex items-center justify-between"><div><Label>Read Receipts</Label><p className="text-sm text-muted-foreground">Let others know when you&apos;ve seen their content</p></div><Switch checked={settings.readReceipts} onCheckedChange={v => setSettings({...settings, readReceipts: v})} /></div>
                <div className="flex items-center justify-between"><div><Label>Data Collection</Label><p className="text-sm text-muted-foreground">Help improve TeamWeave with anonymous usage data</p></div><Switch checked={settings.dataCollection} onCheckedChange={v => setSettings({...settings, dataCollection: v})} /></div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-destructive/50">
            <CardHeader><CardTitle className="text-destructive">Danger Zone</CardTitle><CardDescription>Irreversible actions</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <Button variant="destructive" onClick={() => toast({ title: 'Account deletion', description: 'This would delete your account and all data.', variant: 'destructive' })}>Delete Account</Button>
              <Button variant="outline" onClick={() => toast({ title: 'Data export', description: 'Preparing your data export...' })}>Export My Data</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader><CardTitle>Two-Factor Authentication</CardTitle><CardDescription>Add an extra layer of security to your account</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-3"><Shield className="w-6 h-6 text-primary-500" /><div><Label>Two-Factor Authentication</Label><p className="text-sm text-muted-foreground">{settings.twoFactorEnabled ? 'Enabled' : 'Disabled'}</p></div></div>
                <Button variant={settings.twoFactorEnabled ? 'outline' : 'default'} onClick={() => setSettings({...settings, twoFactorEnabled: !settings.twoFactorEnabled})}>{settings.twoFactorEnabled ? 'Disable' : 'Enable 2FA'}</Button>
              </div>
              {!settings.twoFactorEnabled && <p className="text-sm text-muted-foreground">Enabling 2FA will require an authenticator app code when signing in.</p>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Session Management</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label><Select value={settings.sessionTimeout} onValueChange={v => setSettings({...settings, sessionTimeout: v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="15">15 minutes</SelectItem><SelectItem value="30">30 minutes</SelectItem><SelectItem value="60">1 hour</SelectItem><SelectItem value="480">8 hours</SelectItem><SelectItem value="1440">24 hours</SelectItem></SelectContent></Select></div>
              <div className="flex items-center justify-between"><div><Label>Login Alerts</Label><p className="text-sm text-muted-foreground">Get notified of new logins</p></div><Switch checked={settings.loginAlerts} onCheckedChange={v => setSettings({...settings, loginAlerts: v})} /></div>
              <Button variant="outline" onClick={() => toast({ title: 'Sessions revoked', description: 'All other sessions have been logged out.' })}>Revoke All Other Sessions</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations">
          <Card>
            <CardHeader><CardTitle>Sync Settings</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between"><div><Label>Auto Sync</Label><p className="text-sm text-muted-foreground">Automatically sync connected integrations</p></div><Switch checked={settings.autoSync} onCheckedChange={v => setSettings({...settings, autoSync: v})} /></div>
                <div className="space-y-2"><Label htmlFor="syncFrequency">Sync Frequency</Label><Select value={settings.syncFrequency} onValueChange={v => setSettings({...settings, syncFrequency: v})} disabled={!settings.autoSync}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="1">Every hour</SelectItem><SelectItem value="6">Every 6 hours</SelectItem><SelectItem value="12">Every 12 hours</SelectItem><SelectItem value="24">Daily</SelectItem></SelectContent></Select></div>
                <Button variant="outline" onClick={() => toast({ title: 'Sync started', description: 'Manual sync initiated for all integrations.' })}>Sync Now</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advanced">
          <Card>
            <CardHeader><CardTitle>Developer Options</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between"><div><Label>API Access</Label><p className="text-sm text-muted-foreground">Enable API key generation for integrations</p></div><Switch checked={settings.apiAccess} onCheckedChange={v => setSettings({...settings, apiAccess: v})} /></div>
                <div className="flex items-center justify-between"><div><Label>Debug Mode</Label><p className="text-sm text-muted-foreground">Show debug information in console</p></div><Switch checked={settings.debugMode} onCheckedChange={v => setSettings({...settings, debugMode: v})} /></div>
                <Button variant="outline" onClick={() => toast({ title: 'API keys', description: 'Navigate to Security page to manage API keys.' })}>Manage API Keys</Button>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Data Management</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-4">
                <Button variant="outline" onClick={() => toast({ title: 'Export started', description: 'Your data export will be ready shortly.' })}><Download className="w-4 h-4 mr-2" />Export All Data</Button>
                <Button variant="outline" onClick={() => toast({ title: 'Import', description: 'Data import feature coming soon.' })}><Upload className="w-4 h-4 mr-2" />Import Data</Button>
                <Button variant="outline" onClick={() => toast({ title: 'Cache cleared', description: 'Local cache has been cleared.' })}><RefreshCw className="w-4 h-4 mr-2" />Clear Cache</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-4 pt-4 border-t">
        <Button variant="outline" onClick={() => setSettings({...settings, displayName: 'Sarah Chen', email: 'sarah@company.com', timezone: 'America/Los_Angeles', language: 'en', dateFormat: 'MM/DD/YYYY', emailNotifications: true, pushNotifications: true, desktopNotifications: false, weeklyDigest: true, reminderAlerts: true, mentionAlerts: true, theme: 'system', density: 'comfortable', sidebarCollapsed: false, profileVisibility: 'team', activityStatus: true, readReceipts: true, dataCollection: true, twoFactorEnabled: false, sessionTimeout: '30', loginAlerts: true, autoSync: true, syncFrequency: '6', apiAccess: false, debugMode: false})}>Reset to Defaults</Button>
        <Button onClick={handleSave} disabled={isSaving}>{isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 'Save Changes'}</Button>
      </div>
    </div>
  );
}