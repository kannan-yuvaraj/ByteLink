import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { X, Plus, Calendar } from 'lucide-react';
import { useMockAuth } from '@/contexts/MockAuthContext';
import { createEvent, MockEvent } from '@/stores/mockDataStore';
import { toast } from 'sonner';

const SKILL_OPTIONS = [
  'React', 'TypeScript', 'Python', 'Node.js', 'Machine Learning', 
  'UI/UX Design', 'Backend', 'Frontend', 'Mobile', 'Data Science',
  'DevOps', 'Cloud', 'Blockchain', 'AI/ML', 'Database', 'Java',
  'Go', 'Rust', 'Flutter', 'Swift'
];

interface CreateEventModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateEventModal({ open, onOpenChange }: CreateEventModalProps) {
  const { user } = useMockAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    organizer_name: '',
    event_type: '' as MockEvent['event_type'] | '',
    event_mode: 'online' as 'online' | 'offline',
    venue: '',
    team_size_min: 2,
    team_size_max: 5,
    start_date: '',
    end_date: '',
    registration_deadline: '',
    is_paid: false,
    fee_amount: 0
  });
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      organizer_name: '',
      event_type: '',
      event_mode: 'online',
      venue: '',
      team_size_min: 2,
      team_size_max: 5,
      start_date: '',
      end_date: '',
      registration_deadline: '',
      is_paid: false,
      fee_amount: 0
    });
    setSelectedSkills([]);
  };

  const addSkill = (skill: string) => {
    if (!selectedSkills.includes(skill)) {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const removeSkill = (skill: string) => {
    setSelectedSkills(selectedSkills.filter(s => s !== skill));
  };

  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      toast.error('Please enter an event name');
      return false;
    }
    if (!formData.event_type) {
      toast.error('Please select an event type');
      return false;
    }
    if (formData.event_mode === 'offline' && !formData.venue.trim()) {
      toast.error('Please enter a venue for offline events');
      return false;
    }
    if (!formData.start_date || !formData.end_date || !formData.registration_deadline) {
      toast.error('Please fill in all date fields');
      return false;
    }
    if (selectedSkills.length === 0) {
      toast.error('Please select at least one required skill');
      return false;
    }
    if (formData.team_size_min > formData.team_size_max) {
      toast.error('Minimum team size cannot be greater than maximum');
      return false;
    }
    if (formData.is_paid && formData.fee_amount <= 0) {
      toast.error('Please enter a valid fee amount');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please sign in to host an event');
      return;
    }

    if (!validateForm()) return;

    setLoading(true);
    
    try {
      // TODO: Replace with Firestore createEvent call
      const newEvent = createEvent({
        name: formData.name,
        description: formData.description,
        organizer_name: formData.organizer_name || user.display_name,
        event_type: formData.event_type as MockEvent['event_type'],
        event_mode: formData.event_mode,
        venue: formData.event_mode === 'offline' ? formData.venue : undefined,
        required_skills: selectedSkills,
        team_size_min: formData.team_size_min,
        team_size_max: formData.team_size_max,
        start_date: formData.start_date,
        end_date: formData.end_date,
        registration_deadline: formData.registration_deadline,
        is_paid: formData.is_paid,
        fee_amount: formData.is_paid ? formData.fee_amount : undefined,
        host_id: user.user_id
      });

      toast.success('Event created successfully!');
      resetForm();
      onOpenChange(false);
      navigate(`/events/${newEvent.id}`);
    } catch (error) {
      console.error('Error creating event:', error);
      toast.error('Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Create New Event
          </DialogTitle>
          <DialogDescription>
            Fill in the details to host your hackathon, workshop, or project
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          {/* Basic Info */}
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="event-name">Event Name *</Label>
                <Input
                  id="event-name"
                  placeholder="Enter event name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="organizer">Organizer Name</Label>
                <Input
                  id="organizer"
                  placeholder="Your organization or name"
                  value={formData.organizer_name}
                  onChange={(e) => setFormData({ ...formData, organizer_name: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Describe your event, goals, and what participants will achieve..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Event Type *</Label>
                <Select
                  value={formData.event_type}
                  onValueChange={(value) => setFormData({ ...formData, event_type: value as MockEvent['event_type'] })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select event type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hackathon">Hackathon</SelectItem>
                    <SelectItem value="college_event">College Event</SelectItem>
                    <SelectItem value="workshop">Workshop</SelectItem>
                    <SelectItem value="project">Project</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Event Mode *</Label>
                <Select
                  value={formData.event_mode}
                  onValueChange={(value: 'online' | 'offline') => setFormData({ ...formData, event_mode: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select mode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="online">Online</SelectItem>
                    <SelectItem value="offline">Offline</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {formData.event_mode === 'offline' && (
              <div className="space-y-2">
                <Label htmlFor="venue">Venue *</Label>
                <Input
                  id="venue"
                  placeholder="Enter venue address"
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                />
              </div>
            )}
          </div>

          {/* Payment */}
          <div className="space-y-4 p-4 rounded-lg bg-muted/50">
            <div className="flex items-center justify-between">
              <div>
                <Label>Paid Event</Label>
                <p className="text-xs text-muted-foreground">Toggle if this is a paid event</p>
              </div>
              <Switch
                checked={formData.is_paid}
                onCheckedChange={(checked) => setFormData({ ...formData, is_paid: checked })}
              />
            </div>
            
            {formData.is_paid && (
              <div className="space-y-2">
                <Label htmlFor="fee">Fee Amount (₹) *</Label>
                <Input
                  id="fee"
                  type="number"
                  min={1}
                  placeholder="Enter fee amount"
                  value={formData.fee_amount || ''}
                  onChange={(e) => setFormData({ ...formData, fee_amount: parseInt(e.target.value) || 0 })}
                />
              </div>
            )}
          </div>

          {/* Skills */}
          <div className="space-y-3">
            <Label>Required Skills *</Label>
            {selectedSkills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedSkills.map((skill) => (
                  <Badge key={skill} variant="secondary" className="pl-3 pr-1.5 py-1">
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="ml-1.5 hover:bg-muted rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
            <Select onValueChange={addSkill}>
              <SelectTrigger>
                <SelectValue placeholder="Add required skills" />
              </SelectTrigger>
              <SelectContent>
                {SKILL_OPTIONS.filter(s => !selectedSkills.includes(s)).map((skill) => (
                  <SelectItem key={skill} value={skill}>{skill}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Team Size */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="min-size">Min Team Size *</Label>
              <Input
                id="min-size"
                type="number"
                min={1}
                max={10}
                value={formData.team_size_min}
                onChange={(e) => setFormData({ ...formData, team_size_min: parseInt(e.target.value) || 1 })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="max-size">Max Team Size *</Label>
              <Input
                id="max-size"
                type="number"
                min={1}
                max={20}
                value={formData.team_size_max}
                onChange={(e) => setFormData({ ...formData, team_size_max: parseInt(e.target.value) || 5 })}
              />
            </div>
          </div>

          {/* Dates */}
          <div className="space-y-4">
            <Label className="text-base font-medium">Schedule</Label>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="start-date" className="text-sm">Start Date *</Label>
                <Input
                  id="start-date"
                  type="datetime-local"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end-date" className="text-sm">End Date *</Label>
                <Input
                  id="end-date"
                  type="datetime-local"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-deadline" className="text-sm">Registration Deadline *</Label>
                <Input
                  id="reg-deadline"
                  type="datetime-local"
                  value={formData.registration_deadline}
                  onChange={(e) => setFormData({ ...formData, registration_deadline: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? 'Creating...' : 'Create Event'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
