// Centralized weather and geocoding API module with multi-provider support
// Open-Meteo for weather data, Open-Meteo Geocoding + Nominatim fallback for city lookup

export interface WeatherApiResponse {
  location: string;
  temperature: number;
  humidity: number;
  precipitation: number; // mm
  windSpeed: number;
  timestamp: number;
}

export interface DailyWeatherData {
  date: string;
  temp: number;
  humidity: number;
  rainfall: number;
  timestamp: number;
}

export interface HistoricalWeatherResponse {
  location: string;
  dailyData: DailyWeatherData[];
}

interface Coordinates {
  lat: number;
  lon: number;
  name: string;
}

/**
 * Geocode a city name to coordinates using Open-Meteo Geocoding API
 * Falls back to Nominatim if Open-Meteo fails
 */
export async function geocodeCity(cityName: string): Promise<Coordinates> {
  if (!cityName || !cityName.trim()) {
    throw new Error('City not found');
  }

  // Try Open-Meteo Geocoding first (no key required)
  try {
    const response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`
    );

    if (response.ok) {
      const data = await response.json();
      if (data.results && data.results.length > 0) {
        const result = data.results[0];
        return {
          lat: result.latitude,
          lon: result.longitude,
          name: result.name,
        };
      }
    }
  } catch (error) {
    console.warn('Open-Meteo geocoding failed, trying Nominatim:', error);
  }

  // Fallback to Nominatim
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cityName)}&format=json&limit=1`,
      {
        headers: {
          'User-Agent': 'FloodMonitoringApp/1.0',
        },
      }
    );

    if (!response.ok) {
      throw new Error('City not found');
    }

    const data = await response.json();
    if (!data || data.length === 0) {
      throw new Error('City not found');
    }

    return {
      lat: parseFloat(data[0].lat),
      lon: parseFloat(data[0].lon),
      name: data[0].display_name.split(',')[0],
    };
  } catch (error) {
    throw new Error('City not found');
  }
}

/**
 * Fetch current weather data from Open-Meteo API
 */
async function getCurrentWeatherOpenMeteo(lat: number, lon: number, locationName: string): Promise<WeatherApiResponse> {
  try {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&timezone=auto`
    );

    if (!response.ok) {
      throw new Error('Open-Meteo provider temporarily unavailable');
    }

    const data = await response.json();
    const current = data.current;

    return {
      location: locationName,
      temperature: current.temperature_2m || 0,
      humidity: current.relative_humidity_2m || 0,
      precipitation: current.precipitation || 0,
      windSpeed: current.wind_speed_10m || 0,
      timestamp: Date.now(),
    };
  } catch (error) {
    throw new Error('Open-Meteo provider temporarily unavailable');
  }
}

/**
 * Fetch current weather data from WeatherAPI.com (free tier)
 */
async function getCurrentWeatherWeatherAPI(lat: number, lon: number, locationName: string): Promise<WeatherApiResponse> {
  try {
    // WeatherAPI.com free tier - no key required for basic current weather
    const response = await fetch(
      `https://api.weatherapi.com/v1/current.json?key=demo&q=${lat},${lon}`
    );

    if (!response.ok) {
      throw new Error('WeatherAPI.com provider temporarily unavailable');
    }

    const data = await response.json();
    const current = data.current;

    return {
      location: locationName,
      temperature: current.temp_c || 0,
      humidity: current.humidity || 0,
      precipitation: current.precip_mm || 0,
      windSpeed: current.wind_kph ? current.wind_kph / 3.6 : 0, // Convert km/h to m/s
      timestamp: Date.now(),
    };
  } catch (error) {
    throw new Error('WeatherAPI.com provider temporarily unavailable');
  }
}

/**
 * Fetch current weather data using the specified provider
 */
export async function getCurrentWeather(
  lat: number,
  lon: number,
  locationName: string,
  provider: string = 'open-meteo'
): Promise<WeatherApiResponse> {
  try {
    switch (provider) {
      case 'weatherapi':
        return await getCurrentWeatherWeatherAPI(lat, lon, locationName);
      case 'open-meteo':
      default:
        return await getCurrentWeatherOpenMeteo(lat, lon, locationName);
    }
  } catch (error: any) {
    // If selected provider fails, try fallback to default
    if (provider !== 'open-meteo') {
      console.warn(`${provider} failed, falling back to Open-Meteo:`, error);
      try {
        return await getCurrentWeatherOpenMeteo(lat, lon, locationName);
      } catch (fallbackError: any) {
        throw new Error(fallbackError.message || 'Weather provider temporarily unavailable');
      }
    }
    throw error;
  }
}

/**
 * Fetch current weather by city name
 */
export async function getWeatherByCity(cityName: string, provider: string = 'open-meteo'): Promise<WeatherApiResponse> {
  const coords = await geocodeCity(cityName);
  return getCurrentWeather(coords.lat, coords.lon, coords.name, provider);
}

/**
 * Fetch 5-day historical weather data from Open-Meteo Archive API
 */
export async function getHistoricalWeather(lat: number, lon: number, locationName: string): Promise<HistoricalWeatherResponse> {
  const now = new Date();
  const endDate = new Date(now);
  endDate.setDate(endDate.getDate() - 1); // Yesterday
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - 4); // 5 days ago

  const formatDate = (date: Date) => date.toISOString().split('T')[0];

  try {
    // Try Open-Meteo Archive API first (free tier)
    const response = await fetch(
      `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${formatDate(startDate)}&end_date=${formatDate(endDate)}&daily=temperature_2m_mean,relative_humidity_2m_mean,precipitation_sum&timezone=auto`
    );

    if (response.ok) {
      const data = await response.json();
      const daily = data.daily;

      const dailyData: DailyWeatherData[] = [];
      for (let i = 0; i < daily.time.length; i++) {
        const date = new Date(daily.time[i]);
        dailyData.push({
          date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          temp: daily.temperature_2m_mean[i] || 0,
          humidity: daily.relative_humidity_2m_mean[i] || 0,
          rainfall: daily.precipitation_sum[i] || 0,
          timestamp: Math.floor(date.getTime() / 1000),
        });
      }

      return {
        location: locationName,
        dailyData,
      };
    }
  } catch (error) {
    console.warn('Archive API failed, trying forecast API:', error);
  }

  // Fallback: Use forecast API with past_days parameter
  try {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_mean,relative_humidity_2m_mean,precipitation_sum&timezone=auto&past_days=5`
    );

    if (!response.ok) {
      throw new Error('Weather provider temporarily unavailable');
    }

    const data = await response.json();
    const daily = data.daily;

    const dailyData: DailyWeatherData[] = [];
    // Get last 5 days
    const startIdx = Math.max(0, daily.time.length - 5);
    for (let i = startIdx; i < daily.time.length; i++) {
      const date = new Date(daily.time[i]);
      dailyData.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        temp: daily.temperature_2m_mean[i] || 0,
        humidity: daily.relative_humidity_2m_mean[i] || 0,
        rainfall: daily.precipitation_sum[i] || 0,
        timestamp: Math.floor(date.getTime() / 1000),
      });
    }

    return {
      location: locationName,
      dailyData,
    };
  } catch (error) {
    throw new Error('Weather provider temporarily unavailable');
  }
}

/**
 * Fetch historical weather by city name
 */
export async function getHistoricalWeatherByCity(cityName: string): Promise<HistoricalWeatherResponse> {
  const coords = await geocodeCity(cityName);
  return getHistoricalWeather(coords.lat, coords.lon, coords.name);
}
