import { AppLayout } from '@/components/layout/AppLayout';
import { TimelineMilestone } from '@/components/TimelineMilestone';
import { Card } from '@/components/ui/card';
import { SkillChip } from '@/components/SkillChip';
import { useMockAuth } from '@/contexts/MockAuthContext';
import { getTaskAttemptsByUser, getTeamsByUser } from '@/stores/mockDataStore';
import { TrendingUp } from 'lucide-react';

export default function SkillTimeline() {
  const { user } = useMockAuth();
  const attempts = getTaskAttemptsByUser(user.user_id);
  const teams = getTeamsByUser(user.user_id);

  const milestones = [
    ...attempts.map(a => ({ id: a.id, type: 'task-attempted' as const, title: `Tried the ${a.skill} micro-task`, description: 'You recorded this yourself.', when: a.timestamp })),
    ...teams.map(t => ({ id: t.id, type: 'skill-used' as const, title: `${t.creator_id === user.user_id ? 'Started' : 'Joined'} ${t.name}`, description: t.description || 'A team project.', when: t.created_at }))
  ].sort((a, b) => b.when.localeCompare(a.when));

  return (
    <AppLayout title="Skill Growth Timeline" subtitle="Track your learning journey">
      <div className="max-w-4xl mx-auto">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Timeline */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-xl bg-brand-soft flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-text-primary">Your Growth Journey</h2>
                  <p className="text-sm text-muted-foreground">Everything you've tried and joined, newest first</p>
                </div>
              </div>

              <div className="pl-2">
                {milestones.map((milestone, idx) => (
                  <TimelineMilestone 
                    key={milestone.id} 
                    type={milestone.type}
                    title={milestone.title}
                    description={milestone.description}
                    date={new Date(milestone.when).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    isLast={idx === milestones.length - 1}
                  />
                ))}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Growth Summary */}
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-text-primary mb-4">Growth Summary</h3>
              <div className="space-y-4">
                <div className="text-center py-4 rounded-lg bg-brand-soft">
                  <span className="text-3xl font-bold text-primary">{milestones.length}</span>
                  <p className="text-sm text-muted-foreground mt-1">Total Milestones</p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="p-2 rounded-lg bg-success-soft">
                    <span className="text-lg font-bold text-success">{attempts.length}</span>
                    <p className="text-[10px] text-muted-foreground">Tasks</p>
                  </div>
                  <div className="p-2 rounded-lg bg-brand-soft">
                    <span className="text-lg font-bold text-primary">{teams.length}</span>
                    <p className="text-[10px] text-muted-foreground">Teams</p>
                  </div>
                </div>
              </div>
            </Card>

            {attempts.length > 0 && (
              <Card className="p-5">
                <h3 className="text-sm font-semibold text-text-primary mb-4">Skills you've tried</h3>
                <div className="flex flex-wrap gap-2">
                  {attempts.map((a) => <SkillChip key={a.id} skill={a.skill} size="sm" />)}
                </div>
              </Card>
            )}

            {/* Info Card */}
            <Card className="p-5 border-primary/20 bg-brand-soft">
              <h3 className="text-sm font-semibold text-text-primary mb-2">About This Timeline</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                This timeline grows when you try a micro-task or join a team. No scores or rankings, just a record of your journey.
              </p>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
