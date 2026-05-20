// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MoveToken
 * @dev Token ERC-20 de recompensa do ecossistema Ride-to-Earn.
 */
contract MoveToken is ERC20, Ownable {
    address public activationContract;

    // Atualizado: Nome "Mobility Move Token" e Símbolo "MOVE"
    constructor() ERC20("Mobility Move Token", "MOVE") Ownable(msg.sender) {}

    modifier onlyActivation() {
        require(msg.sender == activationContract, "Apenas o contrato de Ativacao pode emitir tokens");
        _;
    }

    function setActivationContract(address _activation) external onlyOwner {
        require(_activation != address(0), "Endereco invalido");
        activationContract = _activation;
    }

    function mint(address to, uint256 amount) external onlyActivation {
        _mint(to, amount);
    }
}