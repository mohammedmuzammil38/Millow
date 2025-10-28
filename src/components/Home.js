// import { ethers } from 'ethers';
import { useEffect, useState } from 'react';

import close from '../assets/close.svg';
import Gallery from './Gallery';
import OfferModal from './OfferModal';

const Home = ({ home, provider, account, escrow, realEstate, togglePop }) => {

    const [buyer, setBuyer] = useState(null)
    const [lender, setLender] = useState(null)
    const [inspector, setInspector] = useState(null)
    const [seller, setSeller] = useState(null)
    const [hasBought, setHasBought] = useState(false)
    const [hasSold, setHasSold] = useState(false)
    const [hasLended, setHasLended] = useState(false)
    const [hasInspected, setHasInspected] = useState(false)
    const [owner, setOwner] = useState(null)
    const [offers, setOffers] = useState([])
    const [showOfferModal, setShowOfferModal] = useState(false)
    const [category, setCategory] = useState(0)
    const [expiry, setExpiry] = useState(null)
   
    
    const fetchDetails = async () => {
        try {
            //buyer
            const buyerAddress = await escrow.buyer(home.id)
            setBuyer(buyerAddress)

            // Buyer has "bought" once they've approved their side of the sale
            if (buyerAddress && buyerAddress !== "0x0000000000000000000000000000000000000000") {
                const hasBought = await escrow.approval(home.id, buyerAddress)
                setHasBought(hasBought)
            } else {
                setHasBought(false)
            }
            
            //seller
            const seller = await escrow.seller()
            setSeller(seller)

            const hasSold = await escrow.approval(home.id, seller)
            setHasSold(hasSold)
            
            //lender
            const lender = await escrow.lender()
            setLender(lender)

            const hasLended = await escrow.approval(home.id, lender)
            setHasLended(hasLended)
            
            //inspector
            const inspector = await escrow.inspector()
            setInspector(inspector)

            const hasInspected = await escrow.inspectionPassed(home.id)
            setHasInspected(hasInspected)
            
            // Debug logging
            console.log(`Property ${home.id} states:`, {
                hasInspected,
                hasLended,
                hasSold,
                hasBought,
                inspector: inspector,
                lender: lender,
                seller: seller,
                buyer: buyerAddress,
                currentAccount: account,
                isBuyer: account && buyerAddress && account.toLowerCase() === buyerAddress.toLowerCase(),
                isInspector: account && inspector && account.toLowerCase() === inspector.toLowerCase(),
                isLender: account && lender && account.toLowerCase() === lender.toLowerCase(),
                isSeller: account && seller && account.toLowerCase() === seller.toLowerCase()
            })

            // Get category and expiry
            const category = await escrow.getPropertyCategory(home.id)
            setCategory(category)

            const expiry = await escrow.getListingExpiry(home.id)
            setExpiry(expiry)

            // Get offers
            const offerCount = await escrow.getOfferCount(home.id)
            if (offerCount > 0) {
                const offersData = await escrow.getOffers(home.id)
                setOffers(offersData)
            }
        } catch (error) {
            console.error('Error fetching details:', error)
        }
    }
    const fetchOwner = async () => {
        try {
            const currentOwner = await realEstate.ownerOf(home.id)
            // If NFT still held by escrow contract, leave owner null ("not sold yet")
            if (currentOwner && currentOwner.toLowerCase() !== escrow.address.toLowerCase()) {
                setOwner(currentOwner)
            } else {
                setOwner(null)
            }
        } catch (e) {
            setOwner(null)
        }
    }

    const buyHandler = async () => {
        const signer = await provider.getSigner()
        
        try {
            // Check if buyer has already deposited earnest money
            const contractBalance = await escrow.getBalance()
            const escrowAmount = await escrow.escrowAmount(home.id)
            
            // If contract doesn't have enough balance, deposit earnest money
            if (contractBalance.lt(escrowAmount)) {
                let transaction = await escrow.connect(signer).depositEarnest(home.id, { value: escrowAmount })
                await transaction.wait()
            }
            
            // Approve the sale
            let transaction = await escrow.connect(signer).approveSale(home.id)
            await transaction.wait()
            setHasBought(true)
            
            // Refresh the details to update the UI
            fetchDetails()
        } catch (error) {
            console.error('Error in buyHandler:', error)
            alert('Transaction failed: ' + error.message)
        }
    }

    const inspectHandler = async () => {
        const signer = await provider.getSigner()
        let transaction = await escrow.connect(signer).updateInspectionStatus(home.id, true)
        await transaction.wait()
        setHasInspected(true)
    }

    const lendHandler = async () => {
        const signer = await provider.getSigner()
        let transaction = await escrow.connect(signer).approveSale(home.id)
        await transaction.wait()
        const purchasePrice = await escrow.purchasePrice(home.id)
        const escrowAmt = await escrow.escrowAmount(home.id)
        const lendAmount = purchasePrice.sub(escrowAmt)
        transaction = await signer.sendTransaction({ to: escrow.address, value: lendAmount })
        await transaction.wait()
        setHasLended(true)
    }

    const sellHandler = async () => {
        const signer = await provider.getSigner()
        let transaction = await escrow.connect(signer).approveSale(home.id)
        await transaction.wait()
        setHasSold(true)
    }

    const finalizeHandler = async () => {
        const signer = await provider.getSigner()
        
        try {
            let transaction = await escrow.connect(signer).finalizeSale(home.id)
            await transaction.wait()
            
            // Refresh the details to update the UI
            fetchDetails()
            fetchOwner()
            
            alert('Sale finalized successfully!')
        } catch (error) {
            console.error('Error in finalizeHandler:', error)
            alert('Transaction failed: ' + error.message)
        }
    }

    const handleOfferSubmitted = () => {
        fetchDetails() // Refresh offers
    }

    const getCategoryLabel = (cat) => {
        switch(cat) {
            case 0: return 'Residential'
            case 1: return 'Commercial'
            case 2: return 'Land'
            default: return 'Unknown'
        }
    }

    const formatTimeRemaining = (expiryTimestamp) => {
        if (!expiryTimestamp) return 'N/A'
        const now = Date.now() / 1000
        const remaining = expiryTimestamp - now
        if (remaining <= 0) return 'Expired'
        
        const days = Math.floor(remaining / 86400)
        const hours = Math.floor((remaining % 86400) / 3600)
        
        if (days > 0) return `${days} days, ${hours} hours`
        return `${hours} hours`
    }
    useEffect(() => {
        fetchDetails()
        fetchOwner()
    }, [hasSold])
    return (
        <div className="home">
            <div className="home__details">
                <div className="home__gallery">
                    <Gallery images={[home.image]} propertyName={home.name} />
                </div>
                
                <div className="home__overview">
                    <div className="property-header">
                        <h1>{home.name}</h1>
                        <div className="property-badges">
                            <span className={`category-badge category-${getCategoryLabel(category).toLowerCase()}`}>
                                {getCategoryLabel(category)}
                            </span>
                            {expiry && (
                                <span className="expiry-badge">
                                    Expires: {formatTimeRemaining(expiry)}
                                </span>
                            )}
                        </div>
                    </div>
                    
                    <div className="property-details">
                        <p>
                            <strong>{home.attributes[2].value}</strong> bds |
                            <strong>{home.attributes[3].value}</strong> ba |
                            <strong>{home.attributes[4].value}</strong> sqft
                        </p>
                        <p className="property-address">{home.address}</p>
                        <p className="property-price">{home.attributes[0].value} ETH</p>
                    </div>

                    {owner ? (
                        <div className="home__owned">
                            Owned by {owner.slice(0, 6)}...{owner.slice(owner.length - 4)}
                        </div>
                    ) : (
                        <div className="property-actions">
                            {/* Show role-specific buttons only if buyer has initiated transaction */}
                            {buyer && buyer !== "0x0000000000000000000000000000000000000000" ? (
                                <>
                                    {(account && inspector && account.toLowerCase() === inspector.toLowerCase()) ? (
                                        <button 
                                            className="home__buy" 
                                            onClick={inspectHandler} 
                                            disabled={hasInspected}
                                            title={hasInspected ? "Inspection already approved" : "Click to approve inspection"}
                                        >
                                            {hasInspected ? 'Inspection Approved' : 'Approve inspection'}
                                        </button>
                                    ) : (account && lender && account.toLowerCase() === lender.toLowerCase()) ? (
                                        <button 
                                            className="home__buy" 
                                            onClick={lendHandler} 
                                            disabled={hasLended}
                                            title={hasLended ? "Loan already approved" : "Click to approve loan"}
                                        >
                                            {hasLended ? 'Loan Approved' : 'Approve & lend'}
                                        </button>
                                    ) : (account && seller && account.toLowerCase() === seller.toLowerCase()) ? (
                                        <button 
                                            className="home__buy" 
                                            onClick={sellHandler} 
                                            disabled={hasSold}
                                            title={hasSold ? "Sale already approved" : "Click to approve sale"}
                                        >
                                            {hasSold ? 'Sale Approved' : 'Approve & sell'}
                                        </button>
                                    ) : (account && buyer && account.toLowerCase() === buyer.toLowerCase()) ? (
                                        <button 
                                            className="home__buy" 
                                            onClick={buyHandler}
                                            disabled={hasBought}
                                            title={hasBought ? "Purchase already initiated" : "Click to complete purchase"}
                                        >
                                            {hasBought ? 'Purchase Initiated' : 'Complete Purchase'}
                                        </button>
                                    ) : (
                                        <div className="transaction-status">
                                            <p className="status-message">
                                                Transaction in progress - waiting for role-specific actions
                                            </p>
                                            <div className="role-info">
                                                <p><strong>Inspector:</strong> {inspector?.slice(0, 6)}...{inspector?.slice(-4)}</p>
                                                <p><strong>Lender:</strong> {lender?.slice(0, 6)}...{lender?.slice(-4)}</p>
                                                <p><strong>Seller:</strong> {seller?.slice(0, 6)}...{seller?.slice(-4)}</p>
                                                <p><strong>Buyer:</strong> {buyer?.slice(0, 6)}...{buyer?.slice(-4)}</p>
                                            </div>
                                            <p className="current-account">
                                                <strong>Your Account:</strong> {account?.slice(0, 6)}...{account?.slice(-4)}
                                            </p>
                                        </div>
                                    )}
                                </>
                            ) : (
                                /* Show Buy button only for non-seller accounts when no buyer is set */
                                account !== seller ? (
                                    <button className="home__buy" onClick={buyHandler} disabled={hasBought}>
                                        Buy
                                    </button>
                                ) : (
                                    <button className="home__buy" disabled>
                                        Waiting for Buyer
                                    </button>
                                )
                            )}
                            
                            {/* Show Finalize Sale button when all approvals are complete */}
                            {hasInspected && hasLended && hasSold && hasBought && (
                                <button 
                                    className="home__buy" 
                                    onClick={finalizeHandler}
                                    style={{backgroundColor: 'var(--clr-success)', color: 'white'}}
                                >
                                    Finalize Sale
                                </button>
                            )}
                            
                            {account && account !== seller && (
                                <button 
                                    className="home__offer" 
                                    onClick={() => setShowOfferModal(true)}
                                >
                                    Make Offer
                                </button>
                            )}
                            
                            <button className="home__contact">Contact agent</button>
                        </div>
                    )}

                    {offers.length > 0 && (
                        <div className="offers-section">
                            <h3>Active Offers ({offers.length})</h3>
                            <div className="offers-list">
                                {offers.map((offer, index) => (
                                    <div key={index} className="offer-item">
                                        <div className="offer-info">
                                            <p><strong>From:</strong> {offer.offerer.slice(0, 6)}...{offer.offerer.slice(-4)}</p>
                                            <p><strong>Amount:</strong> {(offer.amount / 1e18).toFixed(2)} ETH</p>
                                            <p><strong>Message:</strong> {offer.message}</p>
                                            <p><strong>Status:</strong> {
                                                offer.status === 0 ? 'Pending' :
                                                offer.status === 1 ? 'Accepted' :
                                                offer.status === 2 ? 'Rejected' :
                                                offer.status === 3 ? 'Countered' : 'Unknown'
                                            }</p>
                                        </div>
                                        {account && seller && account.toLowerCase() === seller.toLowerCase() && offer.status === 0 && (
                                            <div className="offer-actions">
                                                <button
                                                    className="btn-primary"
                                                    onClick={async () => {
                                                        const signer = await provider.getSigner()
                                                        const tx = await escrow.connect(signer).acceptOffer(home.id, index)
                                                        await tx.wait()
                                                        fetchDetails()
                                                    }}
                                                >
                                                    Accept
                                                </button>
                                                <button
                                                    className="btn-secondary"
                                                    onClick={async () => {
                                                        const signer = await provider.getSigner()
                                                        const tx = await escrow.connect(signer).rejectOffer(home.id, index)
                                                        await tx.wait()
                                                        fetchDetails()
                                                    }}
                                                >
                                                    Reject
                                                </button>
                                                <button
                                                    className="btn-secondary"
                                                    onClick={async () => {
                                                        const input = window.prompt('Enter counter-offer amount in ETH:')
                                                        if (!input) return
                                                        try {
                                                            const ethers = (await import('ethers')).ethers
                                                            const signer = await provider.getSigner()
                                                            const newAmt = ethers.utils.parseEther(input)
                                                            const tx = await escrow.connect(signer).counterOffer(home.id, index, newAmt)
                                                            await tx.wait()
                                                            fetchDetails()
                                                        } catch (e) {
                                                            console.error(e)
                                                        }
                                                    }}
                                                >
                                                    Counter
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    
                    <hr/>
                    <h2>Overview</h2>
                    <p>{home.description}</p>
                    
                    <hr/>
                    <h2>Facts and Features</h2>
                    <ul>
                        {home.attributes.map((attribute, index) => (
                            <li key={index}>
                                <strong>{attribute.trait_type}</strong> {attribute.value}
                            </li>
                        ))}
                    </ul>
                </div>
                
                <button onClick={togglePop} className="home__close">
                    <img src={close} alt="Close"/>
                </button>
            </div>

            {showOfferModal && (
                <OfferModal
                    isOpen={showOfferModal}
                    onClose={() => setShowOfferModal(false)}
                    property={home}
                    escrow={escrow}
                    provider={provider}
                    account={account}
                    onOfferSubmitted={handleOfferSubmitted}
                />
            )}
        </div>
    );
}
export default Home;



