# 🏠 Millow - Luxury Real Estate Platform

A professional, blockchain-powered luxury real estate platform built with React and Ethereum smart contracts.

![Luxury Real Estate Platform](https://img.shields.io/badge/Platform-Luxury%20Real%20Estate-gold?style=for-the-badge&logo=ethereum)
![React](https://img.shields.io/badge/React-18.0-blue?style=for-the-badge&logo=react)
![Solidity](https://img.shields.io/badge/Solidity-0.8.0-orange?style=for-the-badge&logo=solidity)
![Hardhat](https://img.shields.io/badge/Hardhat-Development-yellow?style=for-the-badge&logo=hardhat)

## ✨ Features

### 🎨 Luxury Design System
- **Premium Color Scheme**: Navy blue, gold, and cream palette
- **Professional Typography**: Playfair Display + Poppins fonts
- **Smooth Animations**: Hover effects and transitions
- **Mobile-First Design**: Fully responsive across all devices

### 🏠 Property Management
- **Property Categories**: Residential, Commercial, Land
- **Advanced Filtering**: Price, bedrooms, bathrooms, square footage
- **Smart Sorting**: Newest, price, size, category
- **Search Functionality**: Find properties by name or description

### 💰 Offer & Bidding System
- **Make Offers**: Submit offers with custom amounts and messages
- **Accept/Reject**: Sellers can manage incoming offers
- **Counter Offers**: Negotiate prices through the platform
- **Offer History**: Track all offer activities

### 🖼️ Image Gallery
- **Lightbox Modal**: Full-screen image viewing
- **Keyboard Navigation**: ESC to close, arrows to navigate
- **Smooth Transitions**: Professional image carousel
- **Multiple Images**: Support for property photo galleries

### 📊 User Dashboard
- **Portfolio Management**: View owned properties
- **Offer Tracking**: Sent and received offers
- **Transaction History**: Complete purchase records
- **Real-time Updates**: Live blockchain data

### 🔒 Blockchain Integration
- **Smart Contracts**: Escrow and Real Estate NFT contracts
- **Role-Based Access**: Buyer, Seller, Inspector, Lender roles
- **Secure Transactions**: Ethereum blockchain security
- **Real-time Updates**: Live contract state monitoring

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MetaMask browser extension
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/mohammedmuzammil38/Millow.git
   cd Millow
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start Hardhat node**
   ```bash
   npx hardhat node
   ```

4. **Deploy contracts** (in a new terminal)
   ```bash
   npx hardhat run scripts/deploy.js --network localhost
   ```

5. **Start React app**
   ```bash
   npm start
   ```

6. **Connect MetaMask**
   - Add network: `http://localhost:8545`
   - Import test accounts using private keys from Hardhat output

## 🎯 Testing the Platform

### Test Accounts
- **Account #0 (Buyer)**: `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`
- **Account #1 (Seller)**: `0x70997970C51812dc3A010C7d01b50e0d17dc79C8`
- **Account #2 (Inspector)**: `0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC`
- **Account #3 (Lender)**: `0x90F79bf6EB2c4f870365E785982E1f101E93b906`

### Complete Purchase Workflow
1. **Connect as Buyer** → Click "Complete Purchase"
2. **Switch to Inspector** → Click "Approve inspection"
3. **Switch to Lender** → Click "Approve & lend"
4. **Switch to Seller** → Click "Approve & sell"
5. **Any Role** → Click "Finalize Sale" to complete transaction

## 🛠️ Technical Stack

### Frontend
- **React 18**: Modern React with hooks
- **Ethers.js**: Ethereum blockchain interaction
- **CSS3**: Custom luxury design system
- **Responsive Design**: Mobile-first approach

### Backend
- **Solidity**: Smart contract development
- **Hardhat**: Development environment
- **OpenZeppelin**: Secure contract libraries
- **ERC721**: NFT standard implementation

### Smart Contracts
- **RealEstate.sol**: NFT contract with categories
- **Escrow.sol**: Purchase management with roles
- **Offer System**: Complete bidding functionality
- **Expiration System**: Time-based listing expiry

## 📁 Project Structure

```
millow/
├── contracts/           # Smart contracts
│   ├── Escrow.sol      # Escrow contract
│   └── RealEstate.sol  # NFT contract
├── src/
│   ├── components/     # React components
│   │   ├── Dashboard.js
│   │   ├── Gallery.js
│   │   ├── Filter.js
│   │   └── ...
│   ├── abis/          # Contract ABIs
│   ├── utils/         # Utility functions
│   └── App.js         # Main application
├── scripts/           # Deployment scripts
├── test/             # Contract tests
└── metadata/         # Property metadata
```

## 🎨 Design System

### Colors
- **Primary Navy**: `#1a237e`
- **Gold Accent**: `#ffc107`
- **Cream Background**: `#fafafa`
- **Success Green**: `#4caf50`
- **Error Red**: `#f44336`

### Typography
- **Headings**: Playfair Display (serif)
- **Body**: Poppins (sans-serif)
- **Monospace**: Source Code Pro

### Components
- **Buttons**: Rounded corners, hover effects
- **Cards**: Subtle shadows, smooth transitions
- **Modals**: Backdrop blur, smooth animations
- **Forms**: Clean inputs, validation states

## 🔧 Development

### Running Tests
```bash
npx hardhat test
```

### Compiling Contracts
```bash
npx hardhat compile
```

### Linting
```bash
npm run lint
```

## 📱 Mobile Support

The platform is fully responsive with:
- **Mobile Navigation**: Collapsible menu
- **Touch Gestures**: Swipe navigation
- **Responsive Grid**: Adaptive property cards
- **Mobile Modals**: Full-screen overlays

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Dapp University**: Original project structure
- **OpenZeppelin**: Secure contract libraries
- **React Community**: Component patterns
- **Ethereum Foundation**: Blockchain technology

## 📞 Support

For support, email mohammedmuzammil38@gmail.com or create an issue on GitHub.

---

**Built with ❤️ by Mohammed Muzammil**

*Transforming real estate with blockchain technology*