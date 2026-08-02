import { WeatherProvider, useWeather } from '@/context/WeatherContext';
import { timeOfDayLabel, type TimeOfDay } from '@/lib/weather';
import SearchBar from '@/components/SearchBar';
import CurrentWeather from '@/components/CurrentWeather';
import HourlyForecast from '@/components/HourlyForecast';
import DailyForecast from '@/components/DailyForecast';
import RecentSearches from '@/components/RecentSearches';

const BG_CLASS: Record<TimeOfDay, string> = {
  morning: 'app-bg-morning',
  afternoon: 'app-bg-afternoon',
  evening: 'app-bg-evening',
  night: 'app-bg-night',
};

function TimeBadge() {
  const { timeOfDay } = useWeather();
  const icon =
    timeOfDay === 'morning'
      ? 'bi-sunrise-fill'
      : timeOfDay === 'afternoon'
        ? 'bi-sun-fill'
        : timeOfDay === 'evening'
          ? 'bi-sunset-fill'
          : 'bi-moon-stars-fill';
  return (
    <span className="badge bg-white bg-opacity-75 text-dark rounded-pill px-3 py-2 shadow-sm">
      <i className={`bi ${icon} me-2`} />
      {timeOfDayLabel(timeOfDay)}
    </span>
  );
}

function WeatherDashboard() {
  const { timeOfDay } = useWeather();
  return (
    <div className={`app-bg ${BG_CLASS[timeOfDay]} min-vh-100`}>
      <div className="container py-4 py-md-5">
        <header className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
          <div className="d-flex align-items-center">
            <i className="bi bi-cloud-sun-fill text-white fs-1 me-2 drop-shadow" />
            <h1 className="h3 fw-bold text-white mb-0">SkyCast Weather</h1>
          </div>
          <TimeBadge />
        </header>

        <div className="row justify-content-center mb-4">
          <div className="col-12 col-lg-7">
            <SearchBar />
          </div>
        </div>

        <div className="row g-4">
          <div className="col-12 col-lg-7">
            <CurrentWeather />
          </div>
          <div className="col-12 col-lg-5">
            <RecentSearches />
            <div className="mt-4">
              <HourlyForecast />
            </div>
          </div>
          <div className="col-12">
            <DailyForecast />
          </div>
        </div>

        <footer className="text-center text-white text-opacity-75 small mt-5">
          <p className="mb-0">
            Weather data by Open-Meteo &middot; Built with React, Bootstrap &amp; Supabase
          </p>
        </footer>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <WeatherProvider>
      <WeatherDashboard />
    </WeatherProvider>
  );
}
