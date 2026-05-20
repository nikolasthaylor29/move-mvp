// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title RideVehicleNFT
 * @dev Representação dos veículos elétricos/sustentáveis em formato ERC-721.
 */
contract RideVehicleNFT is ERC721, Ownable {
    uint256 private _currentId;

    // Atualizado: Nome "RideEco Vehicle" e Símbolo "RIDEV"
    constructor() ERC721("RideEco Vehicle", "RIDEV") Ownable(msg.sender) {}

    function mintVehicle(address to) external onlyOwner returns (uint256) {
        _currentId++;
        _safeMint(to, _currentId);
        return _currentId;
    }
}