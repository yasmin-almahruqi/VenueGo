import { useState } from 'react';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

// Price in Omani Rial with 3 decimals, e.g. 15.000 OMR
export function formatOMR(value) {
  return `${Number(value).toFixed(3)} OMR`;
}

// Five stars for the rating (full, half or empty)
function Stars({ rating }) {
  const stars = [1, 2, 3, 4, 5].map((i) => {
    if (rating >= i - 0.25) return <FaStar key={i} />;
    if (rating >= i - 0.75) return <FaStarHalfAlt key={i} />;
    return <FaRegStar key={i} />;
  });
  return (
    <span className="venue-rating" aria-label={`Rating ${rating} out of 5`}>
      <span className="venue-stars">{stars}</span> {rating.toFixed(1)}
    </span>
  );
}

// One venue card of the S-03 Venues list (photo, Verified, rating, name, place, capacity, price)
function VenueCard({ venue }) {
  // If the photo cannot be loaded, the grey "Venue photo" box of the Figma design is shown
  const [photoFailed, setPhotoFailed] = useState(false);

  return (
    <article className="venue-card vg-card">
      <div className="venue-photo">
        {venue.photo && !photoFailed ? (
          <img src={venue.photo} alt={venue.name} loading="lazy" onError={() => setPhotoFailed(true)} />
        ) : (
          <span>Venue photo</span>
        )}
      </div>
      <div className="venue-body">
        <div className="d-flex justify-content-between align-items-center mb-2">
          {venue.verified && <span className="badge-verified">Verified</span>}
          <Stars rating={venue.rating} />
        </div>
        <h3 className="venue-name">{venue.name}</h3>
        <p className="venue-meta">
          {venue.area}, {venue.city}{' '}
          <span className="nowrap">
            <span className="dot">·</span> Up to {venue.capacity} people
          </span>
        </p>
        <p className="venue-price">From {formatOMR(venue.price)}</p>
      </div>
    </article>
  );
}

export default VenueCard;