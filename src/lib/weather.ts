// Weather helpers built around the free Open-Meteo APIs (no API key required).
// Geocoding: https://open-meteo.com/en/docs/geocoding-api
// Forecast:  https://open-meteo.com/en/docs

export interface GeoResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
  timezone?: string;
}

export interface CurrentWeather {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  isDay: boolean;
  time: string;
}

export interface DailyForecast {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  sunrise: string;
  sunset: string;
}

export interface HourlyPoint {
  time: string;
  temperature: number;
  weatherCode: number;
  precipitationProbability: number;
}

export interface WeatherData {
  current: CurrentWeather;
  daily: DailyForecast[];
  hourly: HourlyPoint[];
  timezone: string;
}

export interface WeatherError {
  error: string;
}

export async function searchCities(query: string): Promise<GeoResult[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    q
  )}&count=6&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Geocoding failed (${res.status})`);
  const data = await res.json();
  if (!data || !Array.isArray(data.results)) return [];
  return data.results as GeoResult[];
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m',
    hourly: 'temperature_2m,weather_code,precipitation_probability',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset',
    timezone: 'auto',
    forecast_days: '6',
  });
  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Weather request failed (${res.status})`);
  const data = await res.json();

  const current: CurrentWeather = {
    temperature: data.current.temperature_2m,
    apparentTemperature: data.current.apparent_temperature,
    humidity: data.current.relative_humidity_2m,
    windSpeed: data.current.wind_speed_10m,
    weatherCode: data.current.weather_code,
    isDay: data.current.is_day === 1,
    time: data.current.time,
  };

  const daily: DailyForecast[] = (data.daily.time as string[]).map((date, i) => ({
    date,
    weatherCode: data.daily.weather_code[i],
    tempMax: data.daily.temperature_2m_max[i],
    tempMin: data.daily.temperature_2m_min[i],
    sunrise: data.daily.sunrise[i],
    sunset: data.daily.sunset[i],
  }));

  // Slice the next 24 hourly points starting from the current hour.
  const allHourly = (data.hourly.time as string[]).map((time, i) => ({
    time,
    temperature: data.hourly.temperature_2m[i],
    weatherCode: data.hourly.weather_code[i],
    precipitationProbability: data.hourly.precipitation_probability?.[i] ?? 0,
  }));
  const nowIso = data.current.time as string;
  const startIdx = Math.max(
    0,
    allHourly.findIndex((h) => h.time >= nowIso)
  );
  const hourly = allHourly.slice(startIdx, startIdx + 24);

  return { current, daily, hourly, timezone: data.timezone };
}

// WMO weather interpretation codes — see Open-Meteo docs.
export function describeWeatherCode(code: number): string {
  const map: Record<number, string> = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    56: 'Light freezing drizzle',
    57: 'Dense freezing drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    66: 'Light freezing rain',
    67: 'Heavy freezing rain',
    71: 'Slight snow',
    73: 'Moderate snow',
    75: 'Heavy snow',
    77: 'Snow grains',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with slight hail',
    99: 'Thunderstorm with heavy hail',
  };
  return map[code] ?? 'Unknown';
}

export function weatherBootstrapIcon(code: number, isDay = true): string {
  if (code === 0 || code === 1) return isDay ? 'bi-sun-fill' : 'bi-moon-stars-fill';
  if (code === 2) return isDay ? 'bi-cloud-sun-fill' : 'bi-cloud-moon-fill';
  if (code === 3) return 'bi-cloud-fill';
  if (code === 45 || code === 48) return 'bi-cloud-fog-fill';
  if (code >= 51 && code <= 57) return 'bi-cloud-drizzle-fill';
  if (code >= 61 && code <= 67) return 'bi-cloud-rain-fill';
  if (code >= 71 && code <= 77) return 'bi-snow';
  if (code >= 80 && code <= 82) return 'bi-cloud-rain-heavy-fill';
  if (code >= 85 && code <= 86) return 'bi-cloud-snow-fill';
  if (code >= 95) return 'bi-cloud-lightning-rain-fill';
  return 'bi-cloud-fill';
}

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

export function getTimeOfDay(date = new Date()): TimeOfDay {
  const h = date.getHours();
  if (h >= 5 && h < 12) return 'morning';
  if (h >= 12 && h < 17) return 'afternoon';
  if (h >= 17 && h < 20) return 'evening';
  return 'night';
}

export function timeOfDayLabel(tod: TimeOfDay): string {
  switch (tod) {
    case 'morning':
      return 'Morning';
    case 'afternoon':
      return 'Afternoon';
    case 'evening':
      return 'Evening';
    case 'night':
      return 'Night';
  }
}

export function formatHour(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function formatDayShort(iso: string): string {
  const d = new Date(iso + 'T00:00');
  return d.toLocaleDateString([], { weekday: 'short' });
}
