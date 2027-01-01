import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { SkillChip } from '@/components/SkillChip';
import { ArrowRight, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useMockAuth } from '@/contexts/MockAuthContext';

const skillCategories = {
  'Programming Languages': ['JavaScript', 'Python', 'TypeScript', 'Java', 'C++', 'Go', 'Rust', 'Ruby', 'Swift', 'Kotlin'],
  'Frontend': ['React', 'Vue.js', 'Angular', 'Next.js', 'Tailwind CSS', 'SASS', 'HTML5', 'CSS3', 'Svelte'],
  'Backend': ['Node.js', 'Django', 'Flask', 'Express.js', 'FastAPI', 'Spring Boot', 'Ruby on Rails', 'GraphQL'],
  'Data & AI': ['Machine Learning', 'Deep Learning', 'Data Analysis', 'TensorFlow', 'PyTorch', 'Pandas', 'NLP', 'Computer Vision'],
  'Cloud & DevOps': ['AWS', 'Google Cloud', 'Azure', 'Docker', 'Kubernetes', 'CI/CD', 'Terraform', 'Linux'],
  'Design': ['UI/UX Design', 'Figma', 'Adobe XD', 'Prototyping', 'User Research', 'Design Systems'],
  'Other': ['Git', 'Agile/Scrum', 'Technical Writing', 'API Design', 'Testing', 'Blockchain', 'Mobile Development'],
};

export default function Skills() {
  const navigate = useNavigate();
  const { user, updateProfile } = useMockAuth();
  const selectedSkills = user.skills || [];
  const [search, setSearch] = useState('');

  const toggleSkill = (skill: string) => {
    updateProfile({
      skills: selectedSkills.includes(skill)
        ? selectedSkills.filter(s => s !== skill)
        : [...selectedSkills, skill]
    });
  };

  const filteredCategories = Object.entries(skillCategories).reduce((acc, [category, skills]) => {
    const filtered = skills.filter(skill => 
      skill.toLowerCase().includes(search.toLowerCase())
    );
    if (filtered.length > 0) {
      acc[category] = filtered;
    }
    return acc;
  }, {} as Record<string, string[]>);

  return (
    <AppLayout title="Skills" subtitle="Select your technical skills">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header Card */}
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-text-primary mb-1">
                Select your skills
              </h2>
              <p className="text-sm text-text-secondary">
                Choose the skills you have experience with. You can practise them in micro-tasks.
              </p>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-brand-soft">
              <span className="text-2xl font-bold text-primary">{selectedSkills.length}</span>
              <span className="text-sm text-text-secondary">selected</span>
            </div>
          </div>

          {/* Search */}
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input 
              placeholder="Search skills..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Selected Skills */}
        {selectedSkills.length > 0 && (
          <div className="rounded-xl border border-primary/20 bg-brand-soft p-4">
            <h3 className="text-sm font-medium text-text-primary mb-3">Your selected skills</h3>
            <div className="flex flex-wrap gap-2">
              {selectedSkills.map((skill) => (
                <SkillChip 
                  key={skill} 
                  skill={skill} 
                  selected 
                  onClick={() => toggleSkill(skill)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Skill Categories */}
        <div className="space-y-6">
          {Object.entries(filteredCategories).map(([category, skills]) => (
            <div key={category} className="rounded-xl border border-border bg-card p-6">
              <h3 className="text-sm font-semibold text-text-primary mb-4">{category}</h3>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <SkillChip 
                    key={skill} 
                    skill={skill} 
                    selected={selectedSkills.includes(skill)}
                    onClick={() => toggleSkill(skill)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Continue Button */}
        <div className="flex justify-end pt-4">
          <Button 
            size="lg" 
            onClick={() => navigate('/microtasks')}
            className="btn-hover"
          >
            Continue to Micro-tasks
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}
