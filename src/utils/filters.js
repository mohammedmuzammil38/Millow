// Filtering and sorting logic

export const filterProperties = (properties, filters) => {
    if (!properties || !filters) return properties;

    return properties.filter(property => {
        const price = parseFloat(property.attributes[0].value);
        const bedrooms = parseInt(property.attributes[2].value);
        const bathrooms = parseInt(property.attributes[3].value);
        const sqft = parseInt(property.attributes[4].value);

        // Price filter
        if (filters.priceMin && price < parseFloat(filters.priceMin)) return false;
        if (filters.priceMax && price > parseFloat(filters.priceMax)) return false;

        // Bedrooms filter
        if (filters.bedrooms && bedrooms < parseInt(filters.bedrooms)) return false;

        // Bathrooms filter
        if (filters.bathrooms && bathrooms < parseInt(filters.bathrooms)) return false;

        // Square footage filter
        if (filters.sqftMin && sqft < parseInt(filters.sqftMin)) return false;
        if (filters.sqftMax && sqft > parseInt(filters.sqftMax)) return false;

        // Category filter
        if (filters.category && filters.category !== 'all') {
            const category = parseInt(filters.category);
            if (property.category !== category) return false;
        }

        return true;
    });
};

export const sortProperties = (properties, sortBy) => {
    if (!properties || !sortBy) return properties;

    const sorted = [...properties];

    switch(sortBy) {
        case 'price-low':
            return sorted.sort((a, b) => 
                parseFloat(a.attributes[0].value) - parseFloat(b.attributes[0].value)
            );
        
        case 'price-high':
            return sorted.sort((a, b) => 
                parseFloat(b.attributes[0].value) - parseFloat(a.attributes[0].value)
            );
        
        case 'sqft-low':
            return sorted.sort((a, b) => 
                parseInt(a.attributes[4].value) - parseInt(b.attributes[4].value)
            );
        
        case 'sqft-high':
            return sorted.sort((a, b) => 
                parseInt(b.attributes[4].value) - parseInt(a.attributes[4].value)
            );
        
        case 'newest':
            return sorted.sort((a, b) => b.id - a.id);
        
        case 'oldest':
            return sorted.sort((a, b) => a.id - b.id);
        
        default:
            return sorted;
    }
};

export const searchProperties = (properties, searchTerm) => {
    if (!properties || !searchTerm) return properties;

    const term = searchTerm.toLowerCase();
    
    return properties.filter(property => {
        return (
            property.name.toLowerCase().includes(term) ||
            property.address.toLowerCase().includes(term) ||
            property.description.toLowerCase().includes(term)
        );
    });
};

export const getFilterCount = (properties, filters) => {
    const filtered = filterProperties(properties, filters);
    return filtered.length;
};

export const hasActiveFilters = (filters) => {
    return (
        filters.priceMin ||
        filters.priceMax ||
        filters.bedrooms ||
        filters.bathrooms ||
        filters.sqftMin ||
        filters.sqftMax ||
        (filters.category && filters.category !== 'all')
    );
};

export const getPriceRange = (properties) => {
    if (!properties || properties.length === 0) return { min: 0, max: 0 };

    const prices = properties.map(p => parseFloat(p.attributes[0].value));
    return {
        min: Math.min(...prices),
        max: Math.max(...prices)
    };
};

export const getBedroomOptions = (properties) => {
    if (!properties || properties.length === 0) return [];

    const bedrooms = [...new Set(properties.map(p => parseInt(p.attributes[2].value)))];
    return bedrooms.sort((a, b) => a - b);
};

export const getBathroomOptions = (properties) => {
    if (!properties || properties.length === 0) return [];

    const bathrooms = [...new Set(properties.map(p => parseInt(p.attributes[3].value)))];
    return bathrooms.sort((a, b) => a - b);
};
