import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Target, CheckCircle, Sparkles } from 'lucide-react';
import { useMockAuth } from '@/contexts/MockAuthContext';
import { createTaskAttempt, getTaskAttemptsByUser } from '@/stores/mockDataStore';
import { toast } from 'sonner';

// Available skills for micro-tasks
const AVAILABLE_SKILLS = [
  { name: 'React', description: 'Build a reusable component with proper TypeScript types and Tailwind styling' },
  { name: 'TypeScript', description: 'Design interfaces for a REST API response with error handling' },
  { name: 'Python', description: 'Process CSV data, handle missing values, and output clean JSON' },
  { name: 'Node.js', description: 'Implement an Express endpoint with input validation' },
  { name: 'Machine Learning', description: 'Build a simple classification model with scikit-learn' },
  { name: 'UI/UX Design', description: 'Create a wireframe for a mobile app onboarding flow' },
  { name: 'SQL', description: 'Optimize queries for better performance on large datasets' },
  { name: 'Docker', description: 'Containerize a Node.js application with proper configuration' },
];

export default function MicroTasks() {
  const { user } = useMockAuth();
  const [taskAttempts, setTaskAttempts] = useState(() => getTaskAttemptsByUser(user.user_id));

  const handleAttemptTask = (skill: string) => {
    createTaskAttempt({ user_id: user.user_id, skill, status: 'attempted' });
    setTaskAttempts(getTaskAttemptsByUser(user.user_id));
    toast.success(`Recorded: ${skill}`);
  };

  const isSkillAttempted = (skill: string) => {
    return taskAttempts.some(a => a.skill === skill);
  };

  const attemptedCount = taskAttempts.length;
  const totalSkills = AVAILABLE_SKILLS.length;
  const progressPercent = Math.round((attemptedCount / totalSkills) * 100);

  const notAttemptedSkills = AVAILABLE_SKILLS.filter(s => !isSkillAttempted(s.name));
  const attemptedSkills = AVAILABLE_SKILLS.filter(s => isSkillAttempted(s.name));

  return (
    <AppLayout title="Micro-tasks" subtitle="Attempt tasks to demonstrate your skills">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Progress Overview */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Overall Progress</span>
              <span className="text-lg font-bold text-primary">{progressPercent}%</span>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </Card>
          <Card className="p-5">
            <div className="text-center">
              <span className="text-3xl font-bold text-success">{attemptedCount}</span>
              <p className="text-sm text-muted-foreground mt-1">Skills Attempted</p>
            </div>
          </Card>
          <Card className="p-5">
            <div className="text-center">
              <span className="text-3xl font-bold text-warning">{notAttemptedSkills.length}</span>
              <p className="text-sm text-muted-foreground mt-1">Available to Try</p>
            </div>
          </Card>
        </div>

        {/* Info Banner */}
        <Card className="p-4 bg-primary/5 border-primary/20">
          <div className="flex items-start gap-3">
            <Sparkles className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <p className="text-sm font-medium text-text-primary">No scoring, no pressure</p>
              <p className="text-sm text-muted-foreground">
                Micro-tasks are self-reported skill demonstrations. Have a go in your own time, then click "I tried it" to record it.
                This helps teammates understand your experience areas.
              </p>
            </div>
          </div>
        </Card>

        {/* Tasks */}
                  <Tabs defaultValue="available" className="w-full">
            <TabsList className="bg-muted/50 mb-6">
              <TabsTrigger value="available">Available ({notAttemptedSkills.length})</TabsTrigger>
              <TabsTrigger value="attempted">Attempted ({attemptedSkills.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="available" className="mt-0">
              {notAttemptedSkills.length === 0 ? (
                <Card className="p-12 text-center">
                  <div className="h-16 w-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="h-8 w-8 text-success" />
                  </div>
                  <h3 className="text-lg font-semibold text-text-primary mb-2">All skills attempted!</h3>
                  <p className="text-muted-foreground">You've tried all available micro-tasks. Great job!</p>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {notAttemptedSkills.map((skill) => (
                    <Card key={skill.name} className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <Badge variant="secondary" className="mb-2">{skill.name}</Badge>
                          <p className="text-sm text-text-secondary">{skill.description}</p>
                        </div>
                        <Button 
                          size="sm" 
                          onClick={() => handleAttemptTask(skill.name)}
                        >
                          I tried it
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="attempted" className="mt-0">
              {attemptedSkills.length === 0 ? (
                <Card className="p-12 text-center">
                  <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <Target className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold text-text-primary mb-2">No attempts yet</h3>
                  <p className="text-muted-foreground">Start attempting tasks to build your skill profile!</p>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {attemptedSkills.map((skill) => (
                    <Card key={skill.name} className="p-5 border-success/30 bg-success/5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="secondary">{skill.name}</Badge>
                            <Badge variant="outline" className="text-success border-success text-xs">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Attempted
                            </Badge>
                          </div>
                          <p className="text-sm text-text-secondary">{skill.description}</p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
      </div>
    </AppLayout>
  );
}
