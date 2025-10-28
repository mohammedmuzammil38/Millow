import { useState, useEffect } from 'react';

const Stats = ({ homes, escrow }) => {
    const [stats, setStats] = useState({
        totalProperties: 0,
        averagePrice: 0,
        totalValue: 0,
        residentialCount: 0,
        commercialCount: 0,
        landCount: 0
    });

    useEffect(() => {
        if (homes && homes.length > 0) {
            calculateStats();
        }
    }, [homes]);

    const calculateStats = async () => {
        try {
            let totalValue = 0;
            let residentialCount = 0;
            let commercialCount = 0;
            let landCount = 0;

            for (const home of homes) {
                const price = parseFloat(home.attributes[0].value);
                totalValue += price;

                // Get category from contract if available
                if (escrow) {
                    try {
                        const category = await escrow.getPropertyCategory(home.id);
                        switch(category) {
                            case 0: residentialCount++; break;
                            case 1: commercialCount++; break;
                            case 2: landCount++; break;
                        }
                    } catch (err) {
                        // Fallback to default categorization
                        residentialCount++;
                    }
                } else {
                    residentialCount++;
                }
            }

            const averagePrice = homes.length > 0 ? totalValue / homes.length : 0;

            setStats({
                totalProperties: homes.length,
                averagePrice: averagePrice.toFixed(2),
                totalValue: totalValue.toFixed(2),
                residentialCount,
                commercialCount,
                landCount
            });
        } catch (error) {
            console.error('Error calculating stats:', error);
        }
    };

    return (
        <div className="stats-container">
            <div className="stats-header">
                <h2>Market Overview</h2>
            </div>
            
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">🏠</div>
                    <div className="stat-content">
                        <div className="stat-number">{stats.totalProperties}</div>
                        <div className="stat-label">Total Properties</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">💰</div>
                    <div className="stat-content">
                        <div className="stat-number">{stats.averagePrice}</div>
                        <div className="stat-label">Avg Price (ETH)</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">📊</div>
                    <div className="stat-content">
                        <div className="stat-number">{stats.totalValue}</div>
                        <div className="stat-label">Total Value (ETH)</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">🏘️</div>
                    <div className="stat-content">
                        <div className="stat-number">{stats.residentialCount}</div>
                        <div className="stat-label">Residential</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">🏢</div>
                    <div className="stat-content">
                        <div className="stat-number">{stats.commercialCount}</div>
                        <div className="stat-label">Commercial</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">🌍</div>
                    <div className="stat-content">
                        <div className="stat-number">{stats.landCount}</div>
                        <div className="stat-label">Land</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Stats;
