import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

const Dashboard = ({ account, provider, escrow, realEstate }) => {
    const [ownedProperties, setOwnedProperties] = useState([]);
    const [sentOffers, setSentOffers] = useState([]);
    const [receivedOffers, setReceivedOffers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('portfolio');
    const [error, setError] = useState(null);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        if (account && escrow && realEstate) {
            loadDashboardData();
        }
    }, [account, escrow, realEstate]);

    const loadDashboardData = async () => {
        setLoading(true);
        setError(null);
        try {
            await Promise.all([
                loadOwnedProperties(),
                loadSentOffers(),
                loadReceivedOffers()
            ]);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            setError('Failed to load dashboard data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const refreshData = async () => {
        setRefreshing(true);
        setError(null);
        try {
            await Promise.all([
                loadOwnedProperties(),
                loadSentOffers(),
                loadReceivedOffers()
            ]);
        } catch (error) {
            console.error('Error refreshing dashboard data:', error);
            setError('Failed to refresh data. Please try again.');
        } finally {
            setRefreshing(false);
        }
    };

    const loadOwnedProperties = async () => {
        try {
            const totalSupply = await realEstate.totalSupply();
            const owned = [];

            for (let i = 1; i <= totalSupply.toNumber(); i++) {
                try {
                    const owner = await realEstate.ownerOf(i);
                    if (owner.toLowerCase() === account.toLowerCase()) {
                        const uri = await realEstate.tokenURI(i);
                        const response = await fetch(uri);
                        const metadata = await response.json();
                        const category = await realEstate.getPropertyCategory(i);
                        
                        owned.push({
                            id: i,
                            ...metadata,
                            category
                        });
                    }
                } catch (err) {
                    // Token doesn't exist or other error
                    continue;
                }
            }

            setOwnedProperties(owned);
        } catch (error) {
            console.error('Error loading owned properties:', error);
        }
    };

    const loadSentOffers = async () => {
        try {
            const totalSupply = await realEstate.totalSupply();
            const offers = [];

            for (let i = 1; i <= totalSupply.toNumber(); i++) {
                try {
                    const offerCount = await escrow.getOfferCount(i);
                    for (let j = 0; j < offerCount; j++) {
                        const offerArray = await escrow.getOffers(i);
                        if (offerArray[j] && offerArray[j].offerer.toLowerCase() === account.toLowerCase()) {
                            const uri = await realEstate.tokenURI(i);
                            const response = await fetch(uri);
                            const metadata = await response.json();
                            
                            offers.push({
                                propertyId: i,
                                propertyName: metadata.name,
                                propertyImage: metadata.image,
                                offerIndex: j,
                                ...offerArray[j]
                            });
                        }
                    }
                } catch (err) {
                    continue;
                }
            }

            setSentOffers(offers);
        } catch (error) {
            console.error('Error loading sent offers:', error);
        }
    };

    const loadReceivedOffers = async () => {
        try {
            const totalSupply = await realEstate.totalSupply();
            const offers = [];

            for (let i = 1; i <= totalSupply.toNumber(); i++) {
                try {
                    const owner = await realEstate.ownerOf(i);
                    if (owner.toLowerCase() === account.toLowerCase()) {
                        const offerCount = await escrow.getOfferCount(i);
                        if (offerCount > 0) {
                            const uri = await realEstate.tokenURI(i);
                            const response = await fetch(uri);
                            const metadata = await response.json();
                            const offerArray = await escrow.getOffers(i);
                            
                            for (let j = 0; j < offerCount; j++) {
                                offers.push({
                                    propertyId: i,
                                    propertyName: metadata.name,
                                    propertyImage: metadata.image,
                                    offerIndex: j,
                                    ...offerArray[j]
                                });
                            }
                        }
                    }
                } catch (err) {
                    continue;
                }
            }

            setReceivedOffers(offers);
        } catch (error) {
            console.error('Error loading received offers:', error);
        }
    };

    const getOfferStatusText = (status) => {
        switch(status) {
            case 0: return 'Pending';
            case 1: return 'Accepted';
            case 2: return 'Rejected';
            case 3: return 'Countered';
            default: return 'Unknown';
        }
    };

    const getOfferStatusClass = (status) => {
        switch(status) {
            case 0: return 'status-pending';
            case 1: return 'status-accepted';
            case 2: return 'status-rejected';
            case 3: return 'status-countered';
            default: return 'status-unknown';
        }
    };

    if (loading) {
        return (
            <div className="dashboard">
                <div className="loading">Loading dashboard...</div>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h1>My Dashboard</h1>
                <p>Manage your properties and offers</p>
                <button 
                    className="refresh-btn" 
                    onClick={refreshData}
                    disabled={refreshing}
                >
                    {refreshing ? 'Refreshing...' : 'Refresh'}
                </button>
            </div>

            {error && (
                <div className="error-message">
                    <p>{error}</p>
                    <button onClick={refreshData}>Try Again</button>
                </div>
            )}

            <div className="dashboard-tabs">
                <button 
                    className={`tab ${activeTab === 'portfolio' ? 'active' : ''}`}
                    onClick={() => setActiveTab('portfolio')}
                >
                    Portfolio ({ownedProperties.length})
                </button>
                <button 
                    className={`tab ${activeTab === 'sent-offers' ? 'active' : ''}`}
                    onClick={() => setActiveTab('sent-offers')}
                >
                    Sent Offers ({sentOffers.length})
                </button>
                <button 
                    className={`tab ${activeTab === 'received-offers' ? 'active' : ''}`}
                    onClick={() => setActiveTab('received-offers')}
                >
                    Received Offers ({receivedOffers.length})
                </button>
            </div>

            <div className="dashboard-content">
                {activeTab === 'portfolio' && (
                    <div className="portfolio-section">
                        <h2>My Properties</h2>
                        {ownedProperties.length === 0 ? (
                            <div className="empty-state">
                                <p>You don't own any properties yet.</p>
                            </div>
                        ) : (
                            <div className="properties-grid">
                                {ownedProperties.map((property) => (
                                    <div key={property.id} className="property-mini-card">
                                        <img src={property.image} alt={property.name} />
                                        <div className="property-info">
                                            <h3>{property.name}</h3>
                                            <p>{property.address}</p>
                                            <p className="property-price">{property.attributes[0].value} ETH</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'sent-offers' && (
                    <div className="offers-section">
                        <h2>Offers I've Made</h2>
                        {sentOffers.length === 0 ? (
                            <div className="empty-state">
                                <p>You haven't made any offers yet.</p>
                            </div>
                        ) : (
                            <div className="offers-list">
                                {sentOffers.map((offer, index) => (
                                    <div key={index} className="offer-item">
                                        <img src={offer.propertyImage} alt={offer.propertyName} />
                                        <div className="offer-details">
                                            <h3>{offer.propertyName}</h3>
                                            <p>Offer: {ethers.utils.formatEther(offer.amount)} ETH</p>
                                            <p>Message: {offer.message}</p>
                                            <span className={`offer-status ${getOfferStatusClass(offer.status)}`}>
                                                {getOfferStatusText(offer.status)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'received-offers' && (
                    <div className="offers-section">
                        <h2>Offers on My Properties</h2>
                        {receivedOffers.length === 0 ? (
                            <div className="empty-state">
                                <p>No offers on your properties yet.</p>
                            </div>
                        ) : (
                            <div className="offers-list">
                                {receivedOffers.map((offer, index) => (
                                    <div key={index} className="offer-item">
                                        <img src={offer.propertyImage} alt={offer.propertyName} />
                                        <div className="offer-details">
                                            <h3>{offer.propertyName}</h3>
                                            <p>From: {offer.offerer.slice(0, 6)}...{offer.offerer.slice(-4)}</p>
                                            <p>Offer: {ethers.utils.formatEther(offer.amount)} ETH</p>
                                            <p>Message: {offer.message}</p>
                                            <span className={`offer-status ${getOfferStatusClass(offer.status)}`}>
                                                {getOfferStatusText(offer.status)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
