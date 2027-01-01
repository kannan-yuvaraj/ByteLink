import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, ArrowRight, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useMockAuth } from '@/contexts/MockAuthContext';
import { toast } from 'sonner';

const years = ['Freshman', 'Sophomore', 'Junior', 'Senior', 'Graduate'];
const branches = ['Computer Science', 'Data Science', 'Software Engineering', 'Cybersecurity', 'AI/ML', 'Other'];

export default function ProfileSetup() {
  const navigate = useNavigate();
  const { updateProfile, user } = useMockAuth();
  const [step, setStep] = useState(1);
  
  const [formData, setFormData] = useState({
    display_name: user.display_name || '',
    university: user.university || '',
    graduation_year: user.graduation_year || '',
    major: user.major || ''
  });

  const handleContinue = () => {
    if (step < 2) {
      setStep(step + 1);
      return;
    }
    updateProfile({ ...formData, display_name: formData.display_name.trim() || user.display_name });
    toast.success('Profile saved!');
    navigate('/skills');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center gap-2.5 mb-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
            <Zap className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-semibold text-text-primary">ByteLink</span>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center gap-2 mb-8">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                s <= step ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}>
                {s}
              </div>
              {s < 2 && (
                <div className={`h-0.5 w-16 transition-colors ${s < step ? 'bg-primary' : 'bg-muted'}`} />
              )}
            </div>
          ))}
          <span className="ml-4 text-sm text-muted-foreground">
            Step {step} of 2
          </span>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 sm:p-8">
          {step === 1 ? (
            <>
              <h1 className="text-2xl font-bold text-text-primary mb-2">Let's set up your profile</h1>
              <p className="text-text-secondary mb-8">Tell us about yourself so we can help you find the perfect team.</p>

              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="displayName">Display Name</Label>
                  <Input 
                    id="displayName" 
                    placeholder="Your name" 
                    className="h-11"
                    value={formData.display_name}
                    onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="university">University</Label>
                  <Input 
                    id="university" 
                    placeholder="Your university" 
                    className="h-11"
                    value={formData.university}
                    onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Year</Label>
                    <Select
                      value={formData.graduation_year}
                      onValueChange={(value) => setFormData({ ...formData, graduation_year: value })}
                    >
                      <SelectTrigger className="h-11">
                        <SelectValue placeholder="Select year" />
                      </SelectTrigger>
                      <SelectContent>
                        {years.map((year) => (
                          <SelectItem key={year} value={year}>{year}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Major</Label>
                    <Select
                      value={formData.major}
                      onValueChange={(value) => setFormData({ ...formData, major: value })}
                    >
                      <SelectTrigger className="h-11">
                        <SelectValue placeholder="Select major" />
                      </SelectTrigger>
                      <SelectContent>
                        {branches.map((branch) => (
                          <SelectItem key={branch} value={branch}>{branch}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-text-primary mb-2">Review your info</h1>
              <p className="text-text-secondary mb-8">Make sure everything looks good before continuing.</p>

              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">Name</p>
                  <p className="font-medium text-text-primary">{formData.display_name || 'Not set'}</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">University</p>
                  <p className="font-medium text-text-primary">{formData.university || 'Not set'}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-muted/50">
                    <p className="text-sm text-muted-foreground">Year</p>
                    <p className="font-medium text-text-primary">{formData.graduation_year || 'Not set'}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50">
                    <p className="text-sm text-muted-foreground">Major</p>
                    <p className="font-medium text-text-primary">{formData.major || 'Not set'}</p>
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
            {step > 1 ? (
              <Button variant="ghost" onClick={() => setStep(step - 1)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            ) : (
              <div />
            )}
            <Button onClick={handleContinue} className="btn-hover">
              {step === 2 ? 'Save & Continue' : 'Next'}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
