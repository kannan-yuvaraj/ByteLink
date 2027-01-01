import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useTheme } from '@/hooks/useTheme';
import { useMockAuth } from '@/contexts/MockAuthContext';
import { Moon, Sun, Shield, Eye, Bell, User, LogOut } from 'lucide-react';

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useMockAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <AppLayout title="Settings" subtitle="Manage your account and preferences">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Appearance */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
            {theme === 'dark' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            Appearance
          </h2>
          
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium text-text-primary">Dark Mode</Label>
              <p className="text-sm text-muted-foreground">Switch between light and dark themes</p>
            </div>
            <Switch checked={theme === 'dark'} onCheckedChange={toggleTheme} />
          </div>
        </Card>

        <p className="text-sm text-muted-foreground">
          Coming later: the next three boxes show what you will be able to choose. They don't do anything yet.
        </p>

        {/* Privacy */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Privacy & Data
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium text-text-primary">Profile Visibility</Label>
                <p className="text-sm text-muted-foreground">Allow other students to find you</p>
              </div>
              <Switch defaultChecked disabled />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium text-text-primary">Show Skill Timeline</Label>
                <p className="text-sm text-muted-foreground">Let teammates see your growth history</p>
              </div>
              <Switch defaultChecked disabled />
            </div>
          </div>
        </Card>

        {/* Collaboration Mirror */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Collaboration Mirror
          </h2>
          
          <div className="rounded-lg bg-brand-soft p-4 mb-4">
            <p className="text-sm text-text-secondary">
              The Collaboration Mirror will show team-level insights about participation balance. 
              It will never show individual scores, names, or rankings.
            </p>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium text-text-primary">Enable by Default</Label>
              <p className="text-sm text-muted-foreground">Auto-enable mirror in new team spaces</p>
            </div>
            <Switch disabled />
          </div>
        </Card>

        {/* Notifications */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium text-text-primary">Event Reminders</Label>
                <p className="text-sm text-muted-foreground">Get notified about upcoming events</p>
              </div>
              <Switch defaultChecked disabled />
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium text-text-primary">Team Messages</Label>
                <p className="text-sm text-muted-foreground">Notifications for team chat messages</p>
              </div>
              <Switch defaultChecked disabled />
            </div>
          </div>
        </Card>

        {/* Account */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
            <User className="h-5 w-5" />
            Account
          </h2>
          
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-text-primary">{user.display_name}</p>
              <p className="text-sm text-muted-foreground">{user.university || 'University not set'}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate('/profile-setup')}>
              Edit Profile
            </Button>
          </div>

          <Separator className="my-4" />

          <Button
            variant="ghost"
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Leave the demo
          </Button>
        </Card>
      </div>
    </AppLayout>
  );
}
