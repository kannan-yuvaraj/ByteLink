import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/card';
import { Users, Target, ArrowRight, Clock, Calendar, Plus, MapPin, IndianRupee } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link, useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { useMockAuth } from '@/contexts/MockAuthContext';
import { subscribeToEvents, getTeamsByUser, getTaskAttemptsByUser, MockEvent, MockTeam, MockTaskAttempt } from '@/stores/mockDataStore';
import { CreateEventModal } from '@/components/modals/CreateEventModal';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useMockAuth();
  const [events, setEvents] = useState<MockEvent[]>([]);
  const [teams, setTeams] = useState<MockTeam[]>([]);
  const [taskAttempts, setTaskAttempts] = useState<MockTaskAttempt[]>([]);
  const [createEventOpen, setCreateEventOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToEvents((allEvents) => {
      setEvents(allEvents.slice(0, 3));
    });

    if (user) {
      setTeams(getTeamsByUser(user.user_id));
      setTaskAttempts(getTaskAttemptsByUser(user.user_id));
    }

    return () => unsubscribe();
  }, [user]);

  const formatDate = (dateString: string) => {
    if (!dateString) return 'TBD';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getEventTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      hackathon: 'Hackathon',
      college_event: 'College Event',
      workshop: 'Workshop',
      project: 'Project'
    };
    return labels[type] || type;
  };

  return (
    <AppLayout title={user ? `Hi, ${user.display_name || 'there'}` : "Welcome to ByteLink"} subtitle="">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Section - Events and Task Attempts */}
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Upcoming Events */}
          <Card className="p-4 sm:p-6 lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
              <h2 className="text-lg font-semibold text-text-primary">Upcoming Events</h2>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setCreateEventOpen(true)}>
                  <Plus className="h-4 w-4 mr-1" />
                  Create Event
                </Button>
                <Button variant="link" className="text-primary p-0 h-auto" asChild>
                  <Link to="/events" className="flex items-center gap-1">
                    View all
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
            
            {events.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                  <Calendar className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground mb-3">No events yet</p>
                <Button onClick={() => setCreateEventOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Event
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {events.map((event) => (
                  <div 
                    key={event.id} 
                    onClick={() => navigate(`/events/${event.id}`)}
                    className="rounded-lg border border-border p-4 hover:bg-muted/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-semibold text-text-primary">{event.name}</h3>
                      <div className="flex items-center gap-2">
                        {event.is_paid && (
                          <Badge variant="outline" className="text-warning border-warning">
                            <IndianRupee className="h-3 w-3 mr-0.5" />
                            {event.fee_amount}
                          </Badge>
                        )}
                        <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">
                          {getEventTypeLabel(event.event_type)}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{event.organizer_name || 'Community'}</p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDate(event.start_date)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {event.team_size_min}-{event.team_size_max} members
                      </span>
                      {event.event_mode === 'offline' && event.venue && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {event.venue}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Recent Task Attempts */}
          <Card className="p-4 sm:p-6 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
              <h2 className="text-lg font-semibold text-text-primary">Skill Tasks</h2>
              <Button variant="link" className="text-primary p-0 h-auto" asChild>
                <Link to="/microtasks" className="flex items-center gap-1">
                  View all
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            
            {taskAttempts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                  <Target className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground mb-3">No tasks attempted yet</p>
                <Button variant="link" className="text-primary p-0 h-auto" asChild>
                  <Link to="/microtasks">Start a skill task</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {taskAttempts.slice(0, 5).map((attempt) => (
                  <div key={attempt.id} className="flex items-center gap-3 p-3 rounded-lg border border-border">
                    <Badge variant="outline" className="text-success border-success">Attempted</Badge>
                    <span className="text-sm font-medium text-text-primary">{attempt.skill}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Your Teams Section */}
        <Card className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <h2 className="text-lg font-semibold text-text-primary">Your Teams</h2>
            <Button variant="link" className="text-primary p-0 h-auto" asChild>
              <Link to="/events" className="flex items-center gap-1">
                Find a team
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          
          {teams.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <Users className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground mb-3">You haven't joined any teams yet</p>
              <Button onClick={() => navigate('/events')}>
                Browse Events to Join a Team
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {teams.map((team) => (
                <div 
                  key={team.id} 
                  onClick={() => navigate(`/team/${team.id}`)}
                  className="rounded-lg border border-border p-4 hover:bg-muted/50 transition-colors cursor-pointer"
                >
                  <h3 className="font-semibold text-text-primary">{team.name}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">{team.description || 'No description'}</p>
                  <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                    <Users className="h-3 w-3" />
                    <span>{team.member_ids?.length || 1} member{team.member_ids?.length !== 1 ? 's' : ''}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <CreateEventModal open={createEventOpen} onOpenChange={setCreateEventOpen} />
    </AppLayout>
  );
}
