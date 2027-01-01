import { ReactNode } from 'react';
import { resetDemo } from '@/stores/mockDataStore';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface AppLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

export function AppLayout({ children, title, subtitle }: AppLayoutProps) {
  const startOver = () => {
    if (!window.confirm('Clear everything you added and start the demo again?')) return;
    resetDemo();
    window.location.assign('/login');
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:pl-[260px]">
        <p role="note" className="bg-brand-soft px-4 py-2 text-center text-xs text-text-secondary sm:px-6">
          Demo with made-up people and events. What you add stays in this browser.{' '}
          <button type="button" onClick={startOver} className="font-medium text-primary underline">Start over</button>
        </p>
        <TopBar title={title} subtitle={subtitle} />
        <main className="p-4 animate-fade-in sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
