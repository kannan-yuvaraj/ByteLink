import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { X, Users } from 'lucide-react';
import { useMockAuth } from '@/contexts/MockAuthContext';
import { createTeam } from '@/stores/mockDataStore';
import { toast } from 'sonner';

const SKILL_OPTIONS = [
  'React', 'TypeScript', 'Python', 'Node.js', 'Machine Learning', 
  'UI/UX Design', 'Backend', 'Frontend', 'Mobile', 'Data Science',
  'DevOps', 'Cloud', 'Blockchain', 'AI/ML', 'Database', 'Java',
  'Go', 'Rust', 'Flutter', 'Swift'
];

interface CreateTeamModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  eventId: string;
  eventName?: string;
}

export function CreateTeamModal({ open, onOpenChange, eventId, eventName }: CreateTeamModalProps) {
  const { user } = useMockAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);

  const resetForm = () => {
    setFormData({ name: '', description: '' });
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please sign in to create a team');
      return;
    }

    if (!formData.name.trim()) {
      toast.error('Please enter a team name');
      return;
    }

    setLoading(true);
    
    try {
      // TODO: Replace with Firestore createTeam call
      const newTeam = createTeam({
        name: formData.name,
        description: formData.description,
        event_id: eventId,
        creator_id: user.user_id,
        member_ids: [user.user_id],
        desired_skills: selectedSkills
      });

      toast.success('Team created successfully!');
      resetForm();
      onOpenChange(false);
      navigate(`/team/${newTeam.id}`);
    } catch (error) {
      console.error('Error creating team:', error);
      toast.error('Failed to create team');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Create a Team
          </DialogTitle>
          {eventName && (
            <DialogDescription>
              Creating team for: {eventName}
            </DialogDescription>
          )}
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-4">
          <div className="space-y-2">
            <Label htmlFor="team-name">Team Name *</Label>
            <Input
              id="team-name"
              placeholder="Enter your team name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="team-desc">Short Description</Label>
            <Textarea
              id="team-desc"
              placeholder="What's your team about? What are you looking to build?"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>

          <div className="space-y-3">
            <Label>Desired Skills</Label>
            <p className="text-xs text-muted-foreground">What skills are you looking for in teammates?</p>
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
                <SelectValue placeholder="Add desired skills" />
              </SelectTrigger>
              <SelectContent>
                {SKILL_OPTIONS.filter(s => !selectedSkills.includes(s)).map((skill) => (
                  <SelectItem key={skill} value={skill}>{skill}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? 'Creating...' : 'Create Team'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
