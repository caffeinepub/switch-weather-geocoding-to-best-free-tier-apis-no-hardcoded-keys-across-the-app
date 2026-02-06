import { useNavigate } from '@tanstack/react-router';
import { AlertTriangle, Cloud, MapPin, TrendingUp, BarChart3, Search, GitCompare, Download } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useActiveAlerts, useMostSearchedCities } from '@/hooks/useQueries';

export default function HomePage() {
  const navigate = useNavigate();
  const { data: alerts = [], isLoading: alertsLoading } = useActiveAlerts();
  const { data: searchedCities = [] } = useMostSearchedCities();

  const features = [
    {
      title: 'Live Alerts',
      description: 'Real-time flood warnings and heavy rainfall alerts',
      icon: AlertTriangle,
      color: 'text-destructive',
      bgColor: 'bg-destructive/10',
      path: '/alerts',
      image: '/assets/generated/animated-flood-waves.dim_128x128.gif',
    },
    {
      title: 'Weather Forecast',
      description: 'Current and predicted weather conditions',
      icon: Cloud,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      path: '/weather',
      image: '/assets/generated/animated-rain-clouds.dim_128x128.gif',
    },
    {
      title: 'Historical Records',
      description: 'Past rainfall and flood incident data with real APIs',
      icon: TrendingUp,
      color: 'text-chart-1',
      bgColor: 'bg-chart-1/10',
      path: '/historical',
      image: '/assets/generated/animated-weather-transition.dim_128x128.gif',
    },
    {
      title: 'Live Monitoring',
      description: 'Real-time weather conditions with interactive map',
      icon: MapPin,
      color: 'text-chart-2',
      bgColor: 'bg-chart-2/10',
      path: '/map',
      image: '/assets/generated/animated-satellite.dim_128x128.gif',
    },
    {
      title: 'Visualizations',
      description: 'Animated charts and climate impact projections',
      icon: BarChart3,
      color: 'text-chart-1',
      bgColor: 'bg-chart-1/10',
      path: '/visualization',
      image: '/assets/generated/animated-chart-bars.dim_128x128.gif',
    },
    {
      title: 'City Search',
      description: 'Search any city for comprehensive data',
      icon: Search,
      color: 'text-accent-foreground',
      bgColor: 'bg-accent',
      path: '/weather',
      image: '/assets/generated/animated-map-pin.dim_128x128.gif',
    },
    {
      title: 'City Comparison',
      description: 'Compare rainfall and flood trends across cities',
      icon: GitCompare,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      path: '/comparison',
      image: '/assets/generated/animated-comparison.dim_128x128.gif',
    },
    {
      title: 'Download Reports',
      description: 'Generate comprehensive weather and flood reports',
      icon: Download,
      color: 'text-accent-foreground',
      bgColor: 'bg-accent',
      path: '/weather',
      image: '/assets/generated/animated-download.dim_128x128.gif',
    },
  ];

  const activeAlertCount = alerts.filter((a) => a.isActive).length;

  return (
    <div className="container py-8 space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/20 via-accent/10 to-secondary/20 p-8 md:p-12">
        <div className="absolute inset-0 bg-grid-white/5 [mask-image:radial-gradient(white,transparent_85%)]" />
        <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 border border-primary/30">
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <span className="text-sm font-medium">Live Monitoring Active</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold leading-tight">
              Real-Time Flood
              <br />
              <span className="bg-gradient-to-r from-primary via-chart-1 to-chart-2 bg-clip-text text-transparent">
                Monitoring System
              </span>
            </h2>
            <p className="text-lg text-muted-foreground">
              Track weather patterns with free APIs (Open-Meteo), receive instant alerts, and access accurate historical data for informed decision-making.
              Special focus on India and Rajasthan regions.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button size="lg" onClick={() => navigate({ to: '/alerts' })} className="gap-2">
                <AlertTriangle className="h-5 w-5" />
                View Active Alerts
                {activeAlertCount > 0 && (
                  <Badge variant="destructive" className="ml-2">
                    {activeAlertCount}
                  </Badge>
                )}
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate({ to: '/map' })} className="gap-2">
                <MapPin className="h-5 w-5" />
                Live Monitoring Map
              </Button>
            </div>
          </div>
          <div className="relative">
            <img
              src="/assets/generated/dashboard-hero.dim_1200x800.png"
              alt="Flood monitoring dashboard"
              className="rounded-xl shadow-2xl border border-border/50"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent rounded-xl" />
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <h3 className="text-3xl font-bold">Comprehensive Monitoring Features</h3>
          <p className="text-muted-foreground">
            Access real-time data, historical trends, and predictive analytics with free APIs
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card
                key={index}
                className="group cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105 hover:border-primary/50 overflow-hidden"
                onClick={() => navigate({ to: feature.path })}
              >
                <CardHeader className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className={`p-3 rounded-xl ${feature.bgColor} transition-transform group-hover:scale-110`}>
                      <Icon className={`h-6 w-6 ${feature.color}`} />
                    </div>
                    <img 
                      src={feature.image} 
                      alt={`${feature.title} animation`}
                      className="h-16 w-16 object-contain opacity-80 group-hover:opacity-100 transition-opacity" 
                      loading="lazy"
                      onError={(e) => {
                        console.error(`Failed to load image: ${feature.image}`);
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                  <div>
                    <CardTitle className="group-hover:text-primary transition-colors text-base">{feature.title}</CardTitle>
                    <CardDescription className="mt-2 text-sm">{feature.description}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <Button variant="ghost" size="sm" className="w-full group-hover:bg-primary/10">
                    Explore →
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Quick Stats */}
      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-destructive/10 to-destructive/5 border-destructive/20">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">{alertsLoading ? '...' : activeAlertCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Flood warnings active</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Monitored Cities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{searchedCities.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Cities tracked</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-chart-1/10 to-chart-1/5 border-chart-1/20">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Data Sources</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-chart-1">Real-time</div>
            <p className="text-xs text-muted-foreground mt-1">Open-Meteo API</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-chart-2/10 to-chart-2/5 border-chart-2/20">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Coverage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-chart-2">Global</div>
            <p className="text-xs text-muted-foreground mt-1">Focus: India & Rajasthan</p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
