import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Fuel, Settings, ArrowRight, Star } from 'lucide-react';
import './VehicleCard.css';

const VehicleCard = ({ vehicle }) => {
  const hasPromo =
    vehicle.promotionalPrice !== null &&
    vehicle.promotionalPrice !== undefined &&
    Number(vehicle.promotionalPrice) > 0 &&
    Number(vehicle.promotionalPrice) < Number(vehicle.pricePerDay);

  const effectivePrice = hasPromo ? vehicle.promotionalPrice : vehicle.pricePerDay;

  return (
    <article className="card card-hover vehicle-card flex flex-col h-full">
      <div className="vehicle-card-image-wrapper">
        <img
          src={vehicle.image}
          alt={vehicle.name}
          className="vehicle-card-image"
          loading="lazy"
        />
        <span className="vehicle-card-category">{vehicle.category}</span>
        {hasPromo && <span className="vehicle-card-promo">Special Offer</span>}
      </div>

      <div className="vehicle-card-content flex flex-col flex-1">
        <div className="vehicle-card-top">
          <div style={{ minWidth: 0 }}>
            <h3 className="heading-sm vehicle-card-title">{vehicle.name}</h3>
            <div className="vehicle-card-meta">
              <span>{vehicle.category}</span>
              {vehicle.reviewCount > 0 && (
                <span className="vehicle-rating-chip">
                  <Star size={12} fill="currentColor" />
                  {Number(vehicle.averageRating).toFixed(1)} ({vehicle.reviewCount})
                </span>
              )}
            </div>
          </div>

          <div className="vehicle-card-price">
            {hasPromo && (
              <span className="price-strike">${vehicle.pricePerDay}</span>
            )}
            <div className="price-line">
              <span className="price-amount">${effectivePrice}</span>
              <span className="price-period">/day</span>
            </div>
          </div>
        </div>

        <div className="vehicle-card-specs">
          <div className="spec-item">
            <Settings size={14} />
            <span>{vehicle.transmission}</span>
          </div>
          <div className="spec-item">
            <Users size={14} />
            <span>{vehicle.seats} Seats</span>
          </div>
          <div className="spec-item">
            <Fuel size={14} />
            <span>{vehicle.fuelType}</span>
          </div>
        </div>

        <div className="vehicle-card-actions">
          <Link to={`/vehicles/${vehicle.id}`} className="btn btn-outline vehicle-card-btn">
            <span>View Details</span>
            <ArrowRight size={15} className="btn-arrow-icon" />
          </Link>
          <Link to={`/booking/${vehicle.id}`} className="btn btn-primary vehicle-card-btn">
            <span>Book Now</span>
          </Link>
        </div>
      </div>
    </article>
  );
};

export default VehicleCard;
