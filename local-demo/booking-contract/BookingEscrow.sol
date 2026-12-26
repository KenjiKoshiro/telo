// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/// Minimal ABI subset of Kleros V2 IArbitratorV2; see kleros/kleros-v2 contracts specs.
interface IKlerosV2 {
    function arbitrationCost(bytes calldata extraData) external view returns (uint256);
    function createDispute(uint256 choices, bytes calldata extraData) external payable returns (uint256);
}
interface IToken {
    function balanceOf(address who) external view returns(uint256);
    function transfer(address to,uint256 amount) external returns(bool);
    function transferFrom(address from,address to,uint256 amount) external returns(bool);
}
/// @notice Hackathon testnet prototype. Not audited. No production or real-money use.
/// @dev Parties and booking reporter are immutable. Kleros has final authority only for challenged bookings.
/// A no-show is an explicit provider attestation, not an inference from missing data.
contract BookingEscrow {
    uint256 public constant MAX_AMOUNT=100_000_000; // 100 USDC, six decimals
    uint256 public constant MAX_BOOKINGS=1000;
    // Declared event signatures are compatible with Kleros V2 arbitrable interface.
    event DisputeRequest(IKlerosV2 indexed _arbitrator,uint256 indexed _arbitratorDisputeID,uint256 _externalDisputeID,uint256 _templateId,string _templateUri);
    event Ruling(IKlerosV2 indexed _arbitrator,uint256 indexed _disputeID,uint256 _ruling);
    event BookingCreated(uint256 indexed id,address indexed buyer,address indexed provider,uint256 amount,uint64 bookingAt,bool quick);
    event OutcomeReported(uint256 indexed id,uint8 outcome,uint64 challengeUntil);
    event BookingSettled(uint256 indexed id,uint256 buyerRefund,uint256 providerPayout);
    enum State{Held,Challenge,Disputed,Settled}
    enum Outcome{Unreported,CheckedIn,NoShow}
    struct Booking{
        uint128 amount;
        uint64 bookingAt;
        uint64 challengeUntil;
        State state;
        Outcome outcome;
        bool quick;
        uint256 disputeId;
        uint128 buyerRefund;
        uint128 providerPayout;
    }
    IToken public immutable token;
    address public immutable buyer;
    address public immutable provider;
    address public immutable reporter;
    IKlerosV2 public immutable arbitrator;
    bytes public extraData;
    uint256 public immutable templateId;
    string public policyUri;
    Booking[] public bookings;
    mapping(uint256=>uint256) private disputeToBookingPlusOne;
    uint256 private locked=1;
    modifier nonReentrant(){require(locked==1,"reentrant");locked=2;_;locked=1;}
    modifier onlyParty(){require(msg.sender==buyer||msg.sender==provider,"party");_;}
    constructor(address usdc,address buyer_,address provider_,address reporter_,address kleros,bytes memory extra,uint256 templateId_,string memory policyUri_){
        require(usdc.code.length!=0&&kleros.code.length!=0,"contracts");
        require(buyer_!=address(0)&&provider_!=address(0)&&reporter_!=address(0)&&buyer_!=provider_&&reporter_!=buyer_&&reporter_!=provider_,"parties");
        require(bytes(policyUri_).length!=0,"policy");
        token=IToken(usdc);buyer=buyer_;provider=provider_;reporter=reporter_;arbitrator=IKlerosV2(kleros);extraData=extra;templateId=templateId_;policyUri=policyUri_;
    }
    function count() external view returns(uint256){return bookings.length;}
    function quoteFee() external view returns(uint256){return arbitrator.arbitrationCost(extraData);}
    function createBooking(uint128 amount,uint64 bookingAt,bool quick) external nonReentrant returns(uint256 id){
        require(msg.sender==buyer,"buyer");
        require(amount>0&&amount<=MAX_AMOUNT,"amount");
        require(bookings.length<MAX_BOOKINGS,"limit");
        require(bookingAt>=block.timestamp+10&&bookingAt<=block.timestamp+365 days,"date");
        // In quick mode, create a booking shortly in the future; the UTC timestamp is still on-chain.
        if(quick)require(bookingAt<=block.timestamp+300,"quick");
        uint256 beforeBalance=token.balanceOf(address(this));
        require(token.transferFrom(buyer,address(this),amount),"transfer");
        require(token.balanceOf(address(this))-beforeBalance==amount,"exact amount");
        id=bookings.length;
        bookings.push(Booking(amount,bookingAt,0,State.Held,Outcome.Unreported,quick,0,0,0));
        emit BookingCreated(id,buyer,provider,amount,bookingAt,quick);
    }
    /// @dev Only the narrow, separately configured trusted booking reporter can attest.
    function reportOutcome(uint256 id,Outcome outcome) external nonReentrant {
        require(msg.sender==reporter,"reporter");
        Booking storage b=bookings[id];
        require(b.state==State.Held&&block.timestamp>=b.bookingAt,"not eligible");
        require(outcome==Outcome.CheckedIn||outcome==Outcome.NoShow,"outcome");
        b.outcome=outcome;b.state=State.Challenge;
        b.challengeUntil=uint64(block.timestamp+(b.quick?30 seconds:1 days));
        emit OutcomeReported(id,uint8(outcome),b.challengeUntil);
    }
    /// @dev Permissionless trigger after immutable challenge window. Can't pay arbitrarily or before date.
    function settle(uint256 id) external nonReentrant {
        Booking storage b=bookings[id];
        require(b.state==State.Challenge&&block.timestamp>=b.challengeUntil,"not eligible");
        payout(id,b.outcome==Outcome.CheckedIn?1:2);
    }
    /// @dev A party disputes before expiry and pays the exact live Kleros fee. The callback is authoritative.
    function challenge(uint256 id) external payable onlyParty nonReentrant {
        Booking storage b=bookings[id];
        require((b.state==State.Challenge&&block.timestamp<b.challengeUntil)||(b.state==State.Held&&block.timestamp>=uint256(b.bookingAt)+(b.quick?60 seconds:1 days)),"challenge closed");
        uint256 fee=arbitrator.arbitrationCost(extraData);
        require(msg.value==fee,"exact fee");
        b.state=State.Disputed;
        uint256 disputeId=arbitrator.createDispute{value:fee}(2,extraData);
        require(disputeToBookingPlusOne[disputeId]==0,"duplicate dispute");
        b.disputeId=disputeId;disputeToBookingPlusOne[disputeId]=id+1;
        emit DisputeRequest(arbitrator,disputeId,evidenceGroup(id),templateId,"");
    }
    function evidenceGroup(uint256 id) public view returns(uint256){return uint256(keccak256(abi.encodePacked(address(this),id)));}
    function rule(uint256 disputeId,uint256 ruling) external nonReentrant {
        require(msg.sender==address(arbitrator),"arbitrator");
        uint256 mapped=disputeToBookingPlusOne[disputeId];require(mapped!=0,"dispute");
        Booking storage b=bookings[mapped-1];require(b.state==State.Disputed&&b.disputeId==disputeId,"state");
        require(ruling<=2,"invalid ruling");
        // 1 = checked-in: 100% provider. 2 = confirmed no-show: 50/50.
        // 0 = refused/no substantive ruling: keep the contractual 50/50 default, disclosed in terms.
        emit Ruling(arbitrator,disputeId,ruling);
        payout(mapped-1,ruling==1?1:2);
    }
    function payout(uint256 id,uint256 choice) private {
        Booking storage b=bookings[id];
        uint256 amount=b.amount; uint256 refund=choice==1?0:amount/2; uint256 remainder=amount-refund;
        b.state=State.Settled;b.buyerRefund=uint128(refund);b.providerPayout=uint128(remainder);
        if(refund!=0)require(token.transfer(buyer,refund),"refund transfer");
        if(remainder!=0)require(token.transfer(provider,remainder),"provider transfer");
        emit BookingSettled(id,refund,remainder);
    }
}
