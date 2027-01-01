import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "@/hooks/useTheme";
import { MockAuthProvider, useMockAuth } from "@/contexts/MockAuthContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Events from "./pages/Events";
import EventDetail from "./pages/EventDetail";
import TeamWorkspace from "./pages/TeamWorkspace";
import TeamDetail from "./pages/TeamDetail";
import MicroTasks from "./pages/MicroTasks";
import ProfileSetup from "./pages/ProfileSetup";
import Skills from "./pages/Skills";
import SkillTimeline from "./pages/SkillTimeline";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useMockAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <MockAuthProvider>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/events" element={<ProtectedRoute><Events /></ProtectedRoute>} />
              <Route path="/events/:eventId" element={<ProtectedRoute><EventDetail /></ProtectedRoute>} />
              <Route path="/team" element={<ProtectedRoute><TeamWorkspace /></ProtectedRoute>} />
              <Route path="/team/:teamId" element={<ProtectedRoute><TeamDetail /></ProtectedRoute>} />
              <Route path="/microtasks" element={<ProtectedRoute><MicroTasks /></ProtectedRoute>} />
              <Route path="/skills" element={<ProtectedRoute><Skills /></ProtectedRoute>} />
              <Route path="/timeline" element={<ProtectedRoute><SkillTimeline /></ProtectedRoute>} />
              <Route path="/profile-setup" element={<ProtectedRoute><ProfileSetup /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </MockAuthProvider>
  </QueryClientProvider>
);

export default App;
