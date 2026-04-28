// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Lottery {
    // Manager controls the winner selection operation.
    address public manager;
    // Active participants currently in this lottery round.
    address[] private players;
    // Most recently selected winner.
    address public lastWinner;
    // Minimum required fee to enter the lottery.
    uint256 public constant MIN_ENTRY = 0.01 ether;

    constructor() {
        manager = msg.sender;
    }

    // Standard entry method when users call contract directly with their wallet.
    function enter() external payable {
        require(msg.value >= MIN_ENTRY, "Minimum entry fee is 0.01 ETH");
        players.push(msg.sender);
    }

    // Backend-assisted entry method for hybrid DApp architecture demos.
    function enterFor(address player) external payable {
        require(msg.value >= MIN_ENTRY, "Minimum entry fee is 0.01 ETH");
        players.push(player);
    }

    function getPlayers() external view returns (address[] memory) {
        return players;
    }

    // Picks and pays a winner, then resets the lottery round.
    function pickWinner() external returns (address) {
        require(msg.sender == manager, "Only manager can pick winner");
        require(players.length > 0, "No players in lottery");

        uint256 random = uint256(
            keccak256(
                abi.encodePacked(
                    block.timestamp,
                    block.prevrandao,
                    players.length,
                    address(this).balance
                )
            )
        );

        uint256 winnerIndex = random % players.length;
        address winner = players[winnerIndex];
        lastWinner = winner;

        payable(winner).transfer(address(this).balance);
        delete players;

        return winner;
    }
}
