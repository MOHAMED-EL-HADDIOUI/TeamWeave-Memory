import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useElectron } from '../context/ElectronContext';
import {
  LayoutDashboard, Search, Database, GitBranch, Bell, Zap, Users, Shield, Settings, CreditCard,
  ChevronLeft, ChevronRight, Brain, LogOut, Moon, Sun, Monitor, Plus, ChevronDown, Sparkles,
  Command, MessageSquare, Mail, FileText
} from 'lucide-react';
import { Logo } from '@/components/Logo';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';
import { Avatar, AvatarFallback } from './ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from './ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Search', href: '/search', icon: Search },
  { name: 'Memories', href: '/memories', icon: Database },
  { name: 'Knowledge Graph', href: '/graph', icon: GitBranch },
  { name: 'Reminders', href: '/reminders', icon: Bell },
  { name: 'Integrations', href: '/integrations', icon: Zap },
  { name: 'Team', href: '/team', icon: Users },
  { name: 'Security', href: '/security', icon: Shield },
  { name: 'Settings', href: '/settings', icon: Settings },
  { name: 'Billing', href: '/billing', icon: CreditCard },
];

export default function Layout() {
  const { electron, isElectron, isReady } = useElectron();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');

  // Cmd+K keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); navigate('/search'); }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  // Theme setup
  useEffect(() => {
    const saved = (localStorage.getItem('theme') as 'light' | 'dark' | 'system') || 'system';
    setTheme(saved);
    const root = document.documentElement;
    if (saved === 'system') root.classList.add(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    else root.classList.add(saved);
    return () => { root.classList.remove('light', 'dark'); };
  }, []);

  if (!isReady) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <Logo size="md" />
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen bg-background overflow-hidden">
      {/* Skip link */}
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:p-4 focus:bg-background focus:border focus:border-border">
        Skip to main content
      </a>

      {/* Sidebar */}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border/60 transition-all duration-300 flex flex-col',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-16'
      )}>
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center justify-between px-4 border-b border-border/50">
            <NavLink to="/" className="flex items-center gap-2.5 min-w-0">
              <Logo size="sm" />
              <span className={cn('font-bold text-sm truncate', !sidebarOpen && 'lg:hidden')}>TeamWeave</span>
            </NavLink>
            <button className="hidden lg:flex p-1.5 rounded-lg hover:bg-muted transition-colors" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <ChevronLeft className={cn('w-4 h-4 text-muted-foreground transition-transform', !sidebarOpen && 'rotate-180')} />
            </button>
            <button className="lg:hidden p-1.5 rounded-lg hover:bg-muted" onClick={() => setSidebarOpen(false)}>
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto overflow-x-hidden" role="navigation" aria-label="Main navigation">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href || (item.href !== '/' && location.pathname.startsWith(item.href));
              return (
                <Tooltip key={item.name} disableHoverableContent>
                  <TooltipTrigger asChild>
                    <NavLink
                      to={item.href}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                        isActive
                          ? 'bg-primary/10 text-primary dark:bg-primary/20'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      )}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <item.icon className="w-5 h-5 flex-shrink-0" />
                      <span className={cn('truncate', !sidebarOpen && 'lg:hidden')}>{item.name}</span>
                    </NavLink>
                  </TooltipTrigger>
                  <TooltipContent side="right" align="center" className={sidebarOpen ? 'hidden' : ''}>
                    <p>{item.name}</p>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </nav>

          {/* Account Section */}
          <div className={cn('p-3 border-t border-border/50', !sidebarOpen && 'lg:p-2')}>
            <div className={cn('flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted transition-colors cursor-pointer', !sidebarOpen && 'lg:justify-center lg:px-0')}
              onClick={() => navigate('/settings')}>
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center flex-shrink-0 shadow-sm">
                <span className="text-xs font-bold text-white">SC</span>
              </div>
              <div className={cn('flex-1 min-w-0', !sidebarOpen && 'lg:hidden')}>
                <p className="text-sm font-medium truncate">Sarah Chen</p>
                <p className="text-xs text-muted-foreground truncate">sarah@company.com</p>
              </div>
            </div>
            <Button variant="ghost" className={cn('w-full justify-start gap-2 text-muted-foreground mt-1 h-9 rounded-xl', !sidebarOpen && 'lg:justify-center lg:px-0')} onClick={() => navigate('/login')}>
              <LogOut className="w-4 h-4 flex-shrink-0" />
              <span className={cn(!sidebarOpen && 'lg:hidden')}>Sign out</span>
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
      )}

      {/* Main Content */}
      <div className={cn('flex-1 flex flex-col min-w-0 transition-all duration-300', sidebarOpen ? 'lg:pl-64' : 'lg:pl-16')}>
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-background/80 backdrop-blur-xl border-b border-border/50 flex-shrink-0">
          <div className="flex h-full items-center justify-between px-4 sm:px-6">
            <button className="lg:hidden p-2 rounded-lg hover:bg-muted" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Search bar */}
            <div className="flex-1 max-w-xl mx-4 lg:mx-0">
              <div className="relative group" onClick={() => navigate('/search')}>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                <div className="w-full pl-10 pr-4 py-2 bg-muted/50 border border-border/60 rounded-xl text-sm text-muted-foreground cursor-pointer hover:bg-muted hover:border-border transition-all">
                  Search memories...
                </div>
                <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 bg-background border rounded-md text-[10px] text-muted-foreground font-mono">
                  <Command className="w-3 h-3" />K
                </kbd>
              </div>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl relative">
                    <Bell className="w-4 h-4" />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom" align="end"><p>Notifications</p></TooltipContent>
              </Tooltip>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 rounded-xl p-0">
                    <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-sm font-semibold text-white shadow-sm">SC</div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="px-3 py-2"><p className="text-sm font-medium">Sarah Chen</p><p className="text-xs text-muted-foreground">sarah@company.com</p></div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/settings')}><Settings className="w-4 h-4 mr-2" />Settings</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/security')}><Shield className="w-4 h-4 mr-2" />Security</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => navigate('/login')}>
                    <LogOut className="w-4 h-4 mr-2" />Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 sm:p-8 lg:p-10 overflow-auto" id="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
