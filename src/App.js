import { useEffect, useState } from 'react';
import { ethers } from 'ethers';

// Components
import Navigation from './components/Navigation';
import Search from './components/Search';
import Home from './components/Home';
import Filter from './components/Filter';
import PropertyCard from './components/PropertyCard';
import Stats from './components/Stats';
import Dashboard from './components/Dashboard';

// ABIs
import RealEstateABI from './abis/RealEstate.json'
import EscrowABI from './abis/Escrow.json'

// Config
import config from './config.json';

// Utils
import { filterProperties, sortProperties, searchProperties } from './utils/filters';

function App() {
  const [provider, setProvider] = useState(null)
  const [account, setAccount] = useState(null)
  const [escrow, setEscrow] = useState(null)
  const [realEstate, setRealEstate] = useState(null)
  const [homes, setHomes] = useState([])
  const [filteredHomes, setFilteredHomes] = useState([])
  const [home, setHome] = useState(null)
  const [toggle, setToggle] = useState(false)
  const [showDashboard, setShowDashboard] = useState(false)
  const [filters, setFilters] = useState({
    priceMin: '',
    priceMax: '',
    bedrooms: '',
    bathrooms: '',
    sqftMin: '',
    sqftMax: '',
    category: 'all'
  })
  const [sortBy, setSortBy] = useState('newest')
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)


  // Load blockchain data and properties
  useEffect(() => {
    const loadBlockchainData = async () => {
      setLoading(true)
      try {
        const provider = new ethers.providers.Web3Provider(window.ethereum)
        setProvider(provider)
       
        const network = await provider.getNetwork()
        console.log('Connected to network:', network.chainId)
        
        // Check if we have config for this network
        if (!config[network.chainId]) {
          throw new Error(`No contract configuration found for network ${network.chainId}. Please make sure you're connected to the correct network.`)
        }
        
        const realEstateContract = new ethers.Contract(config[network.chainId].realEstate.address, RealEstateABI.abi, provider)
        setRealEstate(realEstateContract)
        
        const totalSupply = await realEstateContract.totalSupply()
        const homes = []
        
        for (var i = 1; i <= totalSupply.toNumber(); i++) {
          try {
            const uri = await realEstateContract.tokenURI(i)
            const response = await fetch(uri)
            const metadata = await response.json()
            
            // Get category from contract
            let category = 0 // Default to Residential
            try {
              category = await realEstateContract.getPropertyCategory(i)
            } catch (err) {
              console.warn(`Could not get category for token ${i}:`, err)
            }
            
            homes.push({ ...metadata, id: i, category })
          } catch (err) {
            console.warn(`Could not load metadata for token ${i}:`, err)
          }
        }
        
        setHomes(homes)
        setFilteredHomes(homes)
        
        const escrowContract = new ethers.Contract(config[network.chainId].escrow.address, EscrowABI.abi, provider)
        setEscrow(escrowContract)

        if (!window.ethereum) {
          console.warn('No injected wallet found')
          return
        }
        
        const chainIdHex = await window.ethereum.request({ method: 'eth_chainId' })
        const networkId = parseInt(chainIdHex, 16).toString()
        const networkData = config[networkId]
        console.log(networkData)

        window.ethereum.on('accountsChanged', (accounts) => {
          const nextAccount = ethers.utils.getAddress(accounts[0])
          setAccount(nextAccount)
        })
        
      } catch (error) {
        console.error('Error loading blockchain data:', error)
      } finally {
        setLoading(false)
      }
    }
    loadBlockchainData()
  }, [])

  // Apply filters and sorting when dependencies change
  useEffect(() => {
    let processedHomes = homes

    // Apply search filter
    if (searchTerm) {
      processedHomes = searchProperties(processedHomes, searchTerm)
    }

    // Apply property filters
    processedHomes = filterProperties(processedHomes, filters)

    // Apply sorting
    processedHomes = sortProperties(processedHomes, sortBy)

    setFilteredHomes(processedHomes)
  }, [homes, filters, sortBy, searchTerm])

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters)
  }

  const handleSortChange = (newSortBy) => {
    setSortBy(newSortBy)
  }

  const handleSearchChange = (term) => {
    setSearchTerm(term)
  }
  const togglePop = (home) => {
    setHome(home)
    toggle ? setToggle(false) : setToggle(true)
  }

  const toggleDashboard = () => {
    setShowDashboard(!showDashboard)
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading">Loading luxury properties...</div>
      </div>
    )
  }

  if (showDashboard) {
    return (
      <div>
        <Navigation 
          account={account} 
          setAccount={setAccount}
          onDashboardClick={toggleDashboard}
          showDashboard={showDashboard}
        />
        <Dashboard 
          account={account}
          provider={provider}
          escrow={escrow}
          realEstate={realEstate}
        />
      </div>
    )
  }

  return (
    <div>
      <Navigation 
        account={account} 
        setAccount={setAccount}
        onDashboardClick={toggleDashboard}
        showDashboard={showDashboard}
      />
      
      <Search onSearchChange={handleSearchChange} />
      
      <div className="main-content">
        <div className="content-wrapper">
          <div className="sidebar">
            <Filter 
              onFilterChange={handleFilterChange}
              onSortChange={handleSortChange}
            />
          </div>
          
          <div className="main-area">
            <Stats homes={homes} escrow={escrow} />
            
            <div className='cards__section'>
              <div className="section-header">
                <h3>Luxury Properties</h3>
                <p className="results-count">
                  {filteredHomes.length} of {homes.length} properties
                </p>
              </div>
              
              <div className='cards'>
                {filteredHomes.map((home, index) => (
                  <PropertyCard 
                    key={home.id} 
                    home={home} 
                    onClick={() => togglePop(home)} 
                  />
                ))}
              </div>
              
              {filteredHomes.length === 0 && (
                <div className="empty-state">
                  <h3>No properties found</h3>
                  <p>Try adjusting your filters or search terms</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {toggle && (
        <Home 
          home={home} 
          provider={provider} 
          account={account} 
          escrow={escrow} 
          realEstate={realEstate}
          togglePop={togglePop}
        />
      )}
    </div>
  );
}

export default App;
