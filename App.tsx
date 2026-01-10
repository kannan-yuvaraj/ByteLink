import React, { useState, createContext } from 'react';
import { HashRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';

import { Layout } from './components/Layout';
import { TeamWorkspace } from './components/TeamWorkspace';
import { SkillTimeline } from './components/SkillTimeline';
import { SkillConstellation } from './components/SkillConstellation';
import { SkillsPage } from './components/SkillsPage';
import { EventsPage } from './components/EventsPage';
import { EventDetail } from './components/EventDetail';
import { AICard } from './components/AICard';
import { WelcomeCard } from './components/WelcomeCard';
import { SettingsPage } from './components/SettingsPage';
import { EditProfilePage } from './components/EditProfilePage';
import { MicroTaskVerificationPage } from './components/MicroTaskVerificationPage';
import { MicroTasksPage } from './components/MicroTasksPage';
import { LoginPage } from './components/LoginPage';
import { SignUpPage } from './components/SignUpPage';

import { generateGrowthNarrative } from './services/geminiService';
import { GrowthNarrative, HackathonEvent, Team } from './types';
import { appStore } from './services/store';
import { MOCK_HACKATHONS, MOCK_TEAMS } from './services/mockData';
import { Calendar, Users } from 'lucide-react';

/* 🔥 Firebase auth listener */
import { onAuthStateChanged, logout as firebaseLogout } from './services/auth';

/* ---------------- CONTEXTS (UNCHANGED) ---------------- */

export const ThemeContext = createContext({
  theme: 'dark',
  toggleTheme: () => {},
});

export const AuthContext = createContext({
  isAuthenticated: false,
  login: () => {},
  logout: () => {},
});

/* ---------------- HELPER COMPONENTS (UNCHANGED) ---------------- */

const PageWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
    {children}
  </div>
);

const EventCard: React.FC<{ event: HackathonEvent }> = ({ event }) => {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate(`/events/${event.id}`)}
      className="bg-surfaceHighlight dark:bg-dark-surfaceHighlight p-4 rounded-lg cursor-pointer hover:ring-2 hover:ring-primary transition-all"
    >
      <h3 className="font-semibold text-textMain dark:text-dark-textMain">
        {event.title}
      </h3>
      <div className="flex items-center justify-between text-xs text-textMuted dark:text-dark-textMuted mt-2">
        <span className="flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          {new Date(event.startDate).toLocaleDateString()}
        </span>
        <span className="flex items-center gap-1">
          <Users className="w-3 h-3" />
          {event.participants.length} participants
        </span>
      </div>
    </div>
  );
};

