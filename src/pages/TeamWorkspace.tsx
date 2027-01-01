import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Users, MessageSquare, Calendar, ArrowRight } from 'lucide-react';
import { useMockAuth } from '@/contexts/MockAuthContext';
import { subscribeToTeams, getEvent, MockTeam, MockEvent } from '@/stores/mockDataStore';

interface TeamWithEvent extends MockTeam {
  event: MockEvent | null;
}

export default function TeamWorkspace() {
  const navigate = useNavigate();
  const { user } = useMockAuth();
  const [teams, setTeams] = useState<TeamWithEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('all');

  useEffect(() => subscribeToTeams((all) => {
    setTeams(all
      .filter(team => team.member_ids.includes(user.user_id))
      .map(team => ({ ...team, event: getEvent(team.event_id) })));
  }), [user]);

  // Get unique events from teams
  const uniqueEvents = teams.reduce((acc, team) => {
    if (team.event && !acc.find(e => e.id === team.event?.id)) {
      acc.push(team.event);
    }
    return acc;
  }, [] as MockEvent[]);

  // Filter teams by selected event
  const filteredTeams = selectedEventId === 'all' 
    ? teams 
    : teams.filter(team => team.event_id === selectedEventId);

  return (
    <AppLayout title="Team Space" subtitle="Manage your teams and collaborate">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Event Filter */}
        {uniqueEvents.length > 0 && (
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-text-primary">Filter by Event:</span>
            <Select value={selectedEventId} onValueChange={setSelectedEventId}>
              <SelectTrigger className="w-[280px]">
                <SelectValue placeholder="All Events" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Events</SelectItem>
                {uniqueEvents.map((event) => (
                  <SelectItem key={event.id} value={event.id}>
                    {event.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Teams List */}
        {filteredTeams.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Users className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-text-primary mb-2">No teams yet</h3>
            <p className="text-muted-foreground mb-4">
              Join an event and create or join a team to start collaborating!
            </p>
            <Button onClick={() => navigate('/events')}>
              <Calendar className="h-4 w-4 mr-2" />
              Browse Events
            </Button>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredTeams.map((team) => (
              <Card 
                key={team.id} 
                className="p-5 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => navigate(`/team/${team.id}`)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-text-primary">{team.name}</h3>
                    {team.event && (
                      <Badge variant="secondary" className="mt-1 text-xs">
                        {team.event.name}
                      </Badge>
                    )}
                  </div>
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {team.member_ids?.length || 0}
                  </Badge>
                </div>
                
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {team.description || 'No description'}
                </p>

                {team.desired_skills && team.desired_skills.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {team.desired_skills.slice(0, 3).map((skill) => (
                      <Badge key={skill} variant="outline" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                    {team.desired_skills.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{team.desired_skills.length - 3}
                      </Badge>
                    )}
                  </div>
                )}

                <Button className="w-full group">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Open Workspace
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
