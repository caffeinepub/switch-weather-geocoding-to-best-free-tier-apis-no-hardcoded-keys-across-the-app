import { useState } from 'react';
import { Cloud, Droplets, Wind, Thermometer, Search, MapPin, Loader2, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useWeatherData, useRecordCitySearch } from '@/hooks/useQueries';
import { useWeatherProvider } from '@/hooks/useWeatherProvider';
import { toast } from 'sonner';

export default function WeatherForecastPage() {
  const [city, setCity] = useState('Jaipur');
  const [searchCity, setSearchCity] = useState('Jaipur');
  const { provider } = useWeatherProvider();
  const { data: weatherData, isLoading, error } = useWeatherData(searchCity, provider);
  const recordSearch = useRecordCitySearch();

  const handleSearch = () => {
    if (!city.trim()) {
      toast.error('Please enter a city name');
      return;
    }
    setSearchCity(city);
    // Non-blocking search recording
    recordSearch.mutate(city);
  };

  const popularCities = [
    'Jaipur',
    'Delhi',
    'Mumbai',
    'Bangalore',
    'Chennai',
    'Kolkata',
    'Hyderabad',
    'Udaipur',
    'Jodhpur',
    'Kota',
  ];

  // Parse error message to determine type
  const getErrorMessage = (error: any): string => {
    const message = error?.message || 'Failed to load weather data';
    if (message.includes('City not found')) {
      return 'City not found. Please check the spelling and try again.';
    }
    if (message.includes('provider temporarily unavailable')) {
      return `Weather provider temporarily unavailable. Try switching providers or searching again.`;
    }
    return 'Failed to load weather data. Please try again.';
  };

  return (
    <div className="container py-8 space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-accent">
            <Cloud className="h-8 w-8 text-accent-foreground" />
          </div>
          <div>
            <h1 className="text-4xl font-bold">Weather Forecast</h1>
            <p className="text-muted-foreground">Current weather conditions and forecasts</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search City
          </CardTitle>
          <CardDescription>Enter any city name to view weather data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Enter city name..."
              value={city}
              onChange={(e) => setCity(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1"
            />
            <Button onClick={handleSearch} disabled={isLoading}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              Search
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-muted-foreground">Popular:</span>
            {popularCities.map((c) => (
              <Badge
                key={c}
                variant="outline"
                className="cursor-pointer hover:bg-accent hover:text-accent-foreground"
                onClick={() => {
                  setCity(c);
                  setSearchCity(c);
                  recordSearch.mutate(c);
                }}
              >
                {c}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{getErrorMessage(error)}</AlertDescription>
        </Alert>
      )}

      {/* Weather Data */}
      {weatherData && (
        <div className="space-y-6">
          {/* Current Weather */}
          <Card className="bg-gradient-to-br from-accent/20 via-secondary/10 to-muted/20">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl flex items-center gap-2">
                    <MapPin className="h-6 w-6 text-primary" />
                    {weatherData.location}
                  </CardTitle>
                  <CardDescription className="text-base mt-2">Current Conditions</CardDescription>
                </div>
                <div className="text-right">
                  <div className="text-5xl font-bold">{Math.round(weatherData.temperature)}°C</div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {new Date(Number(weatherData.timestamp) / 1000000).toLocaleString()}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-3 gap-6">
                <div className="flex items-center gap-4 p-4 rounded-lg bg-background/50">
                  <div className="p-3 rounded-full bg-primary/20">
                    <Droplets className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Rainfall</p>
                    <p className="text-2xl font-bold">{weatherData.rainfall} mm</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 rounded-lg bg-background/50">
                  <div className="p-3 rounded-full bg-chart-1/20">
                    <Thermometer className="h-6 w-6 text-chart-1" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Humidity</p>
                    <p className="text-2xl font-bold">{Number(weatherData.humidity)}%</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 rounded-lg bg-background/50">
                  <div className="p-3 rounded-full bg-chart-2/20">
                    <Wind className="h-6 w-6 text-chart-2" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Wind Speed</p>
                    <p className="text-2xl font-bold">{weatherData.windSpeed} m/s</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Rain Animation */}
          {weatherData.rainfall > 0 && (
            <Card className="overflow-hidden relative">
              <div className="absolute inset-0 opacity-20">
                <img src="/assets/generated/rain-animation.png" alt="" className="w-full h-full object-cover" />
              </div>
              <CardContent className="relative pt-6">
                <div className="text-center space-y-2">
                  <Droplets className="h-12 w-12 text-primary mx-auto" />
                  <h3 className="text-xl font-bold">Rainfall Detected</h3>
                  <p className="text-muted-foreground">
                    Current precipitation: <span className="font-bold text-primary">{weatherData.rainfall} mm</span>
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
