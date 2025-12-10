// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract AnsbachToken is ERC20, Ownable {

    // 1 Token (assuming 18 decimals)
    uint256 public constant FAUCET_AMOUNT = 1 * 10 ** 18;
    // Cooldown time in BLOCKS (approx. 20-30 minutes on Ethereum)
    uint256 public constant COOLDOWN_BLOCKS = 100;
    
    // Mapping to track the block number of the last call per address
    mapping(address => uint256) public lastRequestBlock;

    event TokensMinted(address indexed to, uint256 amount);
    event TokensBurned(address indexed from, uint256 amount);
    event TokensRequested(address indexed to, uint256 amount);
    event TokensRefilled(uint256 amount);

    constructor() ERC20("WertloserHochschuleAnsbachToken", "WHAT") Ownable(msg.sender) {
        _mint(address(this), 20_000_000 * 10 ** decimals());
    }

    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
        emit TokensMinted(to, amount);
    }

    function burn(uint256 amount) public {
        _burn(msg.sender, amount);
        emit TokensBurned(msg.sender, amount);
    }

    function burnFrom(address account, uint256 amount) public {
        uint256 currentAllowance = allowance(account, msg.sender);
        require(currentAllowance >= amount, "ERC20: burn amount exceeds allowance");
        unchecked {
            _approve(account, msg.sender, currentAllowance - amount);
        }
        _burn(account, amount);
        emit TokensBurned(account, amount);
    }

    function requestTokens() external {
        // 1. Check if the Faucet has enough balance
        require(balanceOf(address(this)) >= FAUCET_AMOUNT, "Faucet is empty");

        // 2. Check Cooldown
        // We use msg.sender because the Smart Account calls this function directly.
        require(block.number > lastRequestBlock[msg.sender] + COOLDOWN_BLOCKS, "Please wait 100 blocks");

        // 3. Update the lock
        lastRequestBlock[msg.sender] = block.number;

        // 4. Transfer tokens to the requester
        _transfer(address(this), msg.sender, FAUCET_AMOUNT);
        emit TokensRequested(msg.sender, FAUCET_AMOUNT);
    }

    function refill(uint256 amount) external onlyOwner {
        // Mint new tokens directly to this contract's address
        _mint(address(this), amount * 10 ** decimals());
        emit TokensRefilled(amount * 10 ** decimals());
    }
}
