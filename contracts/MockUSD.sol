// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MockUSD is ERC20 {
    constructor() ERC20("Mock USD", "USDM") {
        _mint(msg.sender, 1000000 * 10**18); // Mint 1 million tokens to deployer
    }

    /**
     * @notice Allows anyone to mint mock tokens for testing purposes
     * @param to The address receiving the minted tokens
     * @param amount The amount of tokens to mint
     */
    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }
}
