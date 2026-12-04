import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  SlidersHorizontal,
  X,
  Calendar,
  ArrowUpDown,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';
import { useVehicle } from '../context/VehicleContext';
import VehicleCard from '../components/VehicleCard';
import Reveal from '../components/Reveal';
import './Vehicles.css';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating-desc', label: 'Highest Rated' },
  { value: 'name-asc', label: 'Name: A to Z' },
];

const Vehicles = () => {
  const { vehicles: allVehicles, loading, error, refreshVehicles } = useVehicle();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchTerm, setSearchTerm] = useState('');
  const selectedDate = searchParams.get('date') || '';
  const urlCategory = searchParams.get('category') || '';
  const [prevUrlCategory, setPrevUrlCategory] = useState(urlCategory);
  const [dateFilteredVehicles, setDateFilteredVehicles] = useState(null);
  const [dateLoading, setDateLoading] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [filters, setFilters] = useState({
    categories: urlCategory ? [urlCategory] : [],
    transmissions: [],
    seats: [],
  });

  if (urlCategory !== prevUrlCategory) {
    setPrevUrlCategory(urlCategory);
    if (urlCategory) {
      setFilters((prev) => ({
        ...prev,
        categories: [urlCategory],
      }));
    }
  }

  const hadDateRef = useRef(Boolean(selectedDate));
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  // Fetch vehicles available on the selected pickup date
  useEffect(() => {
    let cancelled = false;

    const loadDateVehicles = async () => {
      if (!selectedDate) {
        setDateFilteredVehicles(null);
        if (hadDateRef.current) {
          hadDateRef.current = false;
          await refreshVehicles();
        }
        return;
      }

      hadDateRef.current = true;
      setDateLoading(true);
      try {
        const res = await refreshVehicles({ pickupDate: `${selectedDate}T10:00:00` });
        if (!cancelled && Array.isArray(res)) {
          setDateFilteredVehicles(res);
        }
      } catch {
        if (!cancelled) {
          setDateFilteredVehicles(null);
        }
      } finally {
        if (!cancelled) {
          setDateLoading(false);
        }
      }
    };

    loadDateVehicles();
    return () => {
      cancelled = true;
    };
  }, [selectedDate, refreshVehicles]);

  const sourceVehicles = dateFilteredVehicles || allVehicles;

  const categories = useMemo(
    () =>
      Array.from(new Set(sourceVehicles.map((v) => v.category).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [sourceVehicles]
  );

  const transmissions = useMemo(
    () =>
      Array.from(new Set(sourceVehicles.map((v) => v.transmission).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [sourceVehicles]
  );

  const seatOptions = useMemo(
    () =>
      Array.from(new Set(sourceVehicles.map((v) => Number(v.seats)).filter(Boolean))).sort(
        (a, b) => a - b
      ),
    [sourceVehicles]
  );

  const updateDateParam = (nextDate) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextDate) {
      nextParams.set('date', nextDate);
    } else {
      nextParams.delete('date');
    }
    setSearchParams(nextParams);
  };

  const toggleFilter = (group, value) => {
    setFilters((prev) => {
      const current = prev[group];
      const nextGroup = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];

      if (group === 'categories') {
        const nextParams = new URLSearchParams(searchParams);
        if (nextGroup.length === 1) {
          nextParams.set('category', nextGroup[0]);
        } else {
          nextParams.delete('category');
        }
        setSearchParams(nextParams);
      }

      return { ...prev, [group]: nextGroup };
    });
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    setSortBy('featured');
    setFilters({ categories: [], transmissions: [], seats: [] });
    setSearchParams({});
  };

  const filteredVehicles = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const matched = sourceVehicles.filter((vehicle) => {
      if (query) {
        const haystack = [
          vehicle.name,
          vehicle.category,
          vehicle.description,
          vehicle.transmission,
          vehicle.fuelType,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(query)) return false;
      }

      if (filters.categories.length > 0 && !filters.categories.includes(vehicle.category)) {
        return false;
      }

      if (
        filters.transmissions.length > 0 &&
        !filters.transmissions.includes(vehicle.transmission)
      ) {
        return false;
      }

      if (filters.seats.length > 0 && !filters.seats.includes(Number(vehicle.seats))) {
        return false;
      }

      return true;
    });

    if (sortBy === 'featured') {
      return matched;
    }

    return [...matched].sort((a, b) => {
      const priceA = Number(a.promotionalPrice || a.pricePerDay || 0);
      const priceB = Number(b.promotionalPrice || b.pricePerDay || 0);

      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'rating-desc') {
        return Number(b.averageRating || 0) - Number(a.averageRating || 0);
      }
      if (sortBy === 'name-asc') {
        return (a.name || '').localeCompare(b.name || '');
      }
      return 0;
    });
  }, [sourceVehicles, searchTerm, filters, sortBy]);

  const activeFilterCount =
    filters.categories.length +
    filters.transmissions.length +
    filters.seats.length +
    (selectedDate ? 1 : 0) +
    (searchTerm.trim() ? 1 : 0);

  const renderFilterGroups = () => (
    <div className="filter-groups">
      <div className="filter-group">
        <div className="filter-group-head">
          <label htmlFor="fleet-pickup-date" className="filter-group-title">
            Pickup Date
          </label>
          {selectedDate && (
            <button
              type="button"
              className="filter-clear-link"
              onClick={() => updateDateParam('')}
            >
              Clear
            </button>
          )}
        </div>
        <div className="filter-date-wrap">
          <Calendar size={15} className="filter-date-icon" aria-hidden="true" />
          <input
            id="fleet-pickup-date"
            type="date"
            className="form-input filter-date-input"
            min={todayStr}
            value={selectedDate}
            onChange={(e) => updateDateParam(e.target.value)}
          />
        </div>
      </div>

      {categories.length > 0 && (
        <div className="filter-group">
          <span className="filter-group-title">Category</span>
          <div className="filter-options-list">
            {categories.map((category) => {
              const checked = filters.categories.includes(category);
              return (
                <label
                  key={category}
                  className={`filter-check-row ${checked ? 'is-active' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleFilter('categories', category)}
                  />
                  <span>{category}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {transmissions.length > 0 && (
        <div className="filter-group">
          <span className="filter-group-title">Transmission</span>
          <div className="filter-options-list">
            {transmissions.map((transmission) => {
              const checked = filters.transmissions.includes(transmission);
              return (
                <label
                  key={transmission}
                  className={`filter-check-row ${checked ? 'is-active' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleFilter('transmissions', transmission)}
                  />
                  <span>{transmission}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {seatOptions.length > 0 && (
        <div className="filter-group">
          <span className="filter-group-title">Seating Capacity</span>
          <div className="filter-seat-grid">
            {seatOptions.map((seats) => {
              const checked = filters.seats.includes(seats);
              return (
                <button
                  key={seats}
                  type="button"
                  className={`filter-seat-pill ${checked ? 'is-active' : ''}`}
                  onClick={() => toggleFilter('seats', seats)}
                  aria-pressed={checked}
                >
                  {seats} Seats
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="vehicles-page">
      <section className="vehicles-header">
        <div className="container vehicles-header-inner">
          <Reveal className="vehicles-header-copy">
            <h1 className="heading-lg">
              The DriveFlow <span className="heading-editorial">Fleet</span>
            </h1>
            <p className="vehicles-intro">
              Every machine in our garage is curated for poise, reliability, and clear daily USD
              rates. Filter by pickup date, category, or cabin configuration to find your drive.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="vehicles-header-meta">
            <div className="vehicles-count-box">
              <span className="tech-text vehicles-count-label">Available Selection</span>
              <span className="vehicles-count-value">
                {loading || dateLoading
                  ? '—'
                  : `${filteredVehicles.length} of ${sourceVehicles.length}`}
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="vehicles-catalog-section">
        <div className="container vehicles-layout">
          <aside className="vehicles-sidebar" aria-label="Fleet filters">
            <div className="sidebar-top">
              <h2 className="sidebar-heading">Filter Fleet</h2>
              {activeFilterCount > 0 && (
                <button type="button" className="filter-reset-btn" onClick={clearAllFilters}>
                  <RotateCcw size={13} />
                  Reset ({activeFilterCount})
                </button>
              )}
            </div>
            {renderFilterGroups()}
          </aside>

          <div className="vehicles-main">
            <div className="vehicles-toolbar">
              <div className="vehicles-search-wrap">
                <Search size={17} className="vehicles-search-icon" aria-hidden="true" />
                <input
                  type="text"
                  className="form-input vehicles-search-input"
                  placeholder="Search by model, category, or fuel type..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  aria-label="Search fleet vehicles"
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="vehicles-search-clear"
                    onClick={() => setSearchTerm('')}
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <div className="vehicles-toolbar-actions">
                <div className="vehicles-sort-wrap">
                  <ArrowUpDown size={15} className="vehicles-sort-icon" aria-hidden="true" />
                  <select
                    className="form-input vehicles-sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    aria-label="Sort vehicles"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  className="btn-outline vehicles-mobile-filter-btn"
                  onClick={() => setShowMobileFilters(true)}
                >
                  <SlidersHorizontal size={16} />
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="mobile-filter-count">{activeFilterCount}</span>
                  )}
                </button>
              </div>
            </div>

            {activeFilterCount > 0 && (
              <div className="active-filters-bar" aria-label="Active filters">
                {selectedDate && (
                  <button
                    type="button"
                    className="active-filter-chip"
                    onClick={() => updateDateParam('')}
                  >
                    <span>Date: {selectedDate}</span>
                    <X size={13} />
                  </button>
                )}
                {filters.categories.map((cat) => (
                  <button
                    key={`cat-${cat}`}
                    type="button"
                    className="active-filter-chip"
                    onClick={() => toggleFilter('categories', cat)}
                  >
                    <span>{cat}</span>
                    <X size={13} />
                  </button>
                ))}
                {filters.transmissions.map((tx) => (
                  <button
                    key={`tx-${tx}`}
                    type="button"
                    className="active-filter-chip"
                    onClick={() => toggleFilter('transmissions', tx)}
                  >
                    <span>{tx}</span>
                    <X size={13} />
                  </button>
                ))}
                {filters.seats.map((seat) => (
                  <button
                    key={`seat-${seat}`}
                    type="button"
                    className="active-filter-chip"
                    onClick={() => toggleFilter('seats', seat)}
                  >
                    <span>{seat} Seats</span>
                    <X size={13} />
                  </button>
                ))}
                {searchTerm.trim() && (
                  <button
                    type="button"
                    className="active-filter-chip"
                    onClick={() => setSearchTerm('')}
                  >
                    <span>&ldquo;{searchTerm.trim()}&rdquo;</span>
                    <X size={13} />
                  </button>
                )}
              </div>
            )}

            {error && !loading && !dateLoading ? (
              <div className="fleet-state-card">
                <AlertCircle size={28} strokeWidth={1.5} />
                <h2 className="heading-sm">Unable to load fleet</h2>
                <p>{error}</p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => refreshVehicles()}
                >
                  Retry Connection
                </button>
              </div>
            ) : loading || dateLoading ? (
              <div className="vehicles-skeleton-grid" aria-busy="true" aria-label="Loading fleet">
                {[0, 1, 2, 3].map((item) => (
                  <div key={item} className="vehicle-skeleton-card">
                    <div className="vehicle-skeleton-media" />
                    <div className="vehicle-skeleton-body">
                      <div className="skeleton-line skeleton-line-short" />
                      <div className="skeleton-line skeleton-line-title" />
                      <div className="skeleton-line skeleton-line-meta" />
                      <div className="skeleton-line skeleton-line-actions" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredVehicles.length === 0 ? (
              <div className="fleet-state-card">
                <h2 className="heading-sm">No matching vehicles found</h2>
                <p>
                  No vehicles match your active filter combination. Adjust your criteria or clear
                  filters to browse the full fleet.
                </p>
                <button type="button" className="btn-primary" onClick={clearAllFilters}>
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="vehicles-grid">
                {filteredVehicles.map((vehicle, index) => (
                  <Reveal key={vehicle.id} delay={Math.min(index * 0.05, 0.25)}>
                    <VehicleCard vehicle={vehicle} />
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {showMobileFilters && (
        <div className="mobile-filters-overlay" role="dialog" aria-modal="true" aria-label="Filter Fleet">
          <button
            type="button"
            className="mobile-filters-backdrop"
            onClick={() => setShowMobileFilters(false)}
            aria-label="Close filters"
          />
          <div className="mobile-filters-drawer">
            <div className="mobile-drawer-head">
              <h2 className="sidebar-heading">Filter Fleet</h2>
              <button
                type="button"
                className="mobile-drawer-close"
                onClick={() => setShowMobileFilters(false)}
                aria-label="Close filter drawer"
              >
                <X size={20} />
              </button>
            </div>
            <div className="mobile-drawer-body">{renderFilterGroups()}</div>
            <div className="mobile-drawer-footer">
              <button type="button" className="btn-outline" onClick={clearAllFilters}>
                Reset All
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setShowMobileFilters(false)}
              >
                Show {filteredVehicles.length} Vehicles
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Vehicles;
