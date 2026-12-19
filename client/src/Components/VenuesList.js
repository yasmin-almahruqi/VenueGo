import { useMemo, useState } from 'react';
import { Button, Input, Label } from 'reactstrap';
import VenueCard from './VenueCard';

// Link of a Pexels photo (free to use, https://www.pexels.com/license/), 800 px wide so the page loads fast
const pexels = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=800`;

// Sample venues (the same venues as the Figma design) with real photos of similar rooms.
// In Course Project 2 they will come from MongoDB, added by venue owners and approved by the Admin.
// bookedDates: days that are already booked (used by the Date filter)
export const SAMPLE_VENUES = [
  { id: 'v1', name: 'Al Noor Meeting Room', type: 'Meeting', area: 'Al Khuwair', city: 'Muscat', capacity: 20, price: 15, rating: 4.8, verified: true, photo: pexels(260689), bookedDates: ['2026-12-24', '2026-12-31'] },
  { id: 'v2', name: 'Al Najah Study Room', type: 'Study', area: 'Al Khoudh', city: 'Seeb', capacity: 8, price: 3, rating: 4.6, verified: true, photo: pexels(38452124), bookedDates: ['2026-12-22'] },
  { id: 'v3', name: 'Grand Pearl Wedding Hall', type: 'Wedding', area: 'Al Mawaleh', city: 'Seeb', capacity: 400, price: 450, rating: 4.9, verified: true, photo: pexels(36028895), bookedDates: ['2026-12-25', '2027-01-01'] },
  { id: 'v4', name: 'Sky Training Center', type: 'Training', area: 'Ruwi', city: 'Muscat', capacity: 35, price: 40, rating: 4.5, verified: true, photo: pexels(5869263), bookedDates: [] },
  { id: 'v5', name: 'Horizon Conference Hall', type: 'Conference', area: 'Qurum', city: 'Muscat', capacity: 150, price: 120, rating: 4.7, verified: true, photo: pexels(16859956), bookedDates: ['2026-12-28'] },
  { id: 'v6', name: 'Bright Minds Lecture Room', type: 'Lecture', area: 'Al Hail', city: 'Seeb', capacity: 60, price: 25, rating: 4.4, verified: true, photo: pexels(36834057), bookedDates: [] },
  { id: 'v7', name: 'Al Nahda Celebration Hall', type: 'Wedding', area: 'Al Amerat', city: 'Muscat', capacity: 250, price: 300, rating: 4.6, verified: true, photo: pexels(14646749), bookedDates: ['2026-12-26'] },
];

// Venue types of VenueGo (the chips at the top and the "Venue type" filter)
export const VENUE_TYPES = ['Study', 'Meeting', 'Conference', 'Training', 'Lecture', 'Wedding'];
const TYPE_LABELS = {
  Study: 'Study room',
  Meeting: 'Meeting room',
  Conference: 'Conference hall',
  Training: 'Training room',
  Lecture: 'Lecture room',
  Wedding: 'Wedding hall',
};
const CAPACITY_OPTIONS = [0, 10, 20, 50, 100, 200];

const emptyFilters = { type: '', location: '', capacity: 0, maxPrice: '', date: '' };

// Keeps only the venues that match the chosen type, search text and filters
export function filterVenues(venues, { type, search, location, capacity, maxPrice, date }) {
  const text = search.trim().toLowerCase();
  const place = location.trim().toLowerCase();
  return venues.filter((venue) => {
    if (type && venue.type !== type) return false;
    if (text && !venue.name.toLowerCase().includes(text) && !venue.area.toLowerCase().includes(text)) return false;
    if (place && !`${venue.area} ${venue.city}`.toLowerCase().includes(place)) return false;
    if (capacity && venue.capacity < capacity) return false;
    if (maxPrice !== '' && venue.price > Number(maxPrice)) return false;
    if (date && venue.bookedDates?.includes(date)) return false;
    return true;
  });
}

// S-03 Venues list: the first page of the Customer after login (Figure 5.6)
// Only verified (Admin approved) venues are shown
function VenuesList({ venues = SAMPLE_VENUES.filter((venue) => venue.verified) }) {
  const [search, setSearch] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(0);

  // "draft" is what the customer types in the Filters box, "applied" is used after clicking Apply
  const [draft, setDraft] = useState(emptyFilters);
  const [applied, setApplied] = useState(emptyFilters);

  // Autocomplete: up to 5 venue names that contain the typed text
  const suggestions = useMemo(() => {
    const text = search.trim().toLowerCase();
    if (!text) return [];
    return venues.filter((venue) => venue.name.toLowerCase().includes(text)).slice(0, 5);
  }, [search, venues]);

  const shownVenues = filterVenues(venues, { ...applied, search });

  // A chip changes the venue type at once (and the Venue type filter shows the same type)
  const chooseType = (type) => {
    setDraft((old) => ({ ...old, type }));
    setApplied((old) => ({ ...old, type }));
  };

  const chooseSuggestion = (name) => {
    setSearch(name);
    setShowSuggestions(false);
  };

  // Arrow keys move in the suggestion list, Enter chooses, Escape closes it
  const handleSearchKey = (event) => {
    if (!showSuggestions || suggestions.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveSuggestion((i) => (i + 1) % suggestions.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveSuggestion((i) => (i - 1 + suggestions.length) % suggestions.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      chooseSuggestion(suggestions[activeSuggestion].name);
    } else if (event.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const changeDraft = (field) => (event) => setDraft({ ...draft, [field]: event.target.value });

  const applyFilters = (event) => {
    event.preventDefault();
    setApplied({ ...draft, capacity: Number(draft.capacity) });
  };

  const clearAll = () => {
    setDraft(emptyFilters);
    setApplied(emptyFilters);
    setSearch('');
  };

  return (
    <>
      <h1 className="page-title">Venues</h1>

      {/* Category chips */}
      <div className="chips" role="group" aria-label="Venue categories">
        {['', ...VENUE_TYPES].map((type) => (
          <button
            key={type || 'All'}
            type="button"
            className={`chip ${applied.type === type ? 'active' : ''}`}
            aria-pressed={applied.type === type}
            onClick={() => chooseType(type)}
          >
            {type || 'All'}
          </button>
        ))}
      </div>

      {/* Search with autocomplete suggestions */}
      <div className="search-box">
        <Label for="venue-search">Search</Label>
        <Input
          id="venue-search"
          type="search"
          placeholder="Search by venue name or area"
          autoComplete="off"
          value={search}
          role="combobox"
          aria-expanded={showSuggestions && suggestions.length > 0}
          aria-controls="venue-suggestions"
          onChange={(event) => {
            setSearch(event.target.value);
            setShowSuggestions(true);
            setActiveSuggestion(0);
          }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
          onKeyDown={handleSearchKey}
        />
        {showSuggestions && suggestions.length > 0 && (
          <ul id="venue-suggestions" className="suggestions vg-card" role="listbox">
            {suggestions.map((venue, i) => (
              <li
                key={venue.id}
                role="option"
                aria-selected={i === activeSuggestion}
                className={i === activeSuggestion ? 'active' : ''}
                onMouseEnter={() => setActiveSuggestion(i)}
                onMouseDown={() => chooseSuggestion(venue.name)}
              >
                {venue.name}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="venues-layout">
        {/* Filters */}
        <form className="filters vg-card" onSubmit={applyFilters}>
          <h2 className="filters-title">Filters</h2>

          <Label for="filter-type">Venue type</Label>
          <Input id="filter-type" type="select" value={draft.type} onChange={changeDraft('type')}>
            <option value="">All types</option>
            {VENUE_TYPES.map((type) => (
              <option key={type} value={type}>
                {TYPE_LABELS[type]}
              </option>
            ))}
          </Input>

          <Label for="filter-location">Location</Label>
          <Input id="filter-location" placeholder="e.g. Muscat" value={draft.location} onChange={changeDraft('location')} />

          <Label for="filter-capacity">Capacity</Label>
          <Input id="filter-capacity" type="select" value={draft.capacity} onChange={changeDraft('capacity')}>
            {CAPACITY_OPTIONS.map((number) => (
              <option key={number} value={number}>
                {number ? `${number}+` : 'Any size'}
              </option>
            ))}
          </Input>

          <Label for="filter-price">Max price (OMR)</Label>
          <Input id="filter-price" type="number" min="0" step="0.5" placeholder="e.g. 30.000" value={draft.maxPrice} onChange={changeDraft('maxPrice')} />

          <Label for="filter-date">Date</Label>
          <Input id="filter-date" type="date" value={draft.date} onChange={changeDraft('date')} />

          <Button type="submit" color="primary" block className="mt-3">
            Apply
          </Button>
        </form>

        {/* Venue cards */}
        <section aria-label="Venues">
          {shownVenues.length === 0 && (
            <div className="vg-card p-4 text-center">
              <p className="mb-2">No venues match your search.</p>
              <Button color="link" onClick={clearAll}>
                Clear search and filters
              </Button>
            </div>
          )}
          <div className="venue-grid">
            {shownVenues.map((venue) => (
              <VenueCard key={venue.id} venue={venue} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

export default VenuesList;