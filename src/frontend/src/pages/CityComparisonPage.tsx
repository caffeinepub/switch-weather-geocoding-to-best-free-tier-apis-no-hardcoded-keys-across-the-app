import { useState } from 'react';
import { GitCompare, Plus, X, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useHistoricalWeatherData } from '@/hooks/useQueries';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner';

interface CityData {
  name: string;
  avgRainfall: number;
  avgTemp: number;
  avgHumidity: number;
  totalRainfall: number;
}

export default function CityComparisonPage() {
  const [cities, setCities] = useState<string[]>(['Jaipur', 'Delhi']);
  const [newCity, setNewCity] = useState('');

  const city1Data = useHistoricalWeatherData(cities[0] || '');
  const city2Data = useHistoricalWeatherData(cities[1] || '');
  const city3Data = useHistoricalWeatherData(cities[2] || '');

  const isLoading = city1Data.isLoading || city2Data.isLoading || city3Data.isLoading;

  const addCity = () => {
    if (!newCity.trim()) {
      toast.error('Please enter a city name');
      return;
    }
    if (cities.length >= 3) {
      toast.error('Maximum 3 cities can be compared');
      return;
    }
    if (cities.some((c) => c.toLowerCase() === newCity.toLowerCase())) {
      toast.error('City already added');
      return;
    }
    setCities([...cities, newCity]);
    setNewCity('');
  };

  const removeCity = (index: number) => {
    setCities(cities.filter((_, i) => i !== index));
  };

  // Prepare comparison data
  const cityStats: CityData[] = [];
  const datasets = [city1Data.data, city2Data.data, city3Data.data];

  datasets.forEach((data, index) => {
    if (data && cities[index]) {
      const dailyData = data.dailyData || [];
      const totalRainfall = dailyData.reduce((sum, d) => sum + (d.rainfall || 0), 0);
      const avgTemp = dailyData.length > 0 ? dailyData.reduce((sum, d) => sum + d.temp, 0) / dailyData.length : 0;
      const avgHumidity = dailyData.length > 0 ? dailyData.reduce((sum, d) => sum + d.humidity, 0) / dailyData.length : 0;

      cityStats.push({
        name: cities[index],
        avgRainfall: dailyData.length > 0 ? totalRainfall / dailyData.length : 0,
        avgTemp,
        avgHumidity,
        totalRainfall,
      });
    }
  });

  // Prepare daily comparison data
  const dailyComparison: any[] = [];
  const maxLength = Math.max(
    city1Data.data?.dailyData?.length || 0,
    city2Data.data?.dailyData?.length || 0,
    city3Data.data?.dailyData?.length || 0
  );

  for (let i = 0; i < maxLength; i++) {
    const entry: any = { date: '' };
    datasets.forEach((data, index) => {
      if (data && data.dailyData && data.dailyData[i] && cities[index]) {
        if (!entry.date) entry.date = data.dailyData[i].date;
        entry[`${cities[index]}_rainfall`] = data.dailyData[i].rainfall || 0;
        entry[`${cities[index]}_temp`] = data.dailyData[i].temp || 0;
      }
    });
    if (entry.date) dailyComparison.push(entry);
  }

  const colors = ['oklch(var(--primary))', 'oklch(var(--chart-1))', 'oklch(var(--chart-2))'];

  return (
    <div className="container py-8 space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-primary/10">
            <GitCompare className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h1 className="text-4xl font-bold">City Comparison</h1>
            <p className="text-muted-foreground">Compare weather patterns across multiple cities</p>
          </div>
        </div>
      </div>

      {/* City Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Cities to Compare</CardTitle>
          <CardDescription>Add up to 3 cities for comparison</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {cities.map((city, index) => (
              <Badge key={index} variant="secondary" className="text-sm px-3 py-1">
                {city}
                <button onClick={() => removeCity(index)} className="ml-2 hover:text-destructive">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
          {cities.length < 3 && (
            <div className="flex gap-2">
              <Input
                placeholder="Enter city name..."
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCity()}
              />
              <Button onClick={addCity}>
                <Plus className="h-4 w-4 mr-2" />
                Add City
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary Statistics */}
      {!isLoading && cityStats.length > 0 && (
        <div className="grid md:grid-cols-3 gap-6">
          {cityStats.map((city, index) => (
            <Card key={index} className="border-l-4" style={{ borderLeftColor: colors[index] }}>
              <CardHeader>
                <CardTitle>{city.name}</CardTitle>
                <CardDescription>5-day averages</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Rainfall</span>
                  <span className="font-bold">{city.totalRainfall.toFixed(1)} mm</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Avg Temperature</span>
                  <span className="font-bold">{city.avgTemp.toFixed(1)}°C</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Avg Humidity</span>
                  <span className="font-bold">{city.avgHumidity.toFixed(0)}%</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Charts */}
      {isLoading ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Loader2 className="h-12 w-12 animate-spin text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Loading comparison data...</p>
          </CardContent>
        </Card>
      ) : dailyComparison.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Add cities to start comparing weather data.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Rainfall Comparison */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Rainfall Comparison</CardTitle>
              <CardDescription>Precipitation levels across selected cities</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={dailyComparison}>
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
                  {cities.map((city, index) => (
                    <Bar key={city} dataKey={`${city}_rainfall`} fill={colors[index]} name={`${city} (mm)`} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Temperature Comparison */}
          <Card>
            <CardHeader>
              <CardTitle>Temperature Trends</CardTitle>
              <CardDescription>Daily temperature comparison</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={dailyComparison}>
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
                  {cities.map((city, index) => (
                    <Line
                      key={city}
                      type="monotone"
                      dataKey={`${city}_temp`}
                      stroke={colors[index]}
                      strokeWidth={2}
                      name={`${city} (°C)`}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
