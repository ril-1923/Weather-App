import { useState, useRef, useEffect } from 'react';
import { useWeather } from '@/context/WeatherContext';
import type { GeoResult } from '@/lib/weather';

function locationLabel(city: GeoResult): string {
  const parts = [city.name];
  if (city.admin1 && city.admin1 !== city.name) parts.push(city.admin1);
  if (city.country) parts.push(city.country);
  return parts.join(', ');
}

export default function SearchBar() {
  const { query, setQuery, suggestions, selectCity } = useWeather();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const showList = open && suggestions.length > 0;

  return (
    <div className="position-relative" ref={wrapRef}>
      <div className="input-group input-group-lg">
        <span className="input-group-text bg-white bg-opacity-75 border-0">
          <i className="bi bi-search text-secondary" />
        </span>
        <input
          type="text"
          className="form-control form-control-lg bg-white bg-opacity-75 border-0 shadow-sm"
          placeholder="Search a city..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          aria-label="Search for a city"
        />
        {query && (
          <button
            className="btn btn-light bg-white bg-opacity-75 border-0"
            type="button"
            onClick={() => {
              setQuery('');
            }}
            aria-label="Clear search"
          >
            <i className="bi bi-x-lg" />
          </button>
        )}
      </div>

      {showList && (
        <ul
          className="list-group position-absolute w-100 shadow rounded-3 mt-1"
          style={{ zIndex: 1000 }}
        >
          {suggestions.map((city) => (
            <li
              key={`${city.id}-${city.latitude}-${city.longitude}`}
              className="list-group-item list-group-item-action d-flex align-items-center"
              style={{ cursor: 'pointer' }}
              onClick={() => {
                selectCity(city);
                setOpen(false);
              }}
            >
              <i className="bi bi-geo-alt-fill text-primary me-3" />
              <div>
                <div className="fw-semibold">{city.name}</div>
                <div className="text-muted small">{locationLabel(city)}</div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
