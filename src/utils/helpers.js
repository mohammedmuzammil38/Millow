// Utility functions for formatting and validation

export const formatETH = (amount) => {
    if (!amount) return '0';
    return parseFloat(amount).toFixed(2);
};

export const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const formatDate = (timestamp) => {
    if (!timestamp) return '';
    return new Date(timestamp * 1000).toLocaleDateString();
};

export const formatTimeAgo = (timestamp) => {
    if (!timestamp) return '';
    const now = Date.now() / 1000;
    const diff = now - timestamp;
    
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
    if (diff < 2592000) return `${Math.floor(diff / 86400)} days ago`;
    
    return formatDate(timestamp);
};

export const getCategoryLabel = (category) => {
    switch(category) {
        case 0: return 'Residential';
        case 1: return 'Commercial';
        case 2: return 'Land';
        default: return 'Unknown';
    }
};

export const getCategoryIcon = (category) => {
    switch(category) {
        case 0: return '🏠';
        case 1: return '🏢';
        case 2: return '🌍';
        default: return '❓';
    }
};

export const validateOfferAmount = (amount, minAmount = 0.01) => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount)) return 'Please enter a valid number';
    if (numAmount < minAmount) return `Amount must be at least ${minAmount} ETH`;
    if (numAmount > 1000) return 'Amount seems too high';
    return null;
};

export const validateMessage = (message) => {
    if (!message || message.trim().length === 0) {
        return 'Please enter a message';
    }
    if (message.length > 500) {
        return 'Message is too long (max 500 characters)';
    }
    return null;
};

export const calculatePortfolioValue = (properties) => {
    if (!properties || properties.length === 0) return 0;
    return properties.reduce((total, property) => {
        return total + parseFloat(property.attributes[0].value);
    }, 0);
};

export const getPropertyStatus = (isListed, isExpired) => {
    if (isExpired) return 'Expired';
    if (isListed) return 'Listed';
    return 'Available';
};

export const getStatusColor = (status) => {
    switch(status.toLowerCase()) {
        case 'listed': return '#4CAF50';
        case 'expired': return '#F44336';
        case 'available': return '#2196F3';
        case 'pending': return '#FF9800';
        case 'accepted': return '#4CAF50';
        case 'rejected': return '#F44336';
        case 'countered': return '#9C27B0';
        default: return '#757575';
    }
};
