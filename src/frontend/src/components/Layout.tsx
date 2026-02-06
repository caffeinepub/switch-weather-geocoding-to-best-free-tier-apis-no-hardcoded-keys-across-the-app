import { Link, useRouterState, Outlet } from '@tanstack/react-router';
import { Cloud, AlertTriangle, BarChart3, Map, TrendingUp, GitCompare, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WeatherProviderSelector } from './WeatherProviderSelector';
import { SiGithub } from 'react-icons/si';

export default function Layout() {
  const router = useRouterState();
  const currentPath = router.location.pathname;

  const navItems = [
    { path: '/', label: 'Dashboard', icon: BarChart3 },
    { path: '/alerts', label: 'Live Alerts', icon: AlertTriangle },
    { path: '/weather', label: 'Weather', icon: Cloud },
    { path: '/historical', label: 'Historical', icon: TrendingUp },
    { path: '/map', label: 'Interactive Map', icon: Map },
    { path: '/monitoring', label: 'Live Monitoring', icon: MapPin },
    { path: '/visualization', label: 'Visualization', icon: BarChart3 },
    { path: '/comparison', label: 'Comparison', icon: GitCompare },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 rounded-xl blur-xl group-hover:blur-2xl transition-all" />
              <div className="relative p-2 rounded-xl bg-gradient-to-br from-primary to-accent">
                <Cloud className="h-6 w-6 text-primary-foreground animate-pulse" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                FloodWatch
              </h1>
              <p className="text-xs text-muted-foreground">Real-time Monitoring</p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <WeatherProviderSelector />
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="border-b bg-muted/30">
        <div className="container">
          <div className="flex gap-1 overflow-x-auto py-2 scrollbar-hide">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPath === item.path;
              return (
                <Link key={item.path} to={item.path}>
                  <Button
                    variant={isActive ? 'default' : 'ghost'}
                    size="sm"
                    className={`gap-2 whitespace-nowrap ${isActive ? 'shadow-sm' : ''}`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t bg-muted/30 py-6 mt-auto">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Cloud className="h-4 w-4" />
              <span>Developed by Binary Biryani, Arya College of Engineering and IT</span>
            </div>
            <div className="flex items-center gap-4">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <SiGithub className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
