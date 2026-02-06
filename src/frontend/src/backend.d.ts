import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface HistoricalRecord {
    floodIncidents: bigint;
    waterLevel: number;
    year: bigint;
    rainfall: number;
    location: string;
}
export interface AlertHistoryEntry {
    id: string;
    entry: Alert;
}
export interface WeatherData {
    temperature: number;
    windSpeed: number;
    humidity: bigint;
    timestamp: bigint;
    rainfall: number;
    location: string;
}
export interface Alert {
    description: string;
    isActive: boolean;
    timestamp: bigint;
    severity: string;
    location: string;
}
export interface CitySearchEntry {
    count: bigint;
    location: string;
}
export interface backendInterface {
    addAlert(location: string, severity: string, description: string): Promise<void>;
    addHistoricalRecord(location: string, year: bigint, rainfall: number, floodIncidents: bigint, waterLevel: number): Promise<void>;
    cacheWeatherData(location: string, temperature: number, humidity: bigint, rainfall: number, windSpeed: number): Promise<void>;
    getActiveAlerts(): Promise<Array<Alert>>;
    getAlertHistory(): Promise<Array<AlertHistoryEntry>>;
    getCachedWeatherData(location: string): Promise<WeatherData>;
    getHistoricalRecords(location: string): Promise<Array<HistoricalRecord>>;
    getMostSearchedCities(): Promise<Array<CitySearchEntry>>;
    recordCitySearch(location: string): Promise<void>;
}
