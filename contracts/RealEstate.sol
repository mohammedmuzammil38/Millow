//SPDX-License-Identifier: Unlicense
pragma solidity ^0.8.0;
import "@openzeppelin/contracts/utils/Counters.sol";    
import "@openzeppelin/contracts/token/ERC721/ERC721.sol";   
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";

enum PropertyCategory {
    Residential,
    Commercial,
    Land
}


contract RealEstate is ERC721URIStorage{
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIds;
    mapping(uint256 => string) private _tokenURIs;
    mapping(uint256 => PropertyCategory) private _propertyCategories;
    address private _owner;
    
    event PropertyMinted(uint256 indexed tokenId, address indexed owner, PropertyCategory category);
    event CategoryUpdated(uint256 indexed tokenId, PropertyCategory newCategory);
    
    constructor() ERC721("RealEstate", "RE") {
        _owner = msg.sender;
    }
    
    function mint(string memory tokenURI, PropertyCategory category) public returns (uint256) {
        _tokenIds.increment();
        uint256 tokenId = _tokenIds.current();
        _mint(msg.sender, tokenId);
        _setTokenURI(tokenId, tokenURI);
        _propertyCategories[tokenId] = category;
        
        emit PropertyMinted(tokenId, msg.sender, category);
        return tokenId;
    }
    
    function updateCategory(uint256 tokenId, PropertyCategory newCategory) public {
        require(_exists(tokenId), "Token does not exist");
        require(ownerOf(tokenId) == msg.sender, "Only owner can update category");
        
        _propertyCategories[tokenId] = newCategory;
        emit CategoryUpdated(tokenId, newCategory);
    }
    
    function getPropertyCategory(uint256 tokenId) public view returns (PropertyCategory) {
        require(_exists(tokenId), "Token does not exist");
        return _propertyCategories[tokenId];
    }
    
    function totalSupply() public view returns (uint256) {
        return _tokenIds.current();
    }

}
