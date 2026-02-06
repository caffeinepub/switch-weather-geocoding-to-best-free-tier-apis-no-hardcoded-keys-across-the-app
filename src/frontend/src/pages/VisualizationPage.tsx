import { useState } from 'react';
import { BarChart3, TrendingUp, Activity, Droplets, Loader2, CloudRain } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useHistoricalWeatherData } from '@/hooks/useQueries';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export default function VisualizationPage() {
  const [location, setLocation] = useState('Jaipur');
  const [searchLocation, setSearchLocation] = useState('Jaipur');
  const { data: historicalData, isLoading } = useHistoricalWeatherData(searchLocation);

  const handleSearch = () => {
    if (location.trim()) {
      setSearchLocation(location);
    }
  };

  const chartData = historicalData?.dailyData || [];

  // Calculate severity distribution based on rainfall
  const severityData = [
    { name: 'Heavy Rain', value: chartData.filter((d) => (d.rainfall || 0) > 10).length, color: 'oklch(var(--destructive))' },
    { name: 'Moderate Rain', value: chartData.filter((d) => (d.rainfall || 0) >= 2 && (d.rainfall || 0) <= 10).length, color: 'oklch(var(--chart-1))' },
    { name: 'Light/No Rain', value: chartData.filter((d) => (d.rainfall || 0) < 2).length, color: 'oklch(var(--primary))' },
  ];

  // Climate projection data (simulated future trends)
  const projectionData = [
    { year: 2024, rainfall: 650, floodRisk: 15 },
    { year: 2025, rainfall: 680, floodRisk: 18 },
    { year: 2026, rainfall: 710, floodRisk: 22 },
    { year: 2027, rainfall: 745, floodRisk: 26 },
    { year: 2028, rainfall: 780, floodRisk: 30 },
    { year: 2029, rainfall: 820, floodRisk: 35 },
    { year: 2030, rainfall: 865, floodRisk: 40 },
  ];

  return (
    <div className="container py-8 space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-chart-1/10">
            <BarChart3 className="h-8 w-8 text-chart-1" />
          </div>
          <div>
            <h1 className="text-4xl font-bold">Data Visualizations</h1>
            <p className="text-muted-foreground">Animated charts with real data and climate projections</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle>Select Location</CardTitle>
          <CardDescription>View visualizations for any city</CardDescription>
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

      {/* Tabs for different visualizations */}
      <Tabs defaultValue="trends" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="comparison">Comparison</TabsTrigger>
          <TabsTrigger value="distribution">Distribution</TabsTrigger>
          <TabsTrigger value="combined">Combined</TabsTrigger>
          <TabsTrigger value="climate">Climate Impact</TabsTrigger>
        </TabsList>

        {/* Trends Tab */}
        <TabsContent value="trends" className="space-y-6">
          {isLoading ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Loader2 className="h-12 w-12 animate-spin text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Loading data...</p>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Rainfall Trend Analysis
                  </CardTitle>
                  <CardDescription>Historical rainfall patterns with area visualization</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorRainfall" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="oklch(var(--primary))" stopOpacity={0.8} />
                          <stop offset="95%" stopColor="oklch(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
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
                      <Area
                        type="monotone"
                        dataKey="rainfall"
                        stroke="oklch(var(--primary))"
                        fillOpacity={1}
                        fill="url(#colorRainfall)"
                        name="Rainfall (mm)"
                        animationDuration={1500}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-chart-1" />
                    Temperature Fluctuations
                  </CardTitle>
                  <CardDescription>Daily temperature measurements over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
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
                      <Line
                        type="monotone"
                        dataKey="temp"
                        stroke="oklch(var(--chart-1))"
                        strokeWidth={3}
                        name="Temperature (°C)"
                        animationDuration={1500}
                        dot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Comparison Tab */}
        <TabsContent value="comparison" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Daily Rainfall Comparison
              </CardTitle>
              <CardDescription>Bar chart comparison of daily precipitation</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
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
                  <Bar dataKey="rainfall" fill="oklch(var(--primary))" name="Rainfall (mm)" animationDuration={1500} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Droplets className="h-5 w-5 text-chart-2" />
                Temperature vs Humidity
              </CardTitle>
              <CardDescription>Correlation between temperature and humidity levels</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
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
                  <Line
                    type="monotone"
                    dataKey="temp"
                    stroke="oklch(var(--chart-1))"
                    strokeWidth={2}
                    name="Temperature (°C)"
                    animationDuration={1500}
                  />
                  <Line
                    type="monotone"
                    dataKey="humidity"
                    stroke="oklch(var(--chart-2))"
                    strokeWidth={2}
                    name="Humidity (%)"
                    animationDuration={1500}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Distribution Tab */}
        <TabsContent value="distribution" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Rainfall Severity Distribution</CardTitle>
                <CardDescription>Breakdown of rainfall intensity levels</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={severityData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      animationDuration={1500}
                    >
                      {severityData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'oklch(var(--card))',
                        border: '1px solid oklch(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Weather Statistics</CardTitle>
                <CardDescription>Key metrics from historical data</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total Days</span>
                    <span className="text-2xl font-bold">{chartData.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total Rainfall</span>
                    <span className="text-2xl font-bold text-primary">
                      {chartData.reduce((sum, d) => sum + (d.rainfall || 0), 0).toFixed(1)} mm
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Avg Temperature</span>
                    <span className="text-2xl font-bold text-chart-1">
                      {chartData.length > 0 ? (chartData.reduce((sum, d) => sum + d.temp, 0) / chartData.length).toFixed(1) : 0}°C
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Avg Humidity</span>
                    <span className="text-2xl font-bold text-chart-2">
                      {chartData.length > 0 ? (chartData.reduce((sum, d) => sum + d.humidity, 0) / chartData.length).toFixed(0) : 0}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Combined Tab */}
        <TabsContent value="combined" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Multi-Metric Analysis</CardTitle>
              <CardDescription>Combined view of all key weather indicators</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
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
                  <Line
                    type="monotone"
                    dataKey="rainfall"
                    stroke="oklch(var(--primary))"
                    strokeWidth={2}
                    name="Rainfall (mm)"
                    animationDuration={1500}
                  />
                  <Line
                    type="monotone"
                    dataKey="temp"
                    stroke="oklch(var(--chart-1))"
                    strokeWidth={2}
                    name="Temperature (°C)"
                    animationDuration={1500}
                  />
                  <Line
                    type="monotone"
                    dataKey="humidity"
                    stroke="oklch(var(--chart-2))"
                    strokeWidth={2}
                    name="Humidity (%)"
                    animationDuration={1500}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Climate Impact Tab */}
        <TabsContent value="climate" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CloudRain className="h-5 w-5 text-destructive" />
                Climate Change Impact Projections
              </CardTitle>
              <CardDescription>Projected rainfall and flood risk trends (2024-2030)</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={projectionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(var(--border))" />
                  <XAxis dataKey="year" stroke="oklch(var(--foreground))" />
                  <YAxis stroke="oklch(var(--foreground))" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'oklch(var(--card))',
                      border: '1px solid oklch(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="rainfall"
                    stroke="oklch(var(--primary))"
                    strokeWidth={3}
                    name="Projected Rainfall (mm/year)"
                    animationDuration={2000}
                    dot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="floodRisk"
                    stroke="oklch(var(--destructive))"
                    strokeWidth={3}
                    name="Flood Risk Index (%)"
                    animationDuration={2000}
                    dot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
