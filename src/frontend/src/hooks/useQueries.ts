import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Alert, HistoricalRecord, WeatherData, CitySearchEntry } from '../backend';
import { toast } from 'sonner';
import * as weatherApi from '@/lib/weatherApi';

// Active Alerts
export function useActiveAlerts() {
  const { actor, isFetching } = useActor();

  return useQuery<Alert[]>({
    queryKey: ['activeAlerts'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getActiveAlerts();
    },
    enabled: !!actor && !isFetching,
  });
}

// Alert History
export function useAlertHistory() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['alertHistory'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAlertHistory();
    },
    enabled: !!actor && !isFetching,
  });
}

// Weather Data using external API with optional backend caching
export function useWeatherData(location: string, provider: string = 'open-meteo') {
  const { actor } = useActor();

  return useQuery<WeatherData>({
    queryKey: ['weatherData', location, provider],
    queryFn: async () => {
      // Fetch from external API (works without actor)
      const data = await weatherApi.getWeatherByCity(location, provider);

      // Best-effort backend caching (non-blocking)
      if (actor) {
        try {
          await actor.cacheWeatherData(
            data.location,
            data.temperature,
            BigInt(Math.round(data.humidity)),
            data.precipitation,
            data.windSpeed
          );
        } catch (error) {
          console.warn('Backend caching failed (non-critical):', error);
        }
      }

      // Return formatted data
      return {
        location: data.location,
        temperature: data.temperature,
        humidity: BigInt(Math.round(data.humidity)),
        rainfall: data.precipitation,
        windSpeed: data.windSpeed,
        timestamp: BigInt(data.timestamp * 1000000),
      };
    },
    enabled: !!location,
    retry: 1,
  });
}

// Historical Weather Data from Open-Meteo
export function useHistoricalWeatherData(location: string) {
  return useQuery<weatherApi.HistoricalWeatherResponse>({
    queryKey: ['historicalWeatherData', location],
    queryFn: async () => {
      return weatherApi.getHistoricalWeatherByCity(location);
    },
    enabled: !!location,
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Historical Records
export function useHistoricalRecords(location: string) {
  const { actor, isFetching } = useActor();

  return useQuery<HistoricalRecord[]>({
    queryKey: ['historicalRecords', location],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getHistoricalRecords(location);
    },
    enabled: !!actor && !isFetching && !!location,
  });
}

// Most Searched Cities
export function useMostSearchedCities() {
  const { actor, isFetching } = useActor();

  return useQuery<CitySearchEntry[]>({
    queryKey: ['mostSearchedCities'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMostSearchedCities();
    },
    enabled: !!actor && !isFetching,
  });
}

// Record City Search (non-blocking, best-effort)
export function useRecordCitySearch() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (location: string) => {
      if (!actor) {
        // Silently skip if actor not available
        return;
      }
      try {
        await actor.recordCitySearch(location);
      } catch (error) {
        // Non-blocking: log but don't throw
        console.warn('Failed to record city search (non-critical):', error);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mostSearchedCities'] });
    },
    onError: (error) => {
      // Non-blocking toast for recording failures
      console.warn('City search recording failed:', error);
    },
  });
}

// Add Alert
export function useAddAlert() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      location,
      severity,
      description,
    }: {
      location: string;
      severity: string;
      description: string;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      await actor.addAlert(location, severity, description);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeAlerts'] });
      queryClient.invalidateQueries({ queryKey: ['alertHistory'] });
      toast.success('Alert added successfully');
    },
    onError: () => {
      toast.error('Failed to add alert');
    },
  });
}

// Add Historical Record
export function useAddHistoricalRecord() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      location,
      year,
      rainfall,
      floodIncidents,
      waterLevel,
    }: {
      location: string;
      year: bigint;
      rainfall: number;
      floodIncidents: bigint;
      waterLevel: number;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      await actor.addHistoricalRecord(location, year, rainfall, floodIncidents, waterLevel);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['historicalRecords', variables.location] });
      toast.success('Historical record added successfully');
    },
    onError: () => {
      toast.error('Failed to add historical record');
    },
  });
}
