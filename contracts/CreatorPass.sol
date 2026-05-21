// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Base64.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

contract CreatorPass is ERC721, Ownable {
    using Strings for uint256;
    using Strings for address;

    struct PassType {
        uint256 id;
        address creator;
        string title;
        string description;
        string imageURI;
        uint256 price; // Denominated in Mock USD (ERC20)
        bool active;
        uint256 totalMinted;
    }

    // Payment token (Mock USD)
    IERC20 public paymentToken;

    // Auto-incrementing counters
    uint256 private _nextPassId = 1;
    uint256 private _nextTokenId = 1;

    // Mappings
    mapping(uint256 => PassType) public passTypes;
    mapping(uint256 => uint256) public tokenToPassType; // tokenId -> passId

    // Events
    event PassCreated(
        uint256 indexed passId,
        address indexed creator,
        string title,
        uint256 price,
        string imageURI
    );
    event PassMinted(
        uint256 indexed tokenId,
        uint256 indexed passId,
        address indexed recipient,
        address creator
    );
    event PaymentTokenUpdated(address indexed newToken);

    constructor(
        address _paymentTokenAddress,
        address _initialOwner
    ) ERC721("MintPass Creator Pass", "MPASS") Ownable(_initialOwner) {
        paymentToken = IERC20(_paymentTokenAddress);
    }

    /**
     * @notice Allows a creator to register a new membership pass
     * @param _title The title/name of the pass
     * @param _description A short description of the pass
     * @param _price The cost to mint in Mock USD
     * @param _imageURI The image/metadata artwork link for this pass
     */
    function createPass(
        string calldata _title,
        string calldata _description,
        uint256 _price,
        string calldata _imageURI
    ) external returns (uint256) {
        require(bytes(_title).length > 0, "Title cannot be empty");
        require(bytes(_imageURI).length > 0, "Image URI cannot be empty");

        uint256 passId = _nextPassId;
        passTypes[passId] = PassType({
            id: passId,
            creator: msg.sender,
            title: _title,
            description: _description,
            imageURI: _imageURI,
            price: _price,
            active: true,
            totalMinted: 0
        });

        _nextPassId++;

        emit PassCreated(passId, msg.sender, _title, _price, _imageURI);
        return passId;
    }

    /**
     * @notice Mints an access pass for a specific creator pass ID
     * @param _passId The registered pass ID to mint
     */
    function mintPass(uint256 _passId) external returns (uint256) {
        PassType storage pass = passTypes[_passId];
        require(pass.active, "Pass type is not active");

        // Collect payment in Mock USD if price is greater than 0
        if (pass.price > 0) {
            require(
                paymentToken.transferFrom(msg.sender, pass.creator, pass.price),
                "Mock USD payment transfer failed"
            );
        }

        uint256 tokenId = _nextTokenId;
        _safeMint(msg.sender, tokenId);
        tokenToPassType[tokenId] = _passId;
        pass.totalMinted++;

        _nextTokenId++;

        emit PassMinted(tokenId, _passId, msg.sender, pass.creator);
        return tokenId;
    }

    /**
     * @notice Set active status of a pass type (creators only)
     */
    function setPassActive(uint256 _passId, bool _active) external {
        require(passTypes[_passId].creator == msg.sender, "Only creator can toggle active status");
        passTypes[_passId].active = _active;
    }

    /**
     * @notice Update payment token address (owner only)
     */
    function setPaymentToken(address _newPaymentToken) external onlyOwner {
        require(_newPaymentToken != address(0), "Invalid token address");
        paymentToken = IERC20(_newPaymentToken);
        emit PaymentTokenUpdated(_newPaymentToken);
    }

    /**
     * @notice Generate on-chain dynamic JSON metadata for each token
     */
    function tokenURI(uint256 _tokenId) public view override returns (string memory) {
        _requireOwned(_tokenId);
        uint256 passId = tokenToPassType[_tokenId];
        PassType memory pass = passTypes[passId];

        bytes memory json = abi.encodePacked(
            '{"name": "', pass.title, ' Pass #', _tokenId.toString(), '",',
            '"description": "', pass.description, ' (Powered by MintPass gasless gateway)",',
            '"image": "', pass.imageURI, '",',
            '"attributes": [',
                '{"trait_type": "Creator", "value": "', pass.creator.toHexString(), '"},',
                '{"trait_type": "Pass Type ID", "value": "', pass.id.toString(), '"},',
                '{"trait_type": "Price in Mock USD", "value": "', (pass.price / 10**18).toString(), ' USD"}',
            ']}'
        );

        return string(
            abi.encodePacked(
                "data:application/json;base64,",
                Base64.encode(json)
            )
        );
    }

    /**
     * @notice Gets the next pass ID to be created (total registered passes is next - 1)
     */
    function getNextPassId() external view returns (uint256) {
        return _nextPassId;
    }

    /**
     * @notice Gets the next token ID to be minted (total minted is next - 1)
     */
    function getNextTokenId() external view returns (uint256) {
        return _nextTokenId;
    }
}
