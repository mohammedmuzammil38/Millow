import { useState } from 'react';

const Filter = ({ onFilterChange, onSortChange }) => {
    const [filters, setFilters] = useState({
        priceMin: '',
        priceMax: '',
        bedrooms: '',
        bathrooms: '',
        sqftMin: '',
        sqftMax: '',
        category: 'all'
    });

    const [sortBy, setSortBy] = useState('newest');

    const handleFilterChange = (key, value) => {
        const newFilters = { ...filters, [key]: value };
        setFilters(newFilters);
        onFilterChange(newFilters);
    };

    const handleSortChange = (value) => {
        setSortBy(value);
        onSortChange(value);
    };

    const clearFilters = () => {
        const clearedFilters = {
            priceMin: '',
            priceMax: '',
            bedrooms: '',
            bathrooms: '',
            sqftMin: '',
            sqftMax: '',
            category: 'all'
        };
        setFilters(clearedFilters);
        onFilterChange(clearedFilters);
    };

    return (
        <div className="filter-sidebar">
            <div className="filter-header">
                <h3>Filter Properties</h3>
                <button className="clear-filters" onClick={clearFilters}>
                    Clear All
                </button>
            </div>

            <div className="filter-section">
                <h4>Price Range (ETH)</h4>
                <div className="range-inputs">
                    <input
                        type="number"
                        placeholder="Min"
                        value={filters.priceMin}
                        onChange={(e) => handleFilterChange('priceMin', e.target.value)}
                    />
                    <span>to</span>
                    <input
                        type="number"
                        placeholder="Max"
                        value={filters.priceMax}
                        onChange={(e) => handleFilterChange('priceMax', e.target.value)}
                    />
                </div>
            </div>

            <div className="filter-section">
                <h4>Bedrooms</h4>
                <select
                    value={filters.bedrooms}
                    onChange={(e) => handleFilterChange('bedrooms', e.target.value)}
                >
                    <option value="">Any</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                    <option value="5">5+</option>
                </select>
            </div>

            <div className="filter-section">
                <h4>Bathrooms</h4>
                <select
                    value={filters.bathrooms}
                    onChange={(e) => handleFilterChange('bathrooms', e.target.value)}
                >
                    <option value="">Any</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                    <option value="5">5+</option>
                </select>
            </div>

            <div className="filter-section">
                <h4>Square Feet</h4>
                <div className="range-inputs">
                    <input
                        type="number"
                        placeholder="Min"
                        value={filters.sqftMin}
                        onChange={(e) => handleFilterChange('sqftMin', e.target.value)}
                    />
                    <span>to</span>
                    <input
                        type="number"
                        placeholder="Max"
                        value={filters.sqftMax}
                        onChange={(e) => handleFilterChange('sqftMax', e.target.value)}
                    />
                </div>
            </div>

            <div className="filter-section">
                <h4>Property Type</h4>
                <div className="category-chips">
                    <button
                        className={`chip ${filters.category === 'all' ? 'active' : ''}`}
                        onClick={() => handleFilterChange('category', 'all')}
                    >
                        All
                    </button>
                    <button
                        className={`chip ${filters.category === '0' ? 'active' : ''}`}
                        onClick={() => handleFilterChange('category', '0')}
                    >
                        Residential
                    </button>
                    <button
                        className={`chip ${filters.category === '1' ? 'active' : ''}`}
                        onClick={() => handleFilterChange('category', '1')}
                    >
                        Commercial
                    </button>
                    <button
                        className={`chip ${filters.category === '2' ? 'active' : ''}`}
                        onClick={() => handleFilterChange('category', '2')}
                    >
                        Land
                    </button>
                </div>
            </div>

            <div className="filter-section">
                <h4>Sort By</h4>
                <select
                    value={sortBy}
                    onChange={(e) => handleSortChange(e.target.value)}
                >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="sqft-low">Size: Small to Large</option>
                    <option value="sqft-high">Size: Large to Small</option>
                </select>
            </div>
        </div>
    );
};

export default Filter;
