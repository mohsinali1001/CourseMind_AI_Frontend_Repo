import { useState, useEffect, useCallback } from 'react';
import { GAME_STATUS } from '../constants';

const getStorageKey = (courseId) => `coursemind_quiz_duel_${courseId}`;

/**
 * useQuizDuelSession - Manages client-side game state, turns, selection, and sessionStorage recovery.
 * @param {string} courseId
 */
export function useQuizDuelSession(courseId) {
    const storageKey = getStorageKey(courseId);

    // Initial state from sessionStorage if available
    const [gameState, setGameState] = useState(() => {
        try {
            const saved = sessionStorage.getItem(storageKey);
            if (saved) {
                const parsed = JSON.parse(saved);
                return {
                    status: parsed.status || GAME_STATUS.SETUP,
                    gameId: parsed.gameId || null,
                    topic: parsed.topic || null,
                    board: parsed.board || Array(9).fill(''),
                    currentQuestion: parsed.currentQuestion || null,
                    winner: parsed.winner || null,
                    turnCount: parsed.turnCount || 0,
                    correctCount: parsed.correctCount || 0,
                };
            }
        } catch {
            // ignore JSON parse error
        }
        return {
            status: GAME_STATUS.SETUP,
            gameId: null,
            topic: null,
            board: Array(9).fill(''),
            currentQuestion: null,
            winner: null,
            turnCount: 0,
            correctCount: 0,
        };
    });

    const [selectedPosition, setSelectedPosition] = useState(null);
    const [selectedOptionId, setSelectedOptionId] = useState(null);
    const [lastMoveFeedback, setLastMoveFeedback] = useState(null);

    // Sync to sessionStorage
    useEffect(() => {
        try {
            if (gameState.status === GAME_STATUS.IN_PROGRESS && gameState.gameId) {
                sessionStorage.setItem(
                    storageKey,
                    JSON.stringify({
                        status: gameState.status,
                        gameId: gameState.gameId,
                        topic: gameState.topic,
                        board: gameState.board,
                        currentQuestion: gameState.currentQuestion,
                        winner: gameState.winner,
                        turnCount: gameState.turnCount,
                        correctCount: gameState.correctCount,
                    })
                );
            } else if (gameState.status === GAME_STATUS.SETUP) {
                sessionStorage.removeItem(storageKey);
            }
        } catch {
            // ignore storage errors
        }
    }, [gameState, storageKey]);

    // Initialize Game
    const initGame = useCallback((data, topic) => {
        setGameState({
            status: GAME_STATUS.IN_PROGRESS,
            gameId: data.game_id,
            topic: topic || null,
            board: data.board || Array(9).fill(''),
            currentQuestion: data.question || null,
            winner: null,
            turnCount: 0,
            correctCount: 0,
        });
        setSelectedPosition(null);
        setSelectedOptionId(null);
        setLastMoveFeedback(null);
    }, []);

    // Select target board square
    const selectPosition = useCallback((position) => {
        setSelectedPosition(position);
    }, []);

    // Select answer option
    const selectOption = useCallback((optionId) => {
        setSelectedOptionId(optionId);
    }, []);

    // Update state after server move response
    const handleMoveResult = useCallback((result) => {
        setLastMoveFeedback({
            is_correct: result.is_correct,
            correct_option: result.correct_option,
            explanation: result.explanation,
            ai_move: result.ai_move,
            ai_algorithm: result.ai_algorithm,
        });

        const isCompleted = result.status === 'completed' || Boolean(result.winner);

        setGameState((prev) => ({
            ...prev,
            board: result.board || prev.board,
            status: isCompleted ? GAME_STATUS.COMPLETED : GAME_STATUS.IN_PROGRESS,
            winner: result.winner || null,
            currentQuestion: result.next_question || null,
            turnCount: prev.turnCount + 1,
            correctCount: prev.correctCount + (result.is_correct ? 1 : 0),
        }));

        // Reset selections for the next turn
        setSelectedPosition(null);
        setSelectedOptionId(null);
    }, []);

    // Reset game back to setup
    const resetGame = useCallback(() => {
        setGameState({
            status: GAME_STATUS.SETUP,
            gameId: null,
            topic: null,
            board: Array(9).fill(''),
            currentQuestion: null,
            winner: null,
            turnCount: 0,
            correctCount: 0,
        });
        setSelectedPosition(null);
        setSelectedOptionId(null);
        setLastMoveFeedback(null);
        try {
            sessionStorage.removeItem(storageKey);
        } catch {
            // ignore
        }
    }, [storageKey]);

    return {
        status: gameState.status,
        gameId: gameState.gameId,
        topic: gameState.topic,
        board: gameState.board,
        currentQuestion: gameState.currentQuestion,
        winner: gameState.winner,
        turnCount: gameState.turnCount,
        correctCount: gameState.correctCount,
        selectedPosition,
        selectedOptionId,
        lastMoveFeedback,
        initGame,
        selectPosition,
        selectOption,
        handleMoveResult,
        resetGame,
    };
}

export default useQuizDuelSession;
