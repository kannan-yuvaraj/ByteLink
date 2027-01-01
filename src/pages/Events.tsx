import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Filter, Calendar, Users, Plus, ArrowRight, Clock, MapPin, IndianRupee } from 'lucide-react';
import { useMockAuth } from '@/contexts/MockAuthContext';
import { subscribeToEvents, MockEvent } from '@/stores/mockDataStore';
import { SkillChip } from '@/components/SkillChip';
import { CreateEventModal } from '@/components/modals/CreateEventModal';

export default function Events() {
  const navigate = useNavigate();
  const { user } = useMockAuth();
  const [events, setEvents] = useState<MockEvent[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [createEventOpen, setCreateEventOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToEvents(setEvents);
    return () => unsubscribe();
  }, []);

  const filteredEvents = events.filter(event => {
    const matchesSearch = 
      event.name.toLowerCase().includes(search.toLowerCase()) ||
      (event.organizer_name || '').toLowerCase().includes(search.toLowerCase());
    
    if (filter === 'registered' && user) {
      return matchesSearch && event.registered_users?.includes(user.user_id);
    }
    if (filter === 'hackathon') {
      return matchesSearch && event.event_type === 'hackathon';
    }
    if (filter === 'workshop') {
      return matchesSearch && event.event_type === 'workshop';
    }
    
    return matchesSearch;
  });

  const registeredCount = user ? events.filter(e => e.registered_users?.includes(user.user_id)).length : 0;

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
    <AppLayout title="Events" subtitle="Discover hackathons and projects to join">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative min-w-[200px] flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input 
              placeholder="Search events..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-[180px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Filter by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Events</SelectItem>
              <SelectItem value="registered">My Registered</SelectItem>
              <SelectItem value="hackathon">Hackathons</SelectItem>
              <SelectItem value="workshop">Workshops</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={() => setCreateEventOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Event
          </Button>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-6 rounded-lg border border-border bg-card px-6 py-4">
          <div>
            <span className="text-2xl font-bold text-text-primary">{events.length}</span>
            <p className="text-sm text-muted-foreground">Available Events</p>
          </div>
          <div className="h-10 w-px bg-border" />
          <div>
            <span className="text-2xl font-bold text-primary">{registeredCount}</span>
            <p className="text-sm text-muted-foreground">Registered</p>
          </div>
        </div>

        {/* Event Grid */}
        {filteredEvents.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Calendar className="h-8 w-8 text-muted-foreground" />
            </div>
            {events.length === 0 ? (
              <>
                <h3 className="text-lg font-semibold text-text-primary mb-2">No events yet</h3>
                <p className="text-muted-foreground mb-4">Be the first to create an event!</p>
                <Button onClick={() => setCreateEventOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Event
                </Button>
              </>
            ) : (
              <>
                <h3 className="text-lg font-semibold text-text-primary mb-2">No events found</h3>
                <p className="text-text-secondary">Try adjusting your search or filters</p>
              </>
            )}
          </Card>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredEvents.map((event) => {
              const isRegistered = user && event.registered_users?.includes(user.user_id);
              
              return (
                <Card 
                  key={event.id} 
                  className="overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => navigate(`/events/${event.id}`)}
                >
                  {/* Event Header */}
                  <div className="relative h-32 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Calendar className="h-6 w-6 text-primary" />
                    </div>
                    <div className="absolute top-3 right-3 flex items-center gap-2">
                      {event.is_paid && (
                        <Badge variant="outline" className="bg-background text-warning border-warning">
                          <IndianRupee className="h-3 w-3 mr-0.5" />
                          {event.fee_amount}
                        </Badge>
                      )}
                      {isRegistered && (
                        <Badge className="bg-success text-white">
                          Registered
                        </Badge>
                      )}
                    </div>
                    <Badge variant="secondary" className="absolute top-3 left-3">
                      {event.event_mode === 'online' ? 'Online' : 'Offline'}
                    </Badge>
                  </div>
                  
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="secondary" className="text-xs">
                        {getEventTypeLabel(event.event_type)}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">{event.organizer_name || 'Community'}</p>
                    <h3 className="text-base font-semibold text-text-primary mb-3 line-clamp-1">{event.name}</h3>
                    
                    <div className="flex flex-wrap items-center gap-3 text-sm text-text-secondary mb-4">
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{formatDate(event.start_date)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span>{event.team_size_min}-{event.team_size_max}</span>
                      </div>
                      {event.event_mode === 'offline' && event.venue && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span className="truncate max-w-[100px]">{event.venue}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {event.required_skills?.slice(0, 3).map((skill) => (
                        <SkillChip key={skill} skill={skill} size="sm" />
                      ))}
                      {event.required_skills?.length > 3 && (
                        <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                          +{event.required_skills.length - 3} more
                        </span>
                      )}
                    </div>
                    
                    <Button className="w-full group/btn">
                      View Details
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-0.5" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <CreateEventModal open={createEventOpen} onOpenChange={setCreateEventOpen} />
    </AppLayout>
  );
}