const TeamCard: React.FC<{ team: Team }> = ({ team }) => {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate('/team-space')}
      className="bg-surfaceHighlight dark:bg-dark-surfaceHighlight p-4 rounded-lg cursor-pointer hover:ring-2 hover:ring-primary transition-all flex flex-col"
    >
      <h3 className="font-semibold text-textMain dark:text-dark-textMain">
        {team.name}
      </h3>
      <p className="text-sm text-textMuted dark:text-dark-textMuted mt-1 flex-1">
        {team.description}
      </p>
      <div className="flex items-center justify-between mt-4">
        <div className="flex -space-x-2">
          {team.members.map((m) => (
            <img
              key={m.uid}
              src={m.avatarUrl}
              alt={m.name}
              className="w-7 h-7 rounded-full border-2 border-surface dark:border-dark-surface"
            />
          ))}
        </div>
        <div className="flex gap-2">
          {team.requiredSkillDomains.slice(0, 2).map((skill) => (
            <span
              key={skill}
              className="text-xs bg-background dark:bg-dark-background px-2 py-1 rounded-full"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ---------------- APP ROUTES (MUST BE ABOVE App) ---------------- */

function AppRoutes() {
  const [growthNarrative, setGrowthNarrative] =
    React.useState<GrowthNarrative | null>(null);
  const [loadingNarrative, setLoadingNarrative] = React.useState(false);
  const [userVersion, setUserVersion] = React.useState(0);

  const currentUser = appStore.user;
  const activeProject = appStore.activeProject;
  const upcomingEvents = MOCK_HACKATHONS;
  const userTeams = MOCK_TEAMS;

  React.useEffect(() => {
    const fetchNarrative = async () => {
      setLoadingNarrative(true);
      const result = await generateGrowthNarrative(
        appStore.getUserTimeline()
      );
      setGrowthNarrative(result);
      setLoadingNarrative(false);
    };
    fetchNarrative();
  }, []);

  const handleSkillToggle = (skill: string) => {
    appStore.toggleUserSkill(skill);
    setUserVersion((v) => v + 1);
  };

  return (
    <Layout user={currentUser}>
      <Routes>
        <Route
          path="/"
          element={
            <PageWrapper>
              <div className="flex flex-col gap-6">
                <WelcomeCard user={currentUser} />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-6">
                    <section>
                      <div className="bg-surface dark:bg-dark-surface border border-black/10 dark:border-white/5 rounded-xl p-6">
                        <h2 className="text-lg font-semibold mb-4">
                          Upcoming Events
                        </h2>
                        <div className="space-y-3">
                          {upcomingEvents.map((event) => (
                            <EventCard key={event.id} event={event} />
                          ))}
                        </div>
                      </div>
                    </section>

                    <section>
                      <div className="bg-surface dark:bg-dark-surface border border-black/10 dark:border-white/5 rounded-xl p-6">
                        <h2 className="text-lg font-semibold mb-4">
                          Your Teams
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {userTeams.map((team) => (
                            <TeamCard key={team.id} team={team} />
                          ))}
                        </div>
                      </div>
                    </section>
                  </div>

                  <div className="lg:col-span-1 space-y-6">
                    <section>
                      <h2 className="text-lg font-semibold mb-4">
                        Skill Growth
                      </h2>
                      <SkillConstellation events={activeProject.events} />
                    </section>

                    <section>
                      <h2 className="text-lg font-semibold mb-4">
                        Growth Narrative
                      </h2>
                      <AICard
                        title="Your Recent Journey"
                        content={
                          growthNarrative?.text ||
                          'Analyzing your journey...'
                        }
                        isLoading={loadingNarrative}
                        metadata="Generated from timeline data"
                      />
                    </section>
                  </div>
                </div>
              </div>
            </PageWrapper>
          }
        />

        <Route
          path="/timeline"
          element={
            <PageWrapper>
              <SkillTimeline events={appStore.getUserTimeline()} />
            </PageWrapper>
          }
        />
        <Route
          path="/skills"
          element={
            <PageWrapper>
              <SkillsPage
                userSkills={currentUser.skills || []}
                onUserSkillToggle={handleSkillToggle}
              />
            </PageWrapper>
          }
        />
        <Route
          path="/verify-skill/:skillName"
          element={
            <PageWrapper>
              <MicroTaskVerificationPage />
            </PageWrapper>
          }
        />
        <Route path="/events" element={<PageWrapper><EventsPage /></PageWrapper>} />
        <Route path="/events/:eventId" element={<PageWrapper><EventDetail /></PageWrapper>} />
        <Route path="/team-space" element={<TeamWorkspace project={activeProject} />} />
        <Route path="/micro-tasks" element={<PageWrapper><MicroTasksPage /></PageWrapper>} />
        <Route path="/settings" element={<PageWrapper><SettingsPage /></PageWrapper>} />
        <Route path="/settings/profile" element={<PageWrapper><EditProfilePage /></PageWrapper>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

/* ---------------- MAIN APP (MINIMAL AUTH INTEGRATION) ---------------- */

function App() {
  const [theme, setTheme] = React.useState(
    () => localStorage.getItem('bytelink-theme') || 'dark'
  );
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('bytelink-theme', newTheme);
  };

  React.useEffect(() => {
    const unsub = onAuthStateChanged((user) => {
      setIsAuthenticated(!!user);
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  const login = () => {}; // Firebase handles login
  const logout = async () => {
    await firebaseLogout();
    setIsAuthenticated(false);
  };

  React.useEffect(() => {
    const root = document.documentElement;
    theme === 'dark'
      ? root.classList.add('dark')
      : root.classList.remove('dark');
  }, [theme]);

  if (authLoading) return null;

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      <ThemeContext.Provider value={{ theme, toggleTheme }}>
        <HashRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route
              path="/*"
              element={
                isAuthenticated ? <AppRoutes /> : <Navigate to="/login" replace />
              }
            />
          </Routes>
        </HashRouter>
      </ThemeContext.Provider>
    </AuthContext.Provider>
  );
}

export default App;
