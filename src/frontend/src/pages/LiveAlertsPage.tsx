import { useState } from 'react';
import { AlertTriangle, MapPin, Clock, Info } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { useActiveAlerts } from '@/hooks/useQueries';
import { formatDistanceToNow } from 'date-fns';

export default function LiveAlertsPage() {
  const { data: alerts = [], isLoading } = useActiveAlerts();
  const [filter, setFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');

  const getSeverityColor = (severity: string) => {
    const s = severity.toLowerCase();
    if (s.includes('high') || s.includes('severe') || s.includes('extreme')) return 'destructive';
    if (s.includes('medium') || s.includes('moderate')) return 'default';
    return 'secondary';
  };

  const getSeverityIcon = (severity: string) => {
    const s = severity.toLowerCase();
    if (s.includes('high') || s.includes('severe') || s.includes('extreme')) return '🔴';
    if (s.includes('medium') || s.includes('moderate')) return '🟡';
    return '🟢';
  };

  const filteredAlerts = alerts.filter((alert) => {
    if (filter === 'all') return alert.isActive;
    const severity = alert.severity.toLowerCase();
    if (filter === 'high') return severity.includes('high') || severity.includes('severe') || severity.includes('extreme');
    if (filter === 'medium') return severity.includes('medium') || severity.includes('moderate');
    if (filter === 'low') return severity.includes('low') || severity.includes('minor');
    return true;
  });

  const activeCount = alerts.filter((a) => a.isActive).length;

  return (
    <div className="container py-8 space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-destructive/10">
            <AlertTriangle className="h-8 w-8 text-destructive" />
          </div>
          <div>
            <h1 className="text-4xl font-bold">Live Alerts</h1>
            <p className="text-muted-foreground">Real-time flood and weather warnings</p>
          </div>
        </div>

        {activeCount > 0 && (
          <Alert variant="destructive" className="animate-pulse">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Active Warnings</AlertTitle>
            <AlertDescription>
              There are currently {activeCount} active flood alert{activeCount !== 1 ? 's' : ''} in monitored regions.
            </AlertDescription>
          </Alert>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'high', 'medium', 'low'] as const).map((f) => (
          <Badge
            key={f}
            variant={filter === f ? 'default' : 'outline'}
            className="cursor-pointer capitalize"
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? 'All Alerts' : `${f} Severity`}
          </Badge>
        ))}
      </div>

      {/* Alerts Grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredAlerts.length === 0 ? (
        <Card className="p-12">
          <div className="text-center space-y-4">
            <div className="inline-flex p-4 rounded-full bg-muted">
              <Info className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-xl font-semibold">No Active Alerts</h3>
              <p className="text-muted-foreground mt-2">
                {filter === 'all'
                  ? 'There are currently no active flood alerts in monitored regions.'
                  : `No ${filter} severity alerts at this time.`}
              </p>
            </div>
          </div>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {filteredAlerts.map((alert, index) => (
            <Card
              key={index}
              className="group hover:shadow-lg transition-all duration-300 hover:scale-[1.02] border-l-4"
              style={{
                borderLeftColor:
                  getSeverityColor(alert.severity) === 'destructive'
                    ? 'oklch(var(--destructive))'
                    : getSeverityColor(alert.severity) === 'default'
                      ? 'oklch(var(--chart-1))'
                      : 'oklch(var(--primary))',
              }}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{getSeverityIcon(alert.severity)}</span>
                    <Badge variant={getSeverityColor(alert.severity)}>{alert.severity}</Badge>
                  </div>
                  {alert.isActive && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <div className="h-2 w-2 rounded-full bg-destructive animate-pulse" />
                      Active
                    </div>
                  )}
                </div>
                <CardTitle className="flex items-center gap-2 mt-4">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  {alert.location}
                </CardTitle>
                <CardDescription className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  {formatDistanceToNow(Number(alert.timestamp) / 1000000, { addSuffix: true })}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed">{alert.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
