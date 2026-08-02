import { useWeather } from '@/context/WeatherContext';
import {
  weatherBootstrapIcon,
  describeWeatherCode,
  formatDayShort,
} from '@/lib/weather';

export default function DailyForecast() {
  const { weather } = useWeather();
  if (!weather) return null;
  const days = weather.daily.slice(0, 6);
  if (days.length === 0) return null;

  const globalMax = Math.max(...days.map((d) => d.tempMax));
  const globalMin = Math.min(...days.map((d) => d.tempMin));
  const range = Math.max(1, globalMax - globalMin);

  return (
    <div className="card bg-white bg-opacity-75 border-0 shadow-lg rounded-4">
      <div className="card-body p-4">
        <h5 className="fw-bold mb-3">
          <i className="bi bi-calendar-week me-2 text-primary" />
          6-Day Forecast
        </h5>
        <ul className="list-group list-group-flush">
          {days.map((d, idx) => {
            const minPct = ((d.tempMin - globalMin) / range) * 100;
            const widthPct = ((d.tempMax - d.tempMin) / range) * 100;
            return (
              <li
                key={d.date}
                className="list-group-item d-flex align-items-center bg-transparent px-0"
              >
                <div className="fw-semibold" style={{ width: 64 }}>
                  {idx === 0 ? 'Today' : formatDayShort(d.date)}
                </div>
                <i
                  className={`bi ${weatherBootstrapIcon(d.weatherCode)} fs-4 text-primary mx-3`}
                  title={describeWeatherCode(d.weatherCode)}
                />
                <div className="d-none d-sm-block text-muted small flex-grow-1">
                  {describeWeatherCode(d.weatherCode)}
                </div>
                <div className="d-flex align-items-center ms-auto" style={{ minWidth: 140 }}>
                  <span className="text-muted small">{Math.round(d.tempMin)}°</span>
                  <div className="flex-grow-1 mx-2" style={{ height: 6 }}>
                    <div
                      className="rounded-pill"
                      style={{
                        height: 6,
                        marginLeft: `${minPct}%`,
                        width: `${Math.max(widthPct, 8)}%`,
                        background:
                          'linear-gradient(90deg, #4dabf7 0%, #ffd43b 50%, #ff6b6b 100%)',
                      }}
                    />
                  </div>
                  <span className="fw-semibold small">{Math.round(d.tempMax)}°</span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
