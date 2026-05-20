// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@chainlink/contracts/src/v0.8/shared/interfaces/AggregatorV3Interface.sol";

interface IMoveToken {
    function mint(address to, uint256 amount) external;
}

/**
 * @title RideActivation
 * @dev Gerencia a ativação de veículos e distribui recompensas baseadas no clima (Oráculo).
 */
contract RideActivation is ReentrancyGuard {
    IERC721 public immutable vehicleNFT;
    IMoveToken public immutable moveToken;
    AggregatorV3Interface internal immutable weatherFeed; // Oráculo medindo condições climáticas adversas

    // Recompensa base: 0.001 MOVE por segundo ativo
    uint256 public constant BASE_REWARD_PER_SECOND = 1e15; 

    struct Activation {
        address owner;
        uint256 timestamp;
    }

    mapping(uint256 => Activation) public activeVehicles;

    constructor(address _nft, address _token, address _weatherFeed) {
        vehicleNFT = IERC721(_nft);
        moveToken = IMoveToken(_token);
        weatherFeed = AggregatorV3Interface(_weatherFeed);
    }

    /**
     * @dev Consulta o índice climático do Oráculo (Simulando o feed da Chainlink)
     * Retorna um multiplicador baseado na severidade do clima (ex: chuva, frio, poluição).
     */
    function getWeatherMultiplier() public view returns (uint256) {
        (, int256 weatherIndex, , , ) = weatherFeed.latestRoundData();
        require(weatherIndex > 0, "Dados do Oraculo invalidos");
        return uint256(weatherIndex);
    }

    /**
     * @dev Ativa o veículo no sistema (bloqueia o NFT no app para começar a rodar)
     */
    function activateVehicle(uint256 tokenId) external nonReentrant {
        require(vehicleNFT.ownerOf(tokenId) == msg.sender, "Nao e o dono do veiculo");
        
        vehicleNFT.transferFrom(msg.sender, address(this), tokenId);

        activeVehicles[tokenId] = Activation({
            owner: msg.sender,
            timestamp: block.timestamp
        });
    }

    /**
     * @dev Desativa o veículo e resgata os tokens MOVE acumulados pela quilometragem/tempo
     */
    function deactivateVehicle(uint256 tokenId) external nonReentrant {
        require(activeVehicles[tokenId].owner == msg.sender, "Nao e o dono da ativacao");
        
        uint256 reward = calculateReward(tokenId);
        
        delete activeVehicles[tokenId];

        vehicleNFT.transferFrom(address(this), msg.sender, tokenId);
        
        if (reward > 0) {
            moveToken.mint(msg.sender, reward);
        }
    }

    /**
     * @dev Calcula a recompensa atualizada multiplicada pelo fator climático do Oráculo
     */
    function calculateReward(uint256 tokenId) public view returns (uint256) {
        Activation memory deposit = activeVehicles[tokenId];
        if (deposit.timestamp == 0) return 0;

        uint256 timeActive = block.timestamp - deposit.timestamp;
        uint256 multiplier = getWeatherMultiplier(); 
        
        // A recompensa aumenta dinamicamente se o índice climático indicar condições adversas
        uint256 dynamicReward = (timeActive * BASE_REWARD_PER_SECOND * multiplier) / 100;
        return dynamicReward;
    }
}