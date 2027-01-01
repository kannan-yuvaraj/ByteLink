import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Users, Clock, CheckCircle, Plus, UserPlus, MapPin, IndianRupee } from 'lucide-react';
import { useMockAuth } from '@/contexts/MockAuthContext';
import { 
  getEvent, 
  registerForEvent, 
  unregisterFromEvent, 
  getTeamsByEvent, 
  requestToJoinTeam,
  subscribeToTeams,
  MockEvent, 
  MockTeam 
} from '@/stores/mockDataStore';
import { toast } from 'sonner';
import { SkillChip } from '@/components/SkillChip';
import { CreateTeamModal } from '@/components/modals/CreateTeamModal';

export default function EventDetail() {
  const { eventId } = useParams<{ eventId: string }>();
  const { user } = useMockAuth();
  const navigate = useNavigate();
  
  const [event, setEvent] = useState<MockEvent | null>(null);
  const [teams, setTeams] = useState<MockTeam[]>([]);
  const [loading, setLoading] = useState(true);
  const [createTeamOpen, setCreateTeamOpen] = useState(false);

  const isRegistered = event?.registered_users?.includes(user?.user_id || '');
  const userTeam = teams.find(t => t.member_ids.includes(user?.user_id || ''));

  useEffect(() => {
    // Runs once now, then whenever a team changes, such as a join request being accepted.
    return subscribeToTeams(loadEventData);
  }, [eventId]);

  const loadEventData = () => {
    if (!eventId) return;
    
    const eventData = getEvent(eventId);
    const teamsData = getTeamsByEvent(eventId);
    
    setEvent(eventData);
    setTeams(teamsData);
    setLoading(false);
  };

  const handleRegister = () => {
    if (!user || !eventId) {
      toast.error('Please sign in to register');
      navigate('/login');
      return;
    }

    // TODO: Update Firestore event document
    if (isRegistered) {
      unregisterFromEvent(eventId, user.user_id);
      toast.success('Unregistered from event');
    } else {
      registerForEvent(eventId, user.user_id);
      toast.success('Registered for event!');
    }
    loadEventData();
  };

  const handleJoinRequest = (teamId: string) => {
    if (!user) {
      toast.error('Please sign in to join a team');
      return;
    }

    // TODO: Update Firestore team document
    requestToJoinTeam(teamId, user.user_id);
    toast.success('Join request sent!');
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'TBD';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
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

  if (loading) {
    return (
      <AppLayout title="Loading..." subtitle="">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AppLayout>
    );
  }

  if (!event) {
    return (
      <AppLayout title="Event Not Found" subtitle="">
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-4">This event doesn't exist or has been removed.</p>
          <Button onClick={() => navigate('/events')}>Back to Events</Button>
        </Card>
      </AppLayout>
    );
  }

  return (
    <AppLayout title={event.name} subtitle={`Hosted by ${event.organizer_name || 'Community'}`}>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Event Header */}
        <Card className="p-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant={event.event_type === 'hackathon' ? 'default' : 'secondary'}>
                  {getEventTypeLabel(event.event_type)}
                </Badge>
                <Badge variant="outline">
                  {event.event_mode === 'online' ? 'Online' : 'Offline'}
                </Badge>
                {event.is_paid && (
                  <Badge variant="outline" className="text-warning border-warning">
                    <IndianRupee className="h-3 w-3 mr-0.5" />
                    {event.fee_amount}
                  </Badge>
                )}
                {isRegistered && (
                  <Badge variant="outline" className="text-success border-success">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Registered
                  </Badge>
                )}
              </div>
              
              <p className="text-text-secondary max-w-2xl">{event.description}</p>

              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  <span>{formatDate(event.start_date)} - {formatDate(event.end_date)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="h-4 w-4" />
                  <span>{event.team_size_min}-{event.team_size_max} members per team</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  <span>Register by {formatDate(event.registration_deadline)}</span>
                </div>
                {event.event_mode === 'offline' && event.venue && (
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    <span>{event.venue}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2">
                {event.required_skills?.map((skill) => (
                  <SkillChip key={skill} skill={skill} size="sm" />
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Button 
                onClick={handleRegister}
                variant={isRegistered ? 'outline' : 'default'}
              >
                {isRegistered ? 'Unregister' : 'Register for Event'}
              </Button>
              
              {isRegistered && !userTeam && (
                <Button variant="outline" onClick={() => setCreateTeamOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Team
                </Button>
              )}

              {userTeam && (
                <Button variant="outline" onClick={() => navigate(`/team/${userTeam.id}`)}>
                  Go to Your Team
                </Button>
              )}
            </div>
          </div>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 text-center">
            <p className="text-2xl font-bold text-text-primary">{event.registered_users?.length || 0}</p>
            <p className="text-sm text-muted-foreground">Registered</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-2xl font-bold text-text-primary">{teams.length}</p>
            <p className="text-sm text-muted-foreground">Teams</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-2xl font-bold text-text-primary">{event.required_skills?.length || 0}</p>
            <p className="text-sm text-muted-foreground">Skills Needed</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-2xl font-bold text-text-primary">{event.team_size_max}</p>
            <p className="text-sm text-muted-foreground">Max Team Size</p>
          </Card>
        </div>

        {/* Teams Section */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-text-primary mb-4">Teams Looking for Members</h2>
          
          {teams.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No teams yet. Be the first to create one!</p>
              {isRegistered && (
                <Button className="mt-4" onClick={() => setCreateTeamOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Team
                </Button>
              )}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {teams.map((team) => {
                const isMember = team.member_ids.includes(user?.user_id || '');
                const hasRequested = team.join_requests?.includes(user?.user_id || '');
                
                return (
                  <Card 
                    key={team.id} 
                    className="p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => navigate(`/team/${team.id}`)}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-text-primary">{team.name}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{team.description || 'No description'}</p>
                        <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                          <Users className="h-3.5 w-3.5" />
                          <span>{team.member_ids.length} member{team.member_ids.length !== 1 ? 's' : ''}</span>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {team.desired_skills?.slice(0, 3).map((skill) => (
                            <Badge key={skill} variant="outline" className="text-xs">{skill}</Badge>
                          ))}
                        </div>
                      </div>
                      
                      {!isMember && isRegistered && (
                        <Button
                          size="sm"
                          variant={hasRequested ? 'outline' : 'default'}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!hasRequested) handleJoinRequest(team.id);
                          }}
                          disabled={hasRequested}
                        >
                          {hasRequested ? 'Requested' : (
                            <>
                              <UserPlus className="h-3.5 w-3.5 mr-1" />
                              Join
                            </>
                          )}
                        </Button>
                      )}
                      
                      {isMember && (
                        <Badge variant="secondary">Your Team</Badge>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      <CreateTeamModal 
        open={createTeamOpen} 
        onOpenChange={setCreateTeamOpen} 
        eventId={eventId || ''} 
        eventName={event.name}
      />
    </AppLayout>
  );
}
