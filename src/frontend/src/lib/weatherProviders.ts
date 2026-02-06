// Weather provider configuration for runtime switching
export interface WeatherProvider {
  id: string;
  name: string;
  description: string;
}

export const WEATHER_PROVIDERS: WeatherProvider[] = [
  {
    id: 'open-meteo',
    name: 'Open-Meteo',
    description: 'Free weather API with global coverage',
  },
  {
    id: 'weatherapi',
    name: 'WeatherAPI.com',
    description: 'Free tier with 1M calls/month',
  },
];

export const DEFAULT_PROVIDER = 'open-meteo';

export function getProviderById(id: string): WeatherProvider | undefined {
  return WEATHER_PROVIDERS.find((p) => p.id === id);
}
