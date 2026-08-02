import { useWeather } from '@/context/WeatherContext';
import type { WeatherSearchRow } from '@/lib/supabase';

export default function RecentSearches() {
  const { recentSearches, selectCity, clearRecentSearch } = useWeather();

  if (recentSearches.length === 0) return null;

  const handlePick = (s: WeatherSearchRow) => {
    selectCity({
      id: 0,
      name: s.city_name,
      latitude: s.latitude,
      longitude: s.longitude,
      country: s.country ?? '',
      admin1: s.admin1 ?? undefined,
      timezone: s.timezone ?? undefined,
    });
  };

  return (
    <div className="card bg-white bg-opacity-75 border-0 shadow-lg rounded-4">
      <div className="card-body p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold mb-0">
            <i className="bi bi-clock-history me-2 text-primary" />
            Recent Searches
          </h5>
        </div>
        <div className="d-flex flex-wrap gap-2">
          {recentSearches.map((s) => (
            <div
              key={s.id}
              className="d-flex align-items-center bg-light bg-opacity-50 rounded-pill ps-3 pe-2 py-1"
            >
              <button
                className="btn btn-link text-decoration-none p-0 me-2 text-dark fw-semibold"
                onClick={() => handlePick(s)}
                title={`Show weather for ${s.city_name}`}
              >
                <i className="bi bi-geo-alt-fill text-primary me-1" />
                {s.city_name}
                {s.last_temperature != null && (
                  <span className="text-muted ms-2">{Math.round(s.last_temperature)}°</span>
                )}
              </button>
              {s.last_weather_label && (
                <span className="text-muted small me-2 d-none d-md-inline">
                  {s.last_weather_label}
                </span>
              )}
              <button
                className="btn btn-sm btn-link text-muted p-0 lh-1"
                onClick={() => clearRecentSearch(s.id)}
                title="Remove"
                aria-label={`Remove ${s.city_name}`}
              >
                <i className="bi bi-x-circle" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
