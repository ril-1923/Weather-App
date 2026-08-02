import { useWeather } from '@/context/WeatherContext';
import { weatherBootstrapIcon, describeWeatherCode } from '@/lib/weather';

export default function CurrentWeather() {
  const { weather, selectedCity, weatherIconClass, loading, error, refreshWeather } =
    useWeather();

  if (loading && !weather) {
    return (
      <div className="card bg-white bg-opacity-75 border-0 shadow-lg rounded-4 p-5 text-center">
        <div className="spinner-border text-primary" role="status" />
        <p className="mt-3 mb-0 text-muted">Loading weather...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card bg-white bg-opacity-75 border-0 shadow-lg rounded-4 p-4 text-center text-danger">
        <i className="bi bi-exclamation-triangle-fill fs-1" />
        <p className="mt-3 mb-2 fw-semibold">{error}</p>
        <button className="btn btn-outline-danger" onClick={refreshWeather}>
          <i className="bi bi-arrow-clockwise me-2" />
          Try again
        </button>
      </div>
    );
  }

  if (!weather) {
    return (
      <div className="card bg-white bg-opacity-75 border-0 shadow-lg rounded-4 p-5 text-center text-muted">
        <i className="bi bi-cloud-fill display-1" />
        <h4 className="mt-3">Search for a city to see the weather</h4>
        <p className="mb-0">Try London, Tokyo, or your hometown.</p>
      </div>
    );
  }

  const { current } = weather;
  const subtitle = [selectedCity?.admin1, selectedCity?.country]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="card bg-white bg-opacity-75 border-0 shadow-lg rounded-4 overflow-hidden">
      <div className="card-body p-4 p-md-5">
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <h2 className="fw-bold mb-1">{selectedCity?.name}</h2>
            {subtitle && <p className="text-muted mb-0">{subtitle}</p>}
          </div>
          <button
            className="btn btn-sm btn-light border-0 shadow-sm"
            onClick={refreshWeather}
            title="Refresh"
            disabled={loading}
          >
            <i className={`bi bi-arrow-clockwise ${loading ? 'spin' : ''}`} />
          </button>
        </div>

        <div className="d-flex align-items-center my-4">
          <i className={`bi ${weatherIconClass} display-1 text-primary me-4`} />
          <div>
            <div className="display-3 fw-bold lh-1">
              {Math.round(current.temperature)}°C
            </div>
            <div className="text-muted">{describeWeatherCode(current.weatherCode)}</div>
          </div>
        </div>

        <div className="row text-center g-3">
          <div className="col-6 col-md-3">
            <div className="p-3 rounded-3 bg-light bg-opacity-50">
              <i className="bi bi-thermometer-half text-warning d-block fs-4" />
              <div className="fw-semibold mt-1">{Math.round(current.apparentTemperature)}°C</div>
              <div className="text-muted small">Feels like</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="p-3 rounded-3 bg-light bg-opacity-50">
              <i className="bi bi-droplet-half text-info d-block fs-4" />
              <div className="fw-semibold mt-1">{current.humidity}%</div>
              <div className="text-muted small">Humidity</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="p-3 rounded-3 bg-light bg-opacity-50">
              <i className="bi bi-wind text-secondary d-block fs-4" />
              <div className="fw-semibold mt-1">{Math.round(current.windSpeed)} km/h</div>
              <div className="text-muted small">Wind</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="p-3 rounded-3 bg-light bg-opacity-50">
              <i
                className={`bi ${
                  current.isDay ? 'bi-sun text-warning' : 'bi-moon-stars text-primary'
                } d-block fs-4`}
              />
              <div className="fw-semibold mt-1">{current.isDay ? 'Daytime' : 'Night'}</div>
              <div className="text-muted small">Currently</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
