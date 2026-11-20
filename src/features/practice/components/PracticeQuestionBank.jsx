import { useState, useMemo } from 'react';
import PracticeQuestionCard from './PracticeQuestionCard';
import PracticeSkeleton from './PracticeSkeleton';
import TopicSelect from '@/components/shared/TopicSelect';
import Button from '@/components/ui/Button';
import { MAX_SESSION_QUESTIONS, DIFFICULTY } from '../constants';

/**
 * PracticeQuestionBank - Filter toolbar, question selection bar, and questions list.
 */
export default function PracticeQuestionBank({
    questions = [],
    isLoading = false,
    topics = [],
    selectedTopicId = '',
    onSelectTopic,
    selectedIds = new Set(),
    onToggleSelect,
    onSelectAll,
    onClearSelect,
    onStartSession,
    onOpenGenerate,
    onQuickPractice,
    isStarting = false,
}) {
    const [searchQuery, setSearchQuery] = useState('');
    const [difficultyFilter, setDifficultyFilter] = useState('all');

    // Create a topic lookup map for fast title retrieval
    const topicsMap = useMemo(() => {
        const map = new Map();
        topics.forEach((t) => {
            map.set(t.topic_id || t.id, t.title);
        });
        return map;
    }, [topics]);

    // Client-side filtering by search query and difficulty
    const filteredQuestions = useMemo(() => {
        return questions.filter((q) => {
            if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) {
                return false;
            }
            if (searchQuery.trim()) {
                const query = searchQuery.toLowerCase();
                const matchesQuestion = q.question_text?.toLowerCase().includes(query);
                const matchesOptions = q.options?.some((opt) =>
                    opt.option_text?.toLowerCase().includes(query)
                );
                return matchesQuestion || matchesOptions;
            }
            return true;
        });
    }, [questions, difficultyFilter, searchQuery]);

    const selectedCount = selectedIds.size;
    const canStartSession = selectedCount > 0 && selectedCount <= MAX_SESSION_QUESTIONS;

    const allFilteredSelected =
        filteredQuestions.length > 0 &&
        filteredQuestions.every((q) => selectedIds.has(q.id));

    const handleToggleAll = () => {
        if (allFilteredSelected) {
            onClearSelect();
        } else {
            // Select up to MAX_SESSION_QUESTIONS from filtered set
            const idsToSelect = filteredQuestions
                .slice(0, MAX_SESSION_QUESTIONS)
                .map((q) => q.id);
            onSelectAll(idsToSelect);
        }
    };

    const hasActiveFilters = Boolean(searchQuery.trim() || difficultyFilter !== 'all' || selectedTopicId);

    const handleResetFilters = () => {
        setSearchQuery('');
        setDifficultyFilter('all');
        onSelectTopic?.('');
    };

    return (
        <div className="practice-question-bank">
            {/* 1. Filter and Search Bar */}
            <div className="card border-0 shadow-sm rounded-4 p-3.5 bg-white mb-4">
                <div className="row g-2.5 align-items-center">
                    {/* Search Field */}
                    <div className="col-12 col-md-5">
                        <div className="position-relative">
                            <i
                                className="bi bi-search position-absolute top-50 start-0 translate-middle-y ps-3 text-muted"
                                aria-hidden="true"
                                style={{ zIndex: 4, fontSize: '0.8125rem' }}
                            />
                            <input
                                type="search"
                                className="form-control form-control-sm ps-5 pe-4 rounded-3 text-xs bg-light border-light-subtle"
                                placeholder="Search questions or options…"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{ height: 38 }}
                                aria-label="Search questions"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    className="btn btn-link btn-sm position-absolute top-50 end-0 translate-middle-y pe-2.5 text-muted p-0"
                                    onClick={() => setSearchQuery('')}
                                    aria-label="Clear search"
                                >
                                    <i className="bi bi-x-circle-fill text-muted" style={{ fontSize: '0.8125rem' }} />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Topic Filter */}
                    <div className="col-12 col-sm-6 col-md-4">
                        <TopicSelect
                            topics={topics}
                            value={selectedTopicId}
                            onChange={onSelectTopic}
                            placeholder="All Topics"
                            allowEmpty={true}
                            size="sm"
                            className="w-100"
                        />
                    </div>

                    {/* Difficulty Filter */}
                    <div className="col-12 col-sm-6 col-md-3">
                        <select
                            className="form-select form-select-sm rounded-3 text-xs bg-light border-light-subtle"
                            value={difficultyFilter}
                            onChange={(e) => setDifficultyFilter(e.target.value)}
                            style={{ height: 38 }}
                            aria-label="Filter by difficulty"
                        >
                            <option value="all">All Difficulties</option>
                            <option value={DIFFICULTY.EASY}>Easy</option>
                            <option value={DIFFICULTY.MEDIUM}>Medium</option>
                            <option value={DIFFICULTY.HARD}>Hard</option>
                        </select>
                    </div>
                </div>

                {/* Filter info indicator */}
                {hasActiveFilters && (
                    <div className="d-flex align-items-center justify-content-between mt-2.5 pt-2.5 border-top border-light-subtle text-xs text-secondary">
                        <div className="d-flex align-items-center gap-1.5">
                            <span className="badge-soft-primary rounded-circle d-inline-block" style={{ width: 6, height: 6 }} />
                            <span className="fw-medium text-dark">Filters active</span>
                            <button
                                type="button"
                                className="btn btn-link btn-sm text-2xs p-0 ms-2 text-decoration-none text-primary fw-semibold"
                                onClick={handleResetFilters}
                            >
                                Reset all filters
                            </button>
                        </div>
                        <span className="text-2xs text-secondary">
                            Showing {filteredQuestions.length} of {questions.length} questions
                        </span>
                    </div>
                )}
            </div>

            {/* 2. Selection Toolbar */}
            {questions.length > 0 && (
                <div
                    className={`card border rounded-4 p-3 px-3.5 mb-4 shadow-2xs transition-all ${
                        selectedCount > 0
                            ? 'bg-primary bg-opacity-10 border-primary border-opacity-30'
                            : 'bg-white border-light-subtle'
                    }`}
                >
                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                        <div className="d-flex align-items-center gap-3">
                            <div className="form-check m-0 p-0 d-flex align-items-center gap-2">
                                <input
                                    type="checkbox"
                                    className="form-check-input cursor-pointer m-0"
                                    id="select-all-visible"
                                    checked={allFilteredSelected}
                                    onChange={handleToggleAll}
                                    style={{ width: 18, height: 18 }}
                                />
                                <label
                                    htmlFor="select-all-visible"
                                    className="form-check-label text-xs fw-bold text-dark cursor-pointer select-none"
                                >
                                    {allFilteredSelected
                                        ? 'Deselect All'
                                        : `Select All (${filteredQuestions.length} visible)`}
                                </label>
                            </div>

                            {selectedCount > 0 ? (
                                <span className="badge badge-soft-primary rounded-pill text-xs fw-bold px-3 py-1">
                                    {selectedCount} of {MAX_SESSION_QUESTIONS} selected
                                </span>
                            ) : (
                                <span className="text-secondary text-2xs border-start ps-3 border-light-subtle">
                                    {filteredQuestions.length} questions in this view
                                </span>
                            )}

                            {selectedCount > 0 && (
                                <button
                                    type="button"
                                    className="btn btn-link btn-sm text-secondary text-2xs p-0 text-decoration-none hover-text-dark fw-semibold"
                                    onClick={onClearSelect}
                                >
                                    Clear Selection
                                </button>
                            )}
                        </div>

                        <div className="d-flex align-items-center gap-2">
                            {canStartSession ? (
                                <Button
                                    variant="gradient"
                                    size="sm"
                                    className="text-xs px-4 py-2 shadow-sm d-inline-flex align-items-center gap-2"
                                    disabled={isStarting}
                                    isLoading={isStarting}
                                    onClick={onStartSession}
                                >
                                    <i className="bi bi-play-fill fs-6" aria-hidden="true" />
                                    <span>
                                        {isStarting
                                            ? 'Starting Session...'
                                            : `Start Practice Session (${selectedCount})`}
                                    </span>
                                </Button>
                            ) : (
                                <Button
                                    variant="white"
                                    size="sm"
                                    className="text-xs px-3.5 py-1.5 border border-light-subtle text-muted disabled d-inline-flex align-items-center gap-1.5"
                                    disabled={true}
                                    title="Select at least 1 question to start a session"
                                >
                                    <i className="bi bi-play-circle text-muted" aria-hidden="true" />
                                    <span>Select Questions to Start</span>
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* 3. Questions List or Empty/Skeleton States */}
            {isLoading ? (
                <PracticeSkeleton />
            ) : questions.length === 0 ? (
                /* 0 questions in course */
                <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
                    <div
                        className="badge-soft-primary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                        style={{ width: 64, height: 64 }}
                    >
                        <i className="bi bi-lightning-charge fs-2 text-primary" aria-hidden="true" />
                    </div>
                    <h3 className="h6 fw-bold text-dark mb-1">No Practice Questions Yet</h3>
                    <p className="text-secondary text-xs mb-3.5 mx-auto" style={{ maxWidth: 440 }}>
                        Generate multiple-choice exam questions grounded strictly in your uploaded course
                        materials and syllabus topics.
                    </p>
                    <div>
                        <Button
                            variant="gradient"
                            size="sm"
                            className="text-xs px-4 py-2 shadow-sm d-inline-flex align-items-center gap-1.5"
                            onClick={onOpenGenerate}
                        >
                            <i className="bi bi-sparkles" aria-hidden="true" />
                            <span>Generate Your First MCQs</span>
                        </Button>
                    </div>
                </div>
            ) : filteredQuestions.length === 0 ? (
                /* Filter matched 0 questions */
                <div className="card border-0 shadow-sm rounded-4 p-4 text-center bg-white">
                    <p className="text-secondary text-xs mb-2">
                        No questions matched your active filters.
                    </p>
                    <div>
                        <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary text-xs px-3"
                            onClick={handleResetFilters}
                        >
                            Reset Filters
                        </button>
                    </div>
                </div>
            ) : (
                /* Render Questions List with generous spacing */
                <div className="practice-questions-feed d-flex flex-column gap-3">
                    {filteredQuestions.map((question, index) => (
                        <PracticeQuestionCard
                            key={question.id}
                            question={question}
                            index={index}
                            isSelected={selectedIds.has(question.id)}
                            onToggleSelect={onToggleSelect}
                            onQuickPractice={onQuickPractice}
                            topicName={topicsMap.get(question.topic_id)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
