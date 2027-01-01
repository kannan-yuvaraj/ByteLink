import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Sparkles, 
  ListChecks, 
  Calendar, 
  Users, 
  MessagesSquare,
  TrendingUp, 
  Settings,
  Zap,
  Moon,
  Sun,
  LogOut,
  ChevronDown
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/hooks/useTheme';
import { useMockAuth } from '@/contexts/MockAuthContext';
import { subscribeToTeams, MockTeam } from '@/stores/mockDataStore';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Skills', href: '/skills', icon: Sparkles },
  { name: 'Micro-tasks', href: '/microtasks', icon: ListChecks },
  { name: 'Events', href: '/events', icon: Calendar },
  { name: 'Team Space', href: '/team', icon: MessagesSquare },
  { name: 'Skill Timeline', href: '/timeline', icon: TrendingUp },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-[260px] border-r border-border lg:block">
      <SidebarContent />
    </aside>
  );
}

export function SidebarContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useMockAuth();
  const [teams, setTeams] = useState<MockTeam[]>([]);
  const [teamsOpen, setTeamsOpen] = useState(true);

  useEffect(() => subscribeToTeams((all) => {
    setTeams(all.filter(t => t.member_ids.includes(user?.user_id || '')));
  }), [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-full flex-col bg-sidebar">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2.5 border-b border-border px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
          <Zap className="h-4 w-4 text-primary-foreground" />
        </div>
        <span className="text-lg font-semibold text-text-primary">ByteLink</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <Link
              key={item.name}
              to={item.href}
              className={cn(
                'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-brand-soft text-primary'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              )}
            >
              <item.icon className={cn(
                'h-[18px] w-[18px] transition-colors',
                isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-sidebar-accent-foreground'
              )} />
              {item.name}
            </Link>
          );
        })}

        {/* Teams Section */}
        {teams.length > 0 && (
          <Collapsible open={teamsOpen} onOpenChange={setTeamsOpen} className="mt-4">
            <CollapsibleTrigger className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent">
              <Users className="h-[18px] w-[18px] text-muted-foreground" />
              <span className="flex-1 text-left">Your Teams</span>
              <ChevronDown className={cn(
                "h-4 w-4 text-muted-foreground transition-transform",
                teamsOpen && "rotate-180"
              )} />
            </CollapsibleTrigger>
            <CollapsibleContent className="pl-6 pt-1 space-y-1">
              {teams.map((team) => {
                const isActive = location.pathname === `/team/${team.id}`;
                return (
                  <Link
                    key={team.id}
                    to={`/team/${team.id}`}
                    className={cn(
                      'block rounded-lg px-3 py-2 text-sm transition-colors',
                      isActive
                        ? 'bg-brand-soft text-primary'
                        : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                    )}
                  >
                    {team.name}
                  </Link>
                );
              })}
            </CollapsibleContent>
          </Collapsible>
        )}
      </nav>

      {/* Theme Toggle & User */}
      <div className="border-t border-border p-4 space-y-3">
        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleTheme}
          className="w-full justify-start gap-3 text-muted-foreground"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="h-4 w-4" />
              Light Mode
            </>
          ) : (
            <>
              <Moon className="h-4 w-4" />
              Dark Mode
            </>
          )}
        </Button>

        {/* User Profile */}
        {user ? (
          <div className="rounded-lg bg-brand-soft px-3 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                {user.display_name?.slice(0, 2).toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-text-primary">{user.display_name}</p>
                <p className="truncate text-xs text-muted-foreground">{user.major || 'Student'}</p>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Leave the demo" onClick={handleLogout}>
                <LogOut className="h-4 w-4 text-muted-foreground" />
              </Button>
            </div>
          </div>
        ) : (
          <Button onClick={() => navigate('/login')} className="w-full">
            Sign In
          </Button>
        )}
      </div>
    </div>
  );
}
