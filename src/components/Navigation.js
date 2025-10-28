import logo from '../assets/logo.svg';

const Navigation = ({ account, setAccount, onDashboardClick, showDashboard }) => {
    const connectHandler = async () => {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
        setAccount(accounts[0])
    }

    return (
        <nav>
            <ul className='nav__links'>
                <li><a href="#/buy">Buy</a></li>
                <li><a href="#/rent">Rent</a></li>
                <li><a href="#/sell">Sell</a></li>
            </ul>
            <div className='nav__brand'>
                <img src={logo} alt="Logo" />
                <h1>Millow</h1>
            </div>
            <div className="nav__actions">
                {account && (
                    <button 
                        className="nav__dashboard" 
                        onClick={onDashboardClick}
                    >
                        {showDashboard ? 'Properties' : 'Dashboard'}
                    </button>
                )}
                {account ? (
                    <button type="button" className='nav__connect' onClick={() => setAccount(null)}>
                        {account.slice(0, 6)}...{account.slice(account.length - 4)}
                    </button>
                ) : (
                    <button type="button" className='nav__connect' onClick={connectHandler}>
                        Connect
                    </button>
                )}
            </div>
        </nav>
    )
}

export default Navigation;
