import { useState, useEffect, useCallback, useRef } from 'react';

const STORAGE_PREFIX = 'coursemind_practice_';

function getStorageKey(courseId) {
    return `${STORAGE_PREFIX}${courseId}`;
}

function loadInitialState(courseId) {
    if (typeof window === 'undefined') return null;
    try {
        const stored = sessionStorage.getItem(getStorageKey(courseId));
        if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed.session && Array.isArray(parsed.session.questions)) {
                return parsed;
            }
        }
    } catch {
        // ignore storage parse errors
    }
    return null;
}

/**
 * usePracticeSessionState - Coordinates the step-by-step quiz runner,
 * option selection, written answer responses, per-question timer,
 * attempt recording, and results completion across all question formats.
 */
export function usePracticeSessionState(courseId) {
    const saved = loadInitialState(courseId);

    const [session, setSession] = useState(saved?.session || null);
    const [currentIndex, setCurrentIndex] = useState(saved?.currentIndex || 0);
    const [attempts, setAttempts] = useState(saved?.attempts || {});
    const [selectedOptionId, setSelectedOptionId] = useState(null);
    const [isCompleted, setIsCompleted] = useState(saved?.isCompleted || false);

    const questionStartTimeRef = useRef(0);

    // Persist active session state to sessionStorage
    useEffect(() => {
        if (!courseId) return;
        try {
            if (session) {
                sessionStorage.setItem(
                    getStorageKey(courseId),
                    JSON.stringify({
                        session,
                        currentIndex,
                        attempts,
                        isCompleted,
                    })
                );
            } else {
                sessionStorage.removeItem(getStorageKey(courseId));
            }
        } catch {
            // storage quota exceeded or disabled
        }
    }, [courseId, session, currentIndex, attempts, isCompleted]);

    // Warn before navigating away if a session is currently in progress
    useEffect(() => {
        const handleBeforeUnload = (e) => {
            if (session && !isCompleted) {
                e.preventDefault();
                e.returnValue = 'You have an active practice session. Progress will be lost if you leave.';
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [session, isCompleted]);

    const initSession = useCallback((sessionData) => {
        setSession(sessionData);
        setCurrentIndex(0);
        setAttempts({});
        setSelectedOptionId(null);
        setIsCompleted(false);
        questionStartTimeRef.current = Date.now();
    }, []);

    const exitSession = useCallback(() => {
        setSession(null);
        setCurrentIndex(0);
        setAttempts({});
        setSelectedOptionId(null);
        setIsCompleted(false);
        try {
            sessionStorage.removeItem(getStorageKey(courseId));
        } catch {
            // ignore
        }
    }, [courseId]);

    const currentQuestion = session?.questions?.[currentIndex] || null;
    const currentAttempt = currentQuestion ? attempts[currentQuestion.id] : null;
    const hasAnsweredCurrent = Boolean(currentAttempt);

    const selectOption = useCallback(
        (optionId) => {
            if (hasAnsweredCurrent) return; // cannot change after submission
            setSelectedOptionId(optionId);
        },
        [hasAnsweredCurrent]
    );

    const recordAttempt = useCallback(
        (questionId, attemptData, chosenOptionId = null, writtenText = null) => {
            const startTime = questionStartTimeRef.current || Date.now();
            const timeSpent = Math.max(
                1,
                Math.round((Date.now() - startTime) / 1000)
            );

            setAttempts((prev) => ({
                ...prev,
                [questionId]: {
                    ...attemptData,
                    chosenOptionId,
                    writtenText: writtenText || attemptData.response_text || null,
                    timeSpentSeconds: timeSpent,
                    answeredAt: new Date().toISOString(),
                },
            }));

            const isPastPaperDone =
                attemptData.answered_questions != null &&
                attemptData.total_questions != null &&
                attemptData.answered_questions >= attemptData.total_questions;

            if (attemptData.progress?.completed || isPastPaperDone) {
                setIsCompleted(true);
            }
        },
        []
    );

    const goToNext = useCallback(() => {
        if (!session) return;
        if (currentIndex < session.questions.length - 1) {
            const nextIdx = currentIndex + 1;
            setCurrentIndex(nextIdx);
            const nextQ = session.questions[nextIdx];
            const nextAttempt = nextQ ? attempts[nextQ.id] : null;
            setSelectedOptionId(nextAttempt?.chosenOptionId || null);
            questionStartTimeRef.current = Date.now();
        } else {
            setIsCompleted(true);
        }
    }, [session, currentIndex, attempts]);

    const goToPrevious = useCallback(() => {
        if (!session || currentIndex <= 0) return;
        const prevIdx = currentIndex - 1;
        setCurrentIndex(prevIdx);
        const prevQ = session.questions[prevIdx];
        const prevAttempt = prevQ ? attempts[prevQ.id] : null;
        setSelectedOptionId(prevAttempt?.chosenOptionId || null);
        questionStartTimeRef.current = Date.now();
    }, [session, currentIndex, attempts]);

    const goToIndex = useCallback(
        (index) => {
            if (!session || index < 0 || index >= session.questions.length) return;
            setCurrentIndex(index);
            const targetQ = session.questions[index];
            const targetAttempt = targetQ ? attempts[targetQ.id] : null;
            setSelectedOptionId(targetAttempt?.chosenOptionId || null);
            questionStartTimeRef.current = Date.now();
        },
        [session, attempts]
    );

    return {
        session,
        isInSession: Boolean(session),
        isCompleted,
        currentIndex,
        currentQuestion,
        currentAttempt,
        hasAnsweredCurrent,
        selectedOptionId,
        selectOption,
        recordAttempt,
        goToNext,
        goToPrevious,
        goToIndex,
        initSession,
        exitSession,
        attempts,
        questionStartTimeRef,
    };
}

export default usePracticeSessionState;
