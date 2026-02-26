import { Link, useRouterState } from '@tanstack/react-router';
import {
  LayoutDashboard,
  Users,
  MessageSquareWarning,
  Bell,
  CreditCard,
  Building2,
  Heart,
  Wrench,
} from 'lucide-react';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/members', label: 'Members', icon: Users },
  { to: '/complaints', label: 'Complaints', icon: MessageSquareWarning },
  { to: '/notices', label: 'Notices', icon: Bell },
  { to: '/payments', label: 'Payments', icon: CreditCard },
  { to: '/maintenance', label: 'Maintenance', icon: Wrench },
];

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 flex flex-col bg-sidebar border-r border-sidebar-border">
        {/* Logo / Header */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-sidebar-border">
          <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 bg-sidebar-accent flex items-center justify-center">
            <img
              src="/assets/generated/society-logo.dim_128x128.png"
              alt="Society Logo"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
            <Building2 className="w-5 h-5 text-sidebar-primary hidden" />
          </div>
          <div>
            <h1 className="font-display text-sm font-700 text-sidebar-foreground leading-tight">
              Society Manager
            </h1>
            <p className="text-xs text-sidebar-foreground/50 mt-0.5">Maintenance Portal</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="text-xs font-semibold text-sidebar-foreground/40 uppercase tracking-wider px-3 mb-3">
            Navigation
          </p>
          {navItems.map(({ to, label, icon: Icon }) => {
            const isActive = to === '/' ? currentPath === '/' : currentPath.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={`sidebar-nav-link ${isActive ? 'active' : 'text-sidebar-foreground/70'}`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-sidebar-border">
          <p className="text-xs text-sidebar-foreground/40 text-center">
            Built with{' '}
            <Heart className="inline w-3 h-3 text-red-400 fill-red-400" />{' '}
            using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'society-maintenance-app')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sidebar-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
          <p className="text-xs text-sidebar-foreground/30 text-center mt-1">
            © {new Date().getFullYear()} Society Manager
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
