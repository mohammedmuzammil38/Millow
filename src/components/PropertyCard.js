import { useState } from 'react';

const PropertyCard = ({ home, onClick }) => {
    const [imageError, setImageError] = useState(false);

    const handleImageError = () => {
        setImageError(true);
    };

    const getCategoryLabel = (category) => {
        switch(category) {
            case 0: return 'Residential';
            case 1: return 'Commercial';
            case 2: return 'Land';
            default: return 'Unknown';
        }
    };

    const getCategoryClass = (category) => {
        switch(category) {
            case 0: return 'category-residential';
            case 1: return 'category-commercial';
            case 2: return 'category-land';
            default: return 'category-unknown';
        }
    };

    return (
        <div className="property-card" onClick={() => onClick(home)}>
            <div className="card-image-container">
                {!imageError ? (
                    <img 
                        src={home.image} 
                        alt={home.name}
                        onError={handleImageError}
                        className="card-image"
                    />
                ) : (
                    <div className="card-image-placeholder">
                        <span>No Image</span>
                    </div>
                )}
                <div className={`category-badge ${getCategoryClass(home.category || 0)}`}>
                    {getCategoryLabel(home.category || 0)}
                </div>
                <div className="card-overlay">
                    <div className="card-price">
                        {home.attributes[0].value} ETH
                    </div>
                </div>
            </div>
            
            <div className="card-content">
                <h3 className="card-title">{home.name}</h3>
                <p className="card-address">{home.address}</p>
                
                <div className="card-details">
                    <div className="detail-item">
                        <span className="detail-icon">🛏️</span>
                        <span>{home.attributes[2].value} beds</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-icon">🚿</span>
                        <span>{home.attributes[3].value} baths</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-icon">📐</span>
                        <span>{home.attributes[4].value} sqft</span>
                    </div>
                </div>

                <div className="card-footer">
                    <div className="card-year">
                        Built {home.attributes[5]?.value || 'N/A'}
                    </div>
                    <div className="card-type">
                        {home.attributes[1]?.value || 'Property'}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PropertyCard;
