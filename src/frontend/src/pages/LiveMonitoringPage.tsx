import { useState, useEffect, useRef } from 'react';
import { MapPin, Loader2, Info, Search, Droplets, Thermometer, Wind, X, Menu, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { useWeatherProvider } from '@/hooks/useWeatherProvider';
import * as weatherApi from '@/lib/weatherApi';

interface LocationData {
  name: string;
  lat: number;
  lon: number;
  rainfall: number;
  temperature: number;
  humidity: number;
  windSpeed: number;
  severity: 'high' | 'medium' | 'low';
}

// Declare Leaflet types for TypeScript
declare global {
  interface Window {
    L: any;
    initLeaflet?: () => void;
  }
}

export default function LiveMonitoringPage() {
  const [locations, setLocations] = useState<LocationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [weatherError, setWeatherError] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [showLegend, setShowLegend] = useState(true);
  const [mapError, setMapError] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);
  const { provider } = useWeatherProvider();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  // Load Leaflet library
  useEffect(() => {
    // Check if Leaflet is already loaded
    if (window.L) {
      setLeafletLoaded(true);
      setMapError(false);
      return;
    }

    // Load Leaflet CSS
    const cssLink = document.createElement('link');
    cssLink.rel = 'stylesheet';
    cssLink.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    cssLink.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
    cssLink.crossOrigin = '';
    document.head.appendChild(cssLink);

    // Load Leaflet JS
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
    script.crossOrigin = '';
    script.async = true;
    script.onload = () => {
      setLeafletLoaded(true);
      setMapError(false);
    };
    script.onerror = () => {
      console.error('Failed to load Leaflet library');
      setMapError(true);
      setLoading(false);
      toast.error('Failed to load map. Please refresh the page.');
    };
    document.head.appendChild(script);

    return () => {
      // Cleanup
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Calculate severity based on precipitation
  const calculateSeverity = (rainfall: number): 'high' | 'medium' | 'low' => {
    if (rainfall > 10) return 'high';
    if (rainfall > 2) return 'medium';
    return 'low';
  };

  // Fetch weather data for a location
  const fetchLocationWeather = async (lat: number, lon: number, name: string): Promise<LocationData | null> => {
    try {
      const weather = await weatherApi.getCurrentWeather(lat, lon, name, provider);
      return {
        name: weather.location,
        lat,
        lon,
        rainfall: weather.precipitation,
        temperature: weather.temperature,
        humidity: weather.humidity,
        windSpeed: weather.windSpeed,
        severity: calculateSeverity(weather.precipitation),
      };
    } catch (error) {
      console.error(`Failed to fetch weather for ${name}:`, error);
      return null;
    }
  };

  // Initialize map
  useEffect(() => {
    if (!leafletLoaded || !mapContainerRef.current || mapInstanceRef.current) return;

    const L = window.L;

    // Initialize map
    const map = L.map(mapContainerRef.current).setView([26.9124, 75.7873], 6);

    // Add OpenStreetMap tiles (free, no API key required)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    mapInstanceRef.current = map;

    // Force map to invalidate size after a short delay to ensure proper rendering
    setTimeout(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    }, 100);
  }, [leafletLoaded]);

  // Load initial locations
  useEffect(() => {
    if (!leafletLoaded || !mapInstanceRef.current) return;

    // Initial locations to monitor (India/Rajasthan focus)
    const initialCities = [
      { name: 'Jaipur', lat: 26.9124, lon: 75.7873 },
      { name: 'Delhi', lat: 28.6139, lon: 77.209 },
      { name: 'Mumbai', lat: 19.076, lon: 72.8777 },
      { name: 'Udaipur', lat: 24.5854, lon: 73.7125 },
      { name: 'Jodhpur', lat: 26.2389, lon: 73.0243 },
      { name: 'Kota', lat: 25.2138, lon: 75.8648 },
    ];

    // Fetch weather for all initial locations using allSettled for partial failure handling
    Promise.allSettled(initialCities.map((city) => fetchLocationWeather(city.lat, city.lon, city.name)))
      .then((results) => {
        const validLocations = results
          .filter((result): result is PromiseFulfilledResult<LocationData> => 
            result.status === 'fulfilled' && result.value !== null
          )
          .map((result) => result.value);

        const failedCount = results.length - validLocations.length;

        if (validLocations.length > 0) {
          setLocations(validLocations);
          setLastUpdate(new Date());
          setWeatherError(false);
          
          if (failedCount > 0) {
            toast.warning(`Loaded ${validLocations.length} of ${results.length} locations. Some locations failed to load.`);
          }
        } else {
          setWeatherError(true);
          toast.error('Failed to load weather data for all locations. Please try refreshing.');
        }
        
        setLoading(false);
      })
      .catch((error) => {
        console.error('Failed to load initial locations:', error);
        setLoading(false);
        setWeatherError(true);
        toast.error('Failed to load weather data');
      });
  }, [leafletLoaded, provider]);

  // Update markers when locations change
  useEffect(() => {
    if (!mapInstanceRef.current || !window.L) return;

    const L = window.L;
    const map = mapInstanceRef.current;

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    // Add new markers
    locations.forEach((location) => {
      const color = location.severity === 'high' ? '#ef4444' : location.severity === 'medium' ? '#f59e0b' : '#10b981';

      const icon = L.divIcon({
        className: 'custom-marker',
        html: `<div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const marker = L.marker([location.lat, location.lon], { icon })
        .addTo(map)
        .bindPopup(
          `
          <div style="min-width: 200px;">
            <h3 style="font-weight: bold; margin-bottom: 8px; font-size: 16px;">${location.name}</h3>
            <div style="display: flex; flex-direction: column; gap: 4px; font-size: 14px;">
              <div><strong>Temperature:</strong> ${location.temperature.toFixed(1)}°C</div>
              <div><strong>Humidity:</strong> ${location.humidity.toFixed(0)}%</div>
              <div><strong>Rainfall:</strong> ${location.rainfall.toFixed(1)} mm</div>
              <div><strong>Wind:</strong> ${location.windSpeed.toFixed(1)} m/s</div>
              <div style="margin-top: 4px;"><strong>Severity:</strong> <span style="color: ${color}; text-transform: uppercase;">${location.severity}</span></div>
            </div>
          </div>
        `
        );

      marker.on('click', () => {
        setSelectedLocation(location);
      });

      markersRef.current.push(marker);
    });

    // Invalidate map size when sidebar toggles
    setTimeout(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    }, 100);
  }, [locations]);

  // Invalidate map size when sidebar toggles
  useEffect(() => {
    if (mapInstanceRef.current) {
      setTimeout(() => {
        mapInstanceRef.current.invalidateSize();
      }, 300);
    }
  }, [showSidebar]);

  // Handle search
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error('Please enter a city name');
      return;
    }

    setSearching(true);
    try {
      const coords = await weatherApi.geocodeCity(searchQuery);
      const weather = await fetchLocationWeather(coords.lat, coords.lon, coords.name);

      if (weather) {
        // Add to locations if not already present
        setLocations((prev) => {
          const exists = prev.some((loc) => loc.name.toLowerCase() === weather.name.toLowerCase());
          if (exists) {
            toast.info(`${weather.name} is already being monitored`);
            return prev;
          }
          toast.success(`Added ${weather.name} to monitoring`);
          return [...prev, weather];
        });

        // Pan map to new location
        if (mapInstanceRef.current) {
          mapInstanceRef.current.setView([coords.lat, coords.lon], 10);
        }

        setSearchQuery('');
      } else {
        toast.error('Failed to fetch weather data for this location');
      }
    } catch (error: any) {
      const message = error?.message || 'Failed to add location';
      if (message.includes('City not found')) {
        toast.error('City not found. Please check the spelling and try again.');
      } else {
        toast.error('Failed to add location. Please try again.');
      }
    } finally {
      setSearching(false);
    }
  };

  // Handle refresh
  const handleRefresh = async () => {
    if (locations.length === 0) return;

    setRefreshing(true);
    try {
      const results = await Promise.allSettled(
        locations.map((loc) => fetchLocationWeather(loc.lat, loc.lon, loc.name))
      );
      
      const validLocations = results
        .filter((result): result is PromiseFulfilledResult<LocationData> => 
          result.status === 'fulfilled' && result.value !== null
        )
        .map((result) => result.value);

      const failedCount = results.length - validLocations.length;

      if (validLocations.length > 0) {
        setLocations(validLocations);
        setLastUpdate(new Date());
        setWeatherError(false);
        
        if (failedCount > 0) {
          toast.warning(`Refreshed ${validLocations.length} of ${results.length} locations`);
        } else {
          toast.success('Weather data refreshed');
        }
      } else {
        setWeatherError(true);
        toast.error('Failed to refresh any locations');
      }
    } catch (error) {
      toast.error('Failed to refresh data');
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* Header */}
      <div className="bg-background border-b px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <MapPin className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Live Monitoring</h1>
            <p className="text-xs text-muted-foreground">Real-time weather conditions</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-xs text-muted-foreground hidden sm:block">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </div>
          <Button size="sm" variant="outline" onClick={handleRefresh} disabled={refreshing || loading}>
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          </Button>
          <Button size="sm" variant="outline" onClick={() => setShowLegend(!showLegend)}>
            <Info className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="outline" onClick={() => setShowSidebar(!showSidebar)} className="lg:hidden">
            <Menu className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        {showSidebar && (
          <div className="w-full lg:w-80 bg-card border-r flex flex-col">
            {/* Search */}
            <div className="p-4 border-b space-y-3">
              <div className="flex gap-2">
                <Input
                  placeholder="Search city..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
                <Button size="icon" onClick={handleSearch} disabled={searching}>
                  {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            {/* Locations List */}
            <ScrollArea className="flex-1">
              <div className="p-4 space-y-3">
                {loading ? (
                  <div className="text-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Loading locations...</p>
                  </div>
                ) : weatherError && locations.length === 0 ? (
                  <Alert variant="destructive">
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      Failed to load weather data. 
                      <Button 
                        variant="link" 
                        className="h-auto p-0 ml-1 text-destructive underline" 
                        onClick={handleRefresh}
                      >
                        Try refreshing
                      </Button>
                    </AlertDescription>
                  </Alert>
                ) : locations.length === 0 ? (
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>No locations monitored yet. Search for a city to start.</AlertDescription>
                  </Alert>
                ) : (
                  <>
                    {weatherError && (
                      <Alert variant="destructive" className="mb-3">
                        <Info className="h-4 w-4" />
                        <AlertDescription>
                          Some locations failed to load.
                          <Button 
                            variant="link" 
                            className="h-auto p-0 ml-1 text-destructive underline" 
                            onClick={handleRefresh}
                          >
                            Retry
                          </Button>
                        </AlertDescription>
                      </Alert>
                    )}
                    {locations.map((location, index) => (
                      <Card
                        key={index}
                        className={`cursor-pointer transition-all hover:shadow-md ${
                          selectedLocation?.name === location.name ? 'ring-2 ring-primary' : ''
                        }`}
                        onClick={() => {
                          setSelectedLocation(location);
                          if (mapInstanceRef.current) {
                            mapInstanceRef.current.setView([location.lat, location.lon], 10);
                          }
                        }}
                      >
                        <CardHeader className="p-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <CardTitle className="text-base">{location.name}</CardTitle>
                              <CardDescription className="text-xs mt-1">
                                {location.lat.toFixed(2)}, {location.lon.toFixed(2)}
                              </CardDescription>
                            </div>
                            <Badge
                              variant={
                                location.severity === 'high'
                                  ? 'destructive'
                                  : location.severity === 'medium'
                                    ? 'default'
                                    : 'secondary'
                              }
                            >
                              {location.severity}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="p-4 pt-0 space-y-2 text-sm">
                          <div className="flex items-center gap-2">
                            <Thermometer className="h-4 w-4 text-chart-1" />
                            <span>{location.temperature.toFixed(1)}°C</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Droplets className="h-4 w-4 text-primary" />
                            <span>{location.rainfall.toFixed(1)} mm</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Wind className="h-4 w-4 text-chart-2" />
                            <span>{location.windSpeed.toFixed(1)} m/s</span>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </>
                )}
              </div>
            </ScrollArea>
          </div>
        )}

        {/* Map Container */}
        <div className="flex-1 relative">
          {mapError ? (
            <div className="absolute inset-0 flex items-center justify-center bg-muted/20">
              <Card className="max-w-md">
                <CardHeader>
                  <CardTitle className="text-destructive">Map Loading Error</CardTitle>
                  <CardDescription>Failed to load the map. Please refresh the page.</CardDescription>
                </CardHeader>
              </Card>
            </div>
          ) : (
            <>
              <div ref={mapContainerRef} className="w-full h-full" />

              {/* Legend */}
              {showLegend && (
                <Card className="absolute bottom-4 right-4 z-[1000] shadow-lg">
                  <CardHeader className="p-3">
                    <CardTitle className="text-sm flex items-center justify-between">
                      Severity Legend
                      <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => setShowLegend(false)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3 pt-0 space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-[#ef4444]" />
                      <span>High (&gt;10mm)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-[#f59e0b]" />
                      <span>Medium (2-10mm)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-[#10b981]" />
                      <span>Low (&lt;2mm)</span>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Attribution */}
              <div className="absolute bottom-4 left-4 z-[1000] bg-background/90 backdrop-blur-sm px-3 py-2 rounded-lg text-xs border">
                Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline">OpenStreetMap</a> contributors
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
