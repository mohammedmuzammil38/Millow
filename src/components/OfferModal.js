import { useState } from 'react';
import { ethers } from 'ethers';

const OfferModal = ({ isOpen, onClose, property, escrow, provider, account, onOfferSubmitted }) => {
    const [offerAmount, setOfferAmount] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!offerAmount || parseFloat(offerAmount) <= 0) {
            setError('Please enter a valid offer amount');
            return;
        }

        if (!message.trim()) {
            setError('Please enter a message with your offer');
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            const signer = await provider.getSigner();
            const amountInWei = ethers.utils.parseEther(offerAmount);
            
            const transaction = await escrow.connect(signer).makeOffer(
                property.id,
                message,
                { value: amountInWei }
            );
            
            await transaction.wait();
            
            // Reset form
            setOfferAmount('');
            setMessage('');
            onOfferSubmitted();
            onClose();
            
        } catch (err) {
            console.error('Error making offer:', err);
            setError(err.message || 'Failed to submit offer');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        if (!isSubmitting) {
            setOfferAmount('');
            setMessage('');
            setError('');
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={handleClose}>
            <div className="modal-content offer-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Make an Offer</h2>
                    <button className="modal-close" onClick={handleClose} disabled={isSubmitting}>
                        ×
                    </button>
                </div>

                <div className="modal-body">
                    <div className="property-info">
                        <h3>{property.name}</h3>
                        <p className="property-price">Asking Price: {property.attributes[0].value} ETH</p>
                        <p className="property-address">{property.address}</p>
                    </div>

                    <form onSubmit={handleSubmit} className="offer-form">
                        <div className="form-group">
                            <label htmlFor="offerAmount">Your Offer (ETH)</label>
                            <input
                                type="number"
                                id="offerAmount"
                                step="0.01"
                                min="0.01"
                                value={offerAmount}
                                onChange={(e) => setOfferAmount(e.target.value)}
                                placeholder="Enter your offer amount"
                                disabled={isSubmitting}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="message">Message to Seller</label>
                            <textarea
                                id="message"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Tell the seller why you're interested in this property..."
                                rows="4"
                                disabled={isSubmitting}
                                required
                            />
                        </div>

                        {error && (
                            <div className="error-message">
                                {error}
                            </div>
                        )}

                        <div className="form-actions">
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={handleClose}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Submitting...' : 'Submit Offer'}
                            </button>
                        </div>
                    </form>

                    <div className="offer-info">
                        <p><strong>Important:</strong></p>
                        <ul>
                            <li>Your offer will be locked in the smart contract</li>
                            <li>The seller can accept, reject, or counter your offer</li>
                            <li>If rejected, your funds will be automatically refunded</li>
                            <li>If accepted, the property will be reserved for you</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OfferModal;
