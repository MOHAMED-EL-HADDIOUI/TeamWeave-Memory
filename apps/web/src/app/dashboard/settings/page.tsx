'use client';

import { useState } from 'react';
import { Save, Loader2, Shield, Key, Bell, Eye, EyeOff, Globe, Users, Database, Palette, Moon, Sun, Monitor, CheckCircle, AlertCircle, Info, Trash2, Download, Upload, RefreshCw, LogOut, Mail, Smartphone, Settings as SettingsIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [isSaving, setIsSaving] = useState(false);
  const [settings, setSettings] = useState({
    displayName: 'Sarah Chen', email: 'sarah@company.com', timezone: 'America/Los_Angeles', language: 'en', dateFormat: 'MM/DD/YYYY',
    emailNotifications: true, pushNotifications: true, desktopNotifications: false, weeklyDigest: true, reminderAlerts: true, mentionAlerts: true,
    theme: 'system', density: 'comfortable', sidebarCollapsed: false,
    profileVisibility: 'team', activityStatus: true, readReceipts: true, dataCollection: true,
    twoFactorEnabled: false, sessionTimeout: '30', loginAlerts: true,
    autoSync: true, syncFrequency: '6',
    apiAccess: false, debugMode: false,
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
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="animate-fade-in-up">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your preferences and account settings</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <div className="overflow-x-auto -mx-4 px-4">
          <TabsList className="rounded-2xl p-1">
            {tabs.map(tab => (
              <TabsTrigger key={tab.id} value={tab.id} className="gap-2 rounded-xl whitespace-nowrap">
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="general" className="space-y-6 animate-fade-in-up">
          <Card className="border-border/60">
            <CardHeader><CardTitle>Profile</CardTitle><CardDescription>How others see you on TeamWeave Memory</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                <Avatar className="h-20 w-20"><AvatarFallback className="text-2xl">SC</AvatarFallback></Avatar>
                <div className="flex-1 space-y-4 w-full">
                  <div className="space-y-1.5"><Label>Display Name</Label><Input value={settings.displayName} onChange={e => setSettings({...settings, displayName: e.target.value})} className="h-11 rounded-xl" /></div>
                  <div className="space-y-1.5"><Label>Email Address</Label><Input value={settings.email} disabled className="h-11 rounded-xl" /></div>
                </div>
              </div>
              <Separator />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5"><Label>Timezone</Label><Select value={settings.timezone} onValueChange={v => setSettings({...settings, timezone: v})}><SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="America/Los_Angeles">Pacific Time</SelectItem><SelectItem value="America/New_York">Eastern Time</SelectItem><SelectItem value="Europe/London">GMT</SelectItem><SelectItem value="Asia/Tokyo">Japan Time</SelectItem></SelectContent></Select></div>
                <div className="space-y-1.5"><Label>Language</Label><Select value={settings.language} onValueChange={v => setSettings({...settings, language: v})}><SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="en">English</SelectItem><SelectItem value="es">Spanish</SelectItem><SelectItem value="fr">French</SelectItem><SelectItem value="de">German</SelectItem></SelectContent></Select></div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6 animate-fade-in-up">
          <Card className="border-border/60">
            <CardHeader><CardTitle>Email Notifications</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <SwitchRow label="All Email Notifications" desc="Master toggle for all email notifications" checked={settings.emailNotifications} onChange={v => setSettings({...settings, emailNotifications: v})} />
              <Separator />
              <SwitchRow label="Weekly Digest" desc="Summary of your team&apos;s activity each week" checked={settings.weeklyDigest} onChange={v => setSettings({...settings, weeklyDigest: v})} disabled={!settings.emailNotifications} />
              <SwitchRow label="Reminder Alerts" desc="Email when reminders are due" checked={settings.reminderAlerts} onChange={v => setSettings({...settings, reminderAlerts: v})} disabled={!settings.emailNotifications} />
              <SwitchRow label="Mention Alerts" desc="Email when you&apos;re mentioned in memories" checked={settings.mentionAlerts} onChange={v => setSettings({...settings, mentionAlerts: v})} disabled={!settings.emailNotifications} />
            </CardContent>
          </Card>
          <Card className="border-border/60">
            <CardHeader><CardTitle>Push & Desktop Notifications</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <SwitchRow label="Push Notifications" desc="Receive push notifications on mobile" checked={settings.pushNotifications} onChange={v => setSettings({...settings, pushNotifications: v})} />
              <SwitchRow label="Desktop Notifications" desc="Show notifications on desktop" checked={settings.desktopNotifications} onChange={v => setSettings({...settings, desktopNotifications: v})} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-6 animate-fade-in-up">
          <Card className="border-border/60">
            <CardHeader><CardTitle>Theme</CardTitle></CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { id: 'light', icon: Sun },
                  { id: 'dark', icon: Moon },
                  { id: 'system', icon: Monitor },
                ].map(theme => (
                  <button key={theme.id} onClick={() => { setSettings({...settings, theme: theme.id}); const root = document.documentElement; root.classList.remove('light', 'dark'); if (theme.id === 'system') root.classList.add(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); else root.classList.add(theme.id); localStorage.setItem('theme', theme.id); }}
                    className={cn('relative p-5 rounded-2xl border-2 transition-all text-center', settings.theme === theme.id ? 'border-primary bg-primary/5' : 'border-border/60 hover:border-primary/30')}>
                    <input type="radio" name="theme" value={theme.id} checked={settings.theme === theme.id} className="sr-only" readOnly />
                    <theme.icon className={cn('w-8 h-8 mx-auto mb-2', settings.theme === theme.id ? 'text-primary' : 'text-muted-foreground')} />
                    <span className="font-medium capitalize text-sm">{theme.id}</span>
                    {settings.theme === theme.id && <CheckCircle className="absolute top-2 right-2 w-5 h-5 text-primary" />}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/60">
            <CardHeader><CardTitle>Layout & Density</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <SwitchRow label="Compact Mode" desc="Reduce spacing for more content" checked={settings.density === 'compact'} onChange={v => setSettings({...settings, density: v ? 'compact' : 'comfortable'})} />
              <SwitchRow label="Collapse Sidebar" desc="Start with sidebar collapsed" checked={settings.sidebarCollapsed} onChange={v => setSettings({...settings, sidebarCollapsed: v})} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy" className="space-y-6 animate-fade-in-up">
          <Card className="border-border/60">
            <CardHeader><CardTitle>Privacy Settings</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5"><Label>Profile Visibility</Label><Select value={settings.profileVisibility} onValueChange={v => setSettings({...settings, profileVisibility: v})}><SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="team">Team Only</SelectItem><SelectItem value="organization">Organization</SelectItem><SelectItem value="private">Private</SelectItem></SelectContent></Select></div>
              <Separator />
              <SwitchRow label="Activity Status" desc="Show when you&apos;re active to team members" checked={settings.activityStatus} onChange={v => setSettings({...settings, activityStatus: v})} />
              <SwitchRow label="Read Receipts" desc="Let others know when you&apos;ve seen their content" checked={settings.readReceipts} onChange={v => setSettings({...settings, readReceipts: v})} />
              <SwitchRow label="Data Collection" desc="Help improve TeamWeave with anonymous usage data" checked={settings.dataCollection} onChange={v => setSettings({...settings, dataCollection: v})} />
            </CardContent>
          </Card>
          <Card className="border-destructive/30 border-border/60">
            <CardHeader><CardTitle className="text-destructive">Danger Zone</CardTitle><CardDescription>Irreversible actions</CardDescription></CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              <Button variant="destructive" className="rounded-xl" onClick={() => toast({ title: 'Account deletion', description: 'This would delete your account and all data.', variant: 'destructive' })}><Trash2 className="w-4 h-4 mr-2" />Delete Account</Button>
              <Button variant="outline" className="rounded-xl" onClick={() => toast({ title: 'Data export', description: 'Preparing your data export...' })}><Download className="w-4 h-4 mr-2" />Export My Data</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-4 pt-4 border-t border-border/60 animate-fade-in">
        <Button variant="outline" className="rounded-xl" onClick={() => toast({ title: 'Reset', description: 'Settings reset to defaults.' })}>Reset to Defaults</Button>
        <Button onClick={handleSave} disabled={isSaving} className="rounded-xl">{isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 'Save Changes'}</Button>
      </div>
    </div>
  );
}

function SwitchRow({ label, desc, checked, onChange, disabled }: { label: string; desc: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0"><Label className="text-sm">{label}</Label><p className="text-xs text-muted-foreground">{desc}</p></div>
      <Switch checked={checked} onCheckedChange={onChange} disabled={disabled} className="flex-shrink-0" />
    </div>
  );
}
