/**
 * Quiz Duel Constants (Stage 9)
 * Tic-Tac-Toe against Minimax AI with Alpha-Beta Pruning
 */

export const PLAYER_SYMBOL = Object.freeze({
    STUDENT: 'X',
    AI: 'O',
    EMPTY: '',
});

export const GAME_STATUS = Object.freeze({
    SETUP: 'setup',
    IN_PROGRESS: 'in_progress',
    COMPLETED: 'completed',
});

export const GAME_WINNER = Object.freeze({
    STUDENT: 'student',
    AI: 'ai',
    DRAW: 'draw',
});

export const AI_ALGORITHM_NAME = 'Minimax with Alpha-Beta Pruning';

export const BOARD_CELLS_COUNT = 9;

export const WINNING_LINES = Object.freeze([
    [0, 1, 2], // top row
    [3, 4, 5], // middle row
    [6, 7, 8], // bottom row
    [0, 3, 6], // left col
    [1, 4, 7], // middle col
    [2, 5, 8], // right col
    [0, 4, 8], // diagonal \
    [2, 4, 6], // diagonal /
]);
