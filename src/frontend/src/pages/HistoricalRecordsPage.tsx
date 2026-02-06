import { useState } from 'react';
import { TrendingUp, Search, Droplets, Thermometer, Wind, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useHistoricalWeatherData } from '@/hooks/useQueries';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function HistoricalRecordsPage() {
  const [location, setLocation] = useState('Jaipur');
  const [searchLocation, setSearchLocation] = useState('Jaipur');
  const { data: historicalData, isLoading } = useHistoricalWeatherData(searchLocation);

  const handleSearch = () => {
    if (location.trim()) {
      setSearchLocation(location);
    }
  };

  const chartData = historicalData?.dailyData || [];

  // Calculate summary statistics
  const totalRainfall = chartData.reduce((sum, d) => sum + (d.rainfall || 0), 0);
  const avgTemp = chartData.length > 0 ? chartData.reduce((sum, d) => sum + d.temp, 0) / chartData.length : 0;
  const maxRainfall = chartData.length > 0 ? Math.max(...chartData.map((d) => d.rainfall || 0)) : 0;

  return (
    <div className="container py-8 space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-chart-1/10">
            <TrendingUp className="h-8 w-8 text-chart-1" />
          </div>
          <div>
            <h1 className="text-4xl font-bold">Historical Records</h1>
            <p className="text-muted-foreground">Past weather data and trends</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Location
          </CardTitle>
          <CardDescription>Enter a city name to view historical weather data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Enter location..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button onClick={handleSearch} disabled={isLoading}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      {!isLoading && chartData.length > 0 && (
        <div className="grid sm:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Droplets className="h-4 w-4" />
                Total Rainfall
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{totalRainfall.toFixed(1)} mm</div>
              <p className="text-xs text-muted-foreground mt-1">Last 5 days</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-chart-1/10 to-chart-1/5">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Thermometer className="h-4 w-4" />
                Avg Temperature
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-chart-1">{avgTemp.toFixed(1)}°C</div>
              <p className="text-xs text-muted-foreground mt-1">Last 5 days</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-destructive/10 to-destructive/5">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Wind className="h-4 w-4" />
                Max Rainfall
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-destructive">{maxRainfall.toFixed(1)} mm</div>
              <p className="text-xs text-muted-foreground mt-1">Single day peak</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Charts */}
      {isLoading ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Loader2 className="h-12 w-12 animate-spin text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Loading historical data...</p>
          </CardContent>
        </Card>
      ) : chartData.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">No historical data available for this location.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Rainfall Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Droplets className="h-5 w-5 text-primary" />
                Rainfall History
              </CardTitle>
              <CardDescription>Daily precipitation over the last 5 days</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(var(--border))" />
                  <XAxis dataKey="date" stroke="oklch(var(--foreground))" />
                  <YAxis stroke="oklch(var(--foreground))" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'oklch(var(--card))',
                      border: '1px solid oklch(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="rainfall" fill="oklch(var(--primary))" name="Rainfall (mm)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Temperature Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Thermometer className="h-5 w-5 text-chart-1" />
                Temperature Trends
              </CardTitle>
              <CardDescription>Daily temperature variations</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(var(--border))" />
                  <XAxis dataKey="date" stroke="oklch(var(--foreground))" />
                  <YAxis stroke="oklch(var(--foreground))" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'oklch(var(--card))',
                      border: '1px solid oklch(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="temp" stroke="oklch(var(--chart-1))" strokeWidth={2} name="Temperature (°C)" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Humidity Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wind className="h-5 w-5 text-chart-2" />
                Humidity Levels
              </CardTitle>
              <CardDescription>Daily humidity measurements</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(var(--border))" />
                  <XAxis dataKey="date" stroke="oklch(var(--foreground))" />
                  <YAxis stroke="oklch(var(--foreground))" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'oklch(var(--card))',
                      border: '1px solid oklch(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="humidity" stroke="oklch(var(--chart-2))" strokeWidth={2} name="Humidity (%)" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
