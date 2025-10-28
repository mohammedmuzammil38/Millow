//SPDX-License-Identifier: Unlicense
pragma solidity ^0.8.0;

interface IERC721 {
    function transferFrom(
        address _from,
        address _to,
        uint256 _id
    ) external;
}

enum PropertyCategory {
    Residential,
    Commercial,
    Land
}

enum OfferStatus {
    Pending,
    Accepted,
    Rejected,
    Countered
}

struct Offer {
    address offerer;
    uint256 amount;
    uint256 timestamp;
    OfferStatus status;
    string message;
}

contract Escrow {
    address payable public seller;
    address public inspector;
    address public lender;
    address public nftAddress;

    modifier onlyBuyer(uint256 _nftId) {
        require(msg.sender == buyer[_nftId], "Only buyer can call this function");
        _;
    }

    modifier onlySeller() {
        require(msg.sender == seller, "Only seller can call this function");
        _;
    }
    modifier onlyInspector() {
        require(msg.sender == inspector, "Only inspector can call this function");
        _;
    }
   
   mapping(uint256 => bool) public isListed;
   mapping(uint256 => address) public buyer;
   mapping(uint256 => uint256) public purchasePrices;
   mapping(uint256 => uint256) public escrowAmounts;
   mapping(uint256 => bool) public inspectionPassed;
   mapping(uint256 => mapping(address => bool)) public approval;
   mapping(uint256 => PropertyCategory) public propertyCategories;
   mapping(uint256 => uint256) public listingExpiry;
   mapping(uint256 => Offer[]) public offers;
   mapping(uint256 => mapping(address => uint256)) public offerCount;

    constructor(address _nftAddress, address payable _seller, address _inspector, address _lender) {
        nftAddress = _nftAddress;
        seller = _seller;
        inspector = _inspector;
        lender = _lender;
    }
    function list(uint256 _nftId, address _buyer, uint256 _purchasePrice, uint256 _escrowAmount, PropertyCategory _category, uint256 _expiryDays) public payable onlySeller {
        

        // Transfer NFT from seller to escrow contract
        IERC721(nftAddress).transferFrom(msg.sender, address(this), _nftId);
        isListed[_nftId] = true;
        purchasePrices[_nftId] = _purchasePrice;
        escrowAmounts[_nftId] = _escrowAmount;
        buyer[_nftId] = _buyer;
        propertyCategories[_nftId] = _category;
        listingExpiry[_nftId] = block.timestamp + (_expiryDays * 1 days);
    }

    function purchasePrice(uint256 _nftId) external view returns (uint256) {
        return purchasePrices[_nftId];
    }

    function escrowAmount(uint256 _nftId) external view returns (uint256) {
        return escrowAmounts[_nftId];
    }

    function getPropertyCategory(uint256 _nftId) external view returns (PropertyCategory) {
        return propertyCategories[_nftId];
    }

    function getListingExpiry(uint256 _nftId) external view returns (uint256) {
        return listingExpiry[_nftId];
    }

    function isListingExpired(uint256 _nftId) public view returns (bool) {
        return block.timestamp > listingExpiry[_nftId];
    }

    function getOffers(uint256 _nftId) external view returns (Offer[] memory) {
        return offers[_nftId];
    }

    function getOfferCount(uint256 _nftId) external view returns (uint256) {
        return offers[_nftId].length;
    }

    // Events
    event PropertyListed(uint256 indexed nftId, address indexed buyer, uint256 purchasePrice, PropertyCategory category, uint256 expiry);
    event OfferMade(uint256 indexed nftId, address indexed offerer, uint256 amount, string message);
    event OfferAccepted(uint256 indexed nftId, address indexed offerer, uint256 amount);
    event OfferRejected(uint256 indexed nftId, address indexed offerer);
    event CounterOfferMade(uint256 indexed nftId, address indexed offerer, uint256 newAmount);


    //put under modifier (onlyBuyer-payable escrow)
    function depositEarnest(uint256 _nftId) public payable onlyBuyer(_nftId) {
        require(msg.value >= escrowAmounts[_nftId]);
    }

    // Offer System Functions
    function makeOffer(uint256 _nftId, string memory _message) public payable {
        require(isListed[_nftId], "Property not listed");
        require(!isListingExpired(_nftId), "Listing expired");
        require(msg.sender != seller, "Seller cannot make offer on own property");
        require(msg.value > 0, "Offer amount must be greater than 0");
        
        Offer memory newOffer = Offer({
            offerer: msg.sender,
            amount: msg.value,
            timestamp: block.timestamp,
            status: OfferStatus.Pending,
            message: _message
        });
        
        offers[_nftId].push(newOffer);
        offerCount[_nftId][msg.sender]++;
        
        emit OfferMade(_nftId, msg.sender, msg.value, _message);
    }

    function acceptOffer(uint256 _nftId, uint256 _offerIndex) public onlySeller {
        require(isListed[_nftId], "Property not listed");
        require(_offerIndex < offers[_nftId].length, "Invalid offer index");
        require(offers[_nftId][_offerIndex].status == OfferStatus.Pending, "Offer not pending");
        
        Offer storage offer = offers[_nftId][_offerIndex];
        offer.status = OfferStatus.Accepted;
        
        // Update buyer to the offerer
        buyer[_nftId] = offer.offerer;
        
        emit OfferAccepted(_nftId, offer.offerer, offer.amount);
    }

    function rejectOffer(uint256 _nftId, uint256 _offerIndex) public onlySeller {
        require(isListed[_nftId], "Property not listed");
        require(_offerIndex < offers[_nftId].length, "Invalid offer index");
        require(offers[_nftId][_offerIndex].status == OfferStatus.Pending, "Offer not pending");
        
        Offer storage offer = offers[_nftId][_offerIndex];
        offer.status = OfferStatus.Rejected;
        
        // Refund the offer amount
        (bool success, ) = payable(offer.offerer).call{value: offer.amount}("");
        require(success, "Refund failed");
        
        emit OfferRejected(_nftId, offer.offerer);
    }

    function counterOffer(uint256 _nftId, uint256 _offerIndex, uint256 _newAmount) public onlySeller {
        require(isListed[_nftId], "Property not listed");
        require(_offerIndex < offers[_nftId].length, "Invalid offer index");
        require(offers[_nftId][_offerIndex].status == OfferStatus.Pending, "Offer not pending");
        require(_newAmount > offers[_nftId][_offerIndex].amount, "Counter offer must be higher");
        
        Offer storage offer = offers[_nftId][_offerIndex];
        offer.amount = _newAmount;
        offer.status = OfferStatus.Countered;
        
        emit CounterOfferMade(_nftId, offer.offerer, _newAmount);
    }
    function updateInspectionStatus(uint256 _nftId, bool _passed) public onlyInspector() {
        inspectionPassed[_nftId] = _passed;
    }
    //Approve sale by buyer, seller or lender
    function approveSale(uint256 _nftId) public {
        require(
            msg.sender == buyer[_nftId] ||
            msg.sender == seller ||
            msg.sender == lender,
            "Not authorized"
        );
        approval[_nftId][msg.sender] = true;
    }

    
    //finalize sale 
    // -> Require inspection status (add more items here, like appraisal)
    // ->Require sale to be authorized
    // ->Require funds to be correct amount
   // -> Transfer NFT to buyer
   // -> Transfer Funds to Seller
    function finalizeSale(uint256 _nftId) public  {
        require(inspectionPassed[_nftId]);
        require(approval [_nftId][buyer [_nftId]]);
        require(approval[_nftId][seller]);
        require(approval[_nftId][lender]);
        require(address(this).balance >= purchasePrices[_nftId]);
        require(!isListingExpired(_nftId), "Listing has expired");
        
        isListed[_nftId] = false;

        (bool success, ) = payable(seller).call{value: address(this).balance}("");
        require(success);

        //transfer nft from escrow contract to buyer
        IERC721(nftAddress).transferFrom(address(this), buyer[_nftId], _nftId);
    }
    // Cancel Sale (handle earnest deposit)
// -> if inspection status is not approved,then refund, otherwise send to seller
    function cancelSale(uint256 _nftId) public onlyBuyer(_nftId) {
        require(!inspectionPassed[_nftId]);
        require(approval[_nftId][buyer[_nftId]]);
        require(approval[_nftId][seller]);
        require(approval[_nftId][lender]);
        require(address(this).balance >= purchasePrices[_nftId]);
        isListed[_nftId] = false;
    }
    receive() external payable {}
    function getBalance() public view returns (uint256) {
        return address(this).balance;
    }
}
