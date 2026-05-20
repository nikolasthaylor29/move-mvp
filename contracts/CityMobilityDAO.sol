// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title CityMobilityDAO
 * @dev Governança urbana onde ciclistas decidem investimentos em infraestrutura usando tokens MOVE.
 */
contract CityMobilityDAO {
    IERC20 public moveToken;

    struct Proposal {
        string infrastructureDescription;
        uint256 votesUp;
        uint256 votesDown;
        uint256 deadline;
        bool executed;
    }

    Proposal[] public proposals;
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    constructor(address _token) {
        moveToken = IERC20(_token);
    }

    function createProposal(string calldata _desc, uint256 _duration) external {
        proposals.push(Proposal({
            infrastructureDescription: _desc,
            votesUp: 0,
            votesDown: 0,
            deadline: block.timestamp + _duration,
            executed: false
        }));
    }

    function vote(uint256 proposalId, bool support) external {
        Proposal storage proposal = proposals[proposalId];
        require(block.timestamp < proposal.deadline, "Votacao encerrada");
        require(!hasVoted[proposalId][msg.sender], "Voce ja votou nesta proposta");

        uint256 weight = moveToken.balanceOf(msg.sender);
        require(weight > 0, "Precisa ter tokens MOVE para votar");

        if (support) {
            proposal.votesUp += weight;
        } else {
            proposal.votesDown += weight;
        }

        hasVoted[proposalId][msg.sender] = true;
    }

    function getProposalsCount() external view returns (uint256) {
        return proposals.length;
    }
}