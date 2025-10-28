// Input validation utilities

export const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

export const validatePhone = (phone) => {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
};

export const validateAddress = (address) => {
    if (!address || address.trim().length < 10) {
        return 'Address must be at least 10 characters long';
    }
    return null;
};

export const validatePrice = (price) => {
    const numPrice = parseFloat(price);
    if (isNaN(numPrice)) return 'Please enter a valid price';
    if (numPrice <= 0) return 'Price must be greater than 0';
    if (numPrice > 10000) return 'Price seems too high';
    return null;
};

export const validateSquareFeet = (sqft) => {
    const numSqft = parseInt(sqft);
    if (isNaN(numSqft)) return 'Please enter a valid square footage';
    if (numSqft <= 0) return 'Square footage must be greater than 0';
    if (numSqft > 100000) return 'Square footage seems too high';
    return null;
};

export const validateBedrooms = (bedrooms) => {
    const numBedrooms = parseInt(bedrooms);
    if (isNaN(numBedrooms)) return 'Please enter a valid number of bedrooms';
    if (numBedrooms < 0) return 'Bedrooms cannot be negative';
    if (numBedrooms > 20) return 'Number of bedrooms seems too high';
    return null;
};

export const validateBathrooms = (bathrooms) => {
    const numBathrooms = parseFloat(bathrooms);
    if (isNaN(numBathrooms)) return 'Please enter a valid number of bathrooms';
    if (numBathrooms < 0) return 'Bathrooms cannot be negative';
    if (numBathrooms > 20) return 'Number of bathrooms seems too high';
    return null;
};

export const validateYearBuilt = (year) => {
    const numYear = parseInt(year);
    const currentYear = new Date().getFullYear();
    
    if (isNaN(numYear)) return 'Please enter a valid year';
    if (numYear < 1800) return 'Year seems too old';
    if (numYear > currentYear + 2) return 'Year cannot be in the future';
    return null;
};

export const validatePropertyForm = (formData) => {
    const errors = {};

    // Required fields
    if (!formData.name || formData.name.trim().length === 0) {
        errors.name = 'Property name is required';
    }

    if (!formData.address || formData.address.trim().length === 0) {
        errors.address = 'Address is required';
    } else {
        const addressError = validateAddress(formData.address);
        if (addressError) errors.address = addressError;
    }

    if (!formData.description || formData.description.trim().length === 0) {
        errors.description = 'Description is required';
    }

    // Price validation
    const priceError = validatePrice(formData.price);
    if (priceError) errors.price = priceError;

    // Square footage validation
    const sqftError = validateSquareFeet(formData.sqft);
    if (sqftError) errors.sqft = sqftError;

    // Bedrooms validation
    const bedroomsError = validateBedrooms(formData.bedrooms);
    if (bedroomsError) errors.bedrooms = bedroomsError;

    // Bathrooms validation
    const bathroomsError = validateBathrooms(formData.bathrooms);
    if (bathroomsError) errors.bathrooms = bathroomsError;

    // Year built validation
    if (formData.yearBuilt) {
        const yearError = validateYearBuilt(formData.yearBuilt);
        if (yearError) errors.yearBuilt = yearError;
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

export const sanitizeInput = (input) => {
    if (typeof input !== 'string') return input;
    
    return input
        .trim()
        .replace(/[<>]/g, '') // Remove potential HTML tags
        .substring(0, 1000); // Limit length
};

export const validateFileUpload = (file, maxSize = 5 * 1024 * 1024) => { // 5MB default
    if (!file) return 'No file selected';
    
    if (!file.type.startsWith('image/')) {
        return 'Please select an image file';
    }
    
    if (file.size > maxSize) {
        return `File size must be less than ${maxSize / (1024 * 1024)}MB`;
    }
    
    return null;
};
