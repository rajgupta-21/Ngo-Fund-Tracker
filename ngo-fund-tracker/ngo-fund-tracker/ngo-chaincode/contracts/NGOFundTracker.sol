// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract NGOFundTracker {
    struct NGO {
        string name;
        string description;
        address payable wallet;
        bool isRegistered;
        uint256 totalReceived;
        uint256 totalSpent;
    }

    struct Donation {
        address donor;
        address ngo;
        uint256 amount;
        string message;
        uint256 timestamp;
    }

    struct Spend {
        address ngo;
        uint256 amount;
        string description;
        string category;
        uint256 timestamp;
    }

    address public owner;
    uint256 public donationCount;
    uint256 public spendCount;
    uint256 public ngoCount;

    mapping(address => NGO) public ngos;
    mapping(uint256 => Donation) public donations;
    mapping(uint256 => Spend) public spends;
    mapping(address => uint256[]) public donorDonations;
    mapping(address => uint256[]) public ngoDonations;
    mapping(address => uint256[]) public ngoSpends;

    address[] public ngoList;

    event NGORegistered(address indexed ngoAddress, string name);
    event DonationMade(uint256 indexed donationId, address indexed donor, address indexed ngo, uint256 amount);
    event SpendRecorded(uint256 indexed spendId, address indexed ngo, uint256 amount, string description);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not contract owner");
        _;
    }

    modifier onlyRegisteredNGO() {
        require(ngos[msg.sender].isRegistered, "Not a registered NGO");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function registerNGO(address payable _wallet, string memory _name, string memory _description) external {
        require(!ngos[_wallet].isRegistered, "NGO already registered");
        require(bytes(_name).length > 0, "Name required");

        ngos[_wallet] = NGO({
            name: _name,
            description: _description,
            wallet: _wallet,
            isRegistered: true,
            totalReceived: 0,
            totalSpent: 0
        });

        ngoList.push(_wallet);
        ngoCount++;

        emit NGORegistered(_wallet, _name);
    }

    function donate(address payable _ngo, string memory _message) external payable {
        require(msg.value > 0, "Donation must be > 0");
        require(ngos[_ngo].isRegistered, "NGO not registered");

        uint256 id = donationCount++;
        donations[id] = Donation({
            donor: msg.sender,
            ngo: _ngo,
            amount: msg.value,
            message: _message,
            timestamp: block.timestamp
        });

        donorDonations[msg.sender].push(id);
        ngoDonations[_ngo].push(id);
        ngos[_ngo].totalReceived += msg.value;

        _ngo.transfer(msg.value);

        emit DonationMade(id, msg.sender, _ngo, msg.value);
    }

    function recordSpend(uint256 _amount, string memory _description, string memory _category) external onlyRegisteredNGO {
        NGO storage ngo = ngos[msg.sender];
        require(ngo.totalReceived - ngo.totalSpent >= _amount, "Insufficient balance");

        uint256 id = spendCount++;
        spends[id] = Spend({
            ngo: msg.sender,
            amount: _amount,
            description: _description,
            category: _category,
            timestamp: block.timestamp
        });

        ngoSpends[msg.sender].push(id);
        ngo.totalSpent += _amount;

        emit SpendRecorded(id, msg.sender, _amount, _description);
    }

    function getNGOList() external view returns (address[] memory) {
        return ngoList;
    }

    function getDonorDonations(address _donor) external view returns (uint256[] memory) {
        return donorDonations[_donor];
    }

    function getNGODonations(address _ngo) external view returns (uint256[] memory) {
        return ngoDonations[_ngo];
    }

    function getNGOSpends(address _ngo) external view returns (uint256[] memory) {
        return ngoSpends[_ngo];
    }

    function getNGOBalance(address _ngo) external view returns (uint256) {
        NGO storage ngo = ngos[_ngo];
        return ngo.totalReceived - ngo.totalSpent;
    }
}
