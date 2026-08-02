import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import {
  searchCities,
  fetchWeather,
  describeWeatherCode,
  weatherBootstrapIcon,
  getTimeOfDay,
  type GeoResult,
  type WeatherData,
  type TimeOfDay,
} from '@/lib/weather';
import { supabase, type WeatherSearchRow } from '@/lib/supabase';

interface WeatherContextValue {
  query: string;
  setQuery: (q: string) => void;
  suggestions: GeoResult[];
  selectedCity: GeoResult | null;
  weather: WeatherData | null;
  loading: boolean;
  error: string | null;
  recentSearches: WeatherSearchRow[];
  timeOfDay: TimeOfDay;
  weatherDescription: string;
  weatherIconClass: string;
  selectCity: (city: GeoResult) => void;
  refreshWeather: () => void;
  clearRecentSearch: (id: string) => void;
}

const WeatherContext = createContext<WeatherContextValue | undefined>(undefined);

export function WeatherProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeoResult[]>([]);
  const [selectedCity, setSelectedCity] = useState<GeoResult | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentSearches, setRecentSearches] = useState<WeatherSearchRow[]>([]);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(() => getTimeOfDay());

  // Track the current time-of-day and re-evaluate every minute so the
  // background gradient transitions naturally as the day progresses.
  useEffect(() => {
    const tick = () => setTimeOfDay(getTimeOfDay());
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, []);

  // Load persisted recent searches on mount.
  useEffect(() => {
    let active = true;
    (async () => {
      const { data, error } = await supabase
        .from('weather_searches')
        .select('*')
        .order('searched_at', { ascending: false })
        .limit(8);
      if (!active) return;
      if (error) {
        console.warn('Could not load recent searches', error.message);
        return;
      }
      setRecentSearches((data as WeatherSearchRow[]) ?? []);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Debounced city search as the user types.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }
    let active = true;
    const handle = window.setTimeout(async () => {
      try {
        const results = await searchCities(q);
        if (active) setSuggestions(results);
      } catch (err) {
        if (active) setSuggestions([]);
        console.warn(err);
      }
    }, 350);
    return () => {
      active = false;
      window.clearTimeout(handle);
    };
  }, [query]);

  const loadWeather = useCallback(async (city: GeoResult) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWeather(city.latitude, city.longitude);
      setWeather(data);

      const label = describeWeatherCode(data.current.weatherCode);
      // Upsert this city into the recent searches table.
      const { error: upsertError } = await supabase
        .from('weather_searches')
        .upsert(
          {
            city_name: city.name,
            latitude: city.latitude,
            longitude: city.longitude,
            country: city.country,
            admin1: city.admin1 ?? null,
            timezone: city.timezone ?? data.timezone,
            last_weather_label: label,
            last_temperature: data.current.temperature,
            searched_at: new Date().toISOString(),
          },
          { onConflict: 'city_name,latitude,longitude' }
        );
      if (upsertError) {
        console.warn('Could not persist search', upsertError.message);
      }
      // Refresh recent searches list after upsert.
      const { data: rows } = await supabase
        .from('weather_searches')
        .select('*')
        .order('searched_at', { ascending: false })
        .limit(8);
      setRecentSearches((rows as WeatherSearchRow[]) ?? []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load weather';
      setError(message);
      setWeather(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const selectCity = useCallback(
    (city: GeoResult) => {
      setSelectedCity(city);
      setQuery('');
      setSuggestions([]);
      void loadWeather(city);
    },
    [loadWeather]
  );

  const refreshWeather = useCallback(() => {
    if (selectedCity) void loadWeather(selectedCity);
  }, [selectedCity, loadWeather]);

  const clearRecentSearch = useCallback(async (id: string) => {
    setRecentSearches((prev) => prev.filter((s) => s.id !== id));
    const { error: delError } = await supabase
      .from('weather_searches')
      .delete()
      .eq('id', id);
    if (delError) console.warn('Could not delete search', delError.message);
  }, []);

  const weatherDescription = weather
    ? describeWeatherCode(weather.current.weatherCode)
    : '';
  const weatherIconClass = weather
    ? weatherBootstrapIcon(weather.current.weatherCode, weather.current.isDay)
    : 'bi-cloud-fill';

  const value: WeatherContextValue = {
    query,
    setQuery,
    suggestions,
    selectedCity,
    weather,
    loading,
    error,
    recentSearches,
    timeOfDay,
    weatherDescription,
    weatherIconClass,
    selectCity,
    refreshWeather,
    clearRecentSearch,
  };

  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWeather(): WeatherContextValue {
  const ctx = useContext(WeatherContext);
  if (!ctx) throw new Error('useWeather must be used within a WeatherProvider');
  return ctx;
}
