import { useWeather } from '@/context/WeatherContext';
import {
  weatherBootstrapIcon,
  describeWeatherCode,
  formatHour,
} from '@/lib/weather';

export default function HourlyForecast() {
  const { weather } = useWeather();
  if (!weather) return null;
  const hours = weather.hourly.slice(0, 12);
  if (hours.length === 0) return null;

  return (
    <div className="card bg-white bg-opacity-75 border-0 shadow-lg rounded-4">
      <div className="card-body p-4">
        <h5 className="fw-bold mb-3">
          <i className="bi bi-clock-history me-2 text-primary" />
          Next 12 Hours
        </h5>
        <div className="d-flex overflow-auto gap-2 pb-2">
          {hours.map((h, idx) => {
            const isDay = weather.current.isDay;
            return (
              <div
                key={h.time}
                className="text-center px-3 py-2 rounded-3 bg-light bg-opacity-50 flex-shrink-0"
                style={{ minWidth: 80 }}
              >
                <div className="text-muted small fw-semibold">
                  {idx === 0 ? 'Now' : formatHour(h.time)}
                </div>
                <i
                  className={`bi ${weatherBootstrapIcon(
                    h.weatherCode,
                    isDay
                  )} fs-3 text-primary my-1 d-block`}
                  title={describeWeatherCode(h.weatherCode)}
                />
                <div className="fw-bold">{Math.round(h.temperature)}°</div>
                <div className="text-info small">
                  <i className="bi bi-droplet" /> {h.precipitationProbability}%
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
