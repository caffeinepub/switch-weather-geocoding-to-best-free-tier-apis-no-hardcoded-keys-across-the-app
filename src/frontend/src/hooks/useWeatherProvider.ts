import { useState, useEffect } from 'react';
import { DEFAULT_PROVIDER, WEATHER_PROVIDERS } from '@/lib/weatherProviders';

const STORAGE_KEY = 'weather-provider';

export function useWeatherProvider() {
  const [provider, setProviderState] = useState<string>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored || DEFAULT_PROVIDER;
    } catch {
      return DEFAULT_PROVIDER;
    }
  });

  const setProvider = (newProvider: string) => {
    try {
      localStorage.setItem(STORAGE_KEY, newProvider);
      setProviderState(newProvider);
    } catch (error) {
      console.error('Failed to save provider preference:', error);
      setProviderState(newProvider);
    }
  };

  return {
    provider,
    setProvider,
    providers: WEATHER_PROVIDERS,
  };
}
