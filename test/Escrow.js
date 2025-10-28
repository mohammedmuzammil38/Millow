const { expect } = require('chai');
const { ethers } = require('hardhat');

const tokens = (n) => {
    return ethers.utils.parseUnits(n.toString(), 'ether')
}

describe('Escrow', () => {
    let buyer, seller, inspector, lender
    let realEstate, escrow

    beforeEach(async () => {
        [buyer, seller,inspector,lender]= await ethers.getSigners()
        
        //deploy Real Estate 
       const RealEstate= await ethers.getContractFactory("RealEstate")
       realEstate = await RealEstate.deploy();
       await realEstate.deployed()
       const realEstateAddress = realEstate.address
       //mint
       let Transaction = await realEstate.connect(seller).mint("https://ipfs.io/ipfs/QmQVcpsjrA6cr1iJjZAodYwmPekYgbnXGo4DFubJiLc2EB/1.json", 0); // 0 = Residential
       await Transaction.wait();
       const EscrowFactory = await ethers.getContractFactory("Escrow")
       escrow = await EscrowFactory.deploy(realEstateAddress, seller.address, inspector.address, lender.address)
       await escrow.deployed()
       //approve property
        transaction = await realEstate.connect(seller).approve(escrow.address, 1)
        await transaction.wait()

        //list property
        transaction = await escrow.connect(seller).list(
            1,
            buyer.address,
            tokens(10),
            tokens(5),
            0, // Residential category
            30, // 30 days expiry
            { value: tokens(5) }
        )
        await transaction.wait()

    })
describe("Deployment", () => {

    it ("Returns NFT address",async () => {
        const result = await escrow.nftAddress()
        expect(result).to.equal(realEstate.address)
        
    })
    it ("Returns Seller address",async () => {
        const result = await escrow.seller()
        expect(result).to.equal(seller.address)
    })
    it ("Returns Inspector address",async () => {
        const result = await escrow.inspector()
        expect(result).to.equal(inspector.address)
    })
    it ("Returns Lender address",async () => {
        const result = await escrow.lender()
        expect(result).to.equal(lender.address)
    })
    describe("Listing", () => {
        it ("Updates as listed",async () => {
            const result = await escrow.isListed(1)
            expect(result).to.equal(true)
        })
        it ("Updates the Ownership",async () => {
            expect(await realEstate.ownerOf(1)).to.be.equal(escrow.address)
        })
        it("Returns the Buyer",async () => {
            const result = await escrow.buyer(1)
            expect(result).to.equal(buyer.address)
        })
        it("Returns the Purchase Price",async () => {
            const result = await escrow.purchasePrice(1)
            expect(result).to.equal(tokens(10))
        })
        it("Returns the Escrow Amount",async () => {
            const result = await escrow.escrowAmount(1)
            expect(result).to.equal(tokens(5))
        })
        it("Returns the Property Category",async () => {
            const result = await escrow.getPropertyCategory(1)
            expect(result).to.equal(0) // 0 = Residential
        })
        it("Returns the Listing Expiry",async () => {
            const result = await escrow.getListingExpiry(1)
            expect(result).to.be.greaterThan(0)
        })
        it("Checks if listing is not expired",async () => {
            const result = await escrow.isListingExpired(1)
            expect(result).to.equal(false)
        })
        describe ("Deposits", () => {
            it ("Updates contract balance",async () => {
                const transaction = await escrow.connect(buyer).depositEarnest(1, { value: tokens(5) })
                await transaction.wait()
                const result = await ethers.provider.getBalance(escrow.address)
                expect(result).to.equal(tokens(10))
            })
            
       describe ("Inspection", () => {
        it ("Updates inspection status",async () => {
            const transaction = await escrow.connect(inspector).updateInspectionStatus(1, true)
            await transaction.wait()
            const result = await escrow.inspectionPassed(1)
            expect(result).to.equal(true)
        })
        describe ("Approval", () => {
            it ("Updates approval status",async () => {
                const tx1 = await escrow.connect(buyer).approveSale(1)
                await tx1.wait()
                const tx2 = await escrow.connect(seller).approveSale(1)
                await tx2.wait()
                const tx3 = await escrow.connect(lender).approveSale(1)
                await tx3.wait()

                 expect (await escrow.approval(1, buyer.address)).to.equal(true)
                 expect (await escrow.approval(1, seller.address)).to.equal(true)
                 expect (await escrow.approval(1, lender.address)).to.equal(true)
            })
        })
        describe("Offers", () => {
            it("Allows making an offer", async () => {
                const offerAmount = tokens(8)
                const transaction = await escrow.connect(buyer).makeOffer(1, "I'm interested in this property", { value: offerAmount })
                await transaction.wait()
                
                const offers = await escrow.getOffers(1)
                expect(offers.length).to.equal(1)
                expect(offers[0].offerer).to.equal(buyer.address)
                expect(offers[0].amount).to.equal(offerAmount)
                expect(offers[0].status).to.equal(0) // Pending
            })
            
            it("Allows seller to accept an offer", async () => {
                const offerAmount = tokens(8)
                await escrow.connect(buyer).makeOffer(1, "I'm interested in this property", { value: offerAmount })
                
                const transaction = await escrow.connect(seller).acceptOffer(1, 0)
                await transaction.wait()
                
                const offers = await escrow.getOffers(1)
                expect(offers[0].status).to.equal(1) // Accepted
            })
            
            it("Allows seller to reject an offer", async () => {
                const offerAmount = tokens(8)
                await escrow.connect(buyer).makeOffer(1, "I'm interested in this property", { value: offerAmount })
                
                const transaction = await escrow.connect(seller).rejectOffer(1, 0)
                await transaction.wait()
                
                const offers = await escrow.getOffers(1)
                expect(offers[0].status).to.equal(2) // Rejected
            })
            
            it("Allows seller to make counter offer", async () => {
                const offerAmount = tokens(8)
                await escrow.connect(buyer).makeOffer(1, "I'm interested in this property", { value: offerAmount })
                
                const counterAmount = tokens(9)
                const transaction = await escrow.connect(seller).counterOffer(1, 0, counterAmount)
                await transaction.wait()
                
                const offers = await escrow.getOffers(1)
                expect(offers[0].amount).to.equal(counterAmount)
                expect(offers[0].status).to.equal(3) // Countered
            })
        })
         describe("Sale", () => {
             beforeEach(async () => {
                 const tx1 = await escrow.connect(buyer).depositEarnest(1, { value: tokens(5) })
                 await tx1.wait()
                 const tx2 = await escrow.connect(inspector).updateInspectionStatus(1, true)
                 await tx2.wait()
                 const tx3 = await escrow.connect(buyer).approveSale(1)
                 await tx3.wait()
                 const tx4 = await escrow.connect(seller).approveSale(1)
                 await tx4.wait()
                 const tx5 = await escrow.connect(lender).approveSale(1)
                 await tx5.wait()

                 const fundTx = await lender.sendTransaction({ to: escrow.address, value: tokens(5) })
                 await fundTx.wait()

                 const finalizeTx = await escrow.connect(buyer).finalizeSale(1)
                 await finalizeTx.wait()
         })
         it("Updates ownership",async () => {
            expect(await realEstate.ownerOf(1)).to.be.equal(buyer.address)
         })
        it("Updates balances",async () => {
            expect(await escrow.getBalance()).to.be.equal(0)
})
})
})
})
})
})
})
