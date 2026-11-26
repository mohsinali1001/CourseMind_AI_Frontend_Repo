import { useState, useMemo } from 'react';
import PracticeQuestionCard from './PracticeQuestionCard';
import PracticeSkeleton from './PracticeSkeleton';
import TopicSelect from '@/components/shared/TopicSelect';
import Button from '@/components/ui/Button';
import {
    MAX_SESSION_QUESTIONS,
    DIFFICULTY,
    QUESTION_TYPES,
    QUESTION_TYPE_OPTIONS,
} from '../constants';

/**
 * PracticeQuestionBank - Filter toolbar, question selection bar, and questions list.
 * Includes format selector pills (All, MCQ, True/False, Short Answer, Long Answer)
 * matching the Google Stitch reference.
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
    const [formatFilter, setFormatFilter] = useState('all');

    // Create a topic lookup map for fast title retrieval
    const topicsMap = useMemo(() => {
        const map = new Map();
        topics.forEach((t) => {
            map.set(t.topic_id || t.id, t.title);
        });
        return map;
    }, [topics]);

    // Format counts
    const formatCounts = useMemo(() => {
        const counts = {
            all: questions.length,
            [QUESTION_TYPES.MCQ]: 0,
            [QUESTION_TYPES.TRUE_FALSE]: 0,
            [QUESTION_TYPES.SHORT_ANSWER]: 0,
            [QUESTION_TYPES.LONG_ANSWER]: 0,
        };
        questions.forEach((q) => {
            const type = q.question_type || QUESTION_TYPES.MCQ;
            if (counts[type] !== undefined) {
                counts[type] += 1;
            } else {
                counts[QUESTION_TYPES.MCQ] += 1;
            }
        });
        return counts;
    }, [questions]);

    // Client-side filtering by format, difficulty, and search query
    const filteredQuestions = useMemo(() => {
        return questions.filter((q) => {
            const questionType = q.question_type || QUESTION_TYPES.MCQ;

            if (formatFilter !== 'all' && questionType !== formatFilter) {
                return false;
            }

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
    }, [questions, formatFilter, difficultyFilter, searchQuery]);

    const selectedCount = selectedIds.size;
    const canStartSession = selectedCount > 0 && selectedCount <= MAX_SESSION_QUESTIONS;
    const selectionProgress = Math.min(
        100,
        Math.round((selectedCount / MAX_SESSION_QUESTIONS) * 100)
    );

    const allFilteredSelected =
        filteredQuestions.length > 0 &&
        filteredQuestions.every((q) => selectedIds.has(q.id));

    const handleToggleAll = () => {
        if (allFilteredSelected) {
            onClearSelect();
        } else {
            const idsToSelect = filteredQuestions
                .slice(0, MAX_SESSION_QUESTIONS)
                .map((q) => q.id);
            onSelectAll(idsToSelect);
        }
    };

    const hasActiveFilters = Boolean(
        searchQuery.trim() ||
        difficultyFilter !== 'all' ||
        formatFilter !== 'all' ||
        selectedTopicId
    );

    const handleResetFilters = () => {
        setSearchQuery('');
        setDifficultyFilter('all');
        setFormatFilter('all');
        onSelectTopic?.('');
    };

    return (
        <div className="practice-question-bank d-flex flex-column gap-4">
            {/* 1. Format Switcher Tabs & Filters Card */}
            <div className="practice-surface-card">
                {/* Format Filter Tabs */}
                <div className="practice-format-track">
                    <button
                        type="button"
                        className={`practice-format-pill ${
                            formatFilter === 'all' ? 'is-active' : ''
                        }`}
                        onClick={() => setFormatFilter('all')}
                    >
                        <span>All Formats</span>
                        <span className="badge rounded-pill bg-light text-secondary border border-light-subtle text-2xs">
                            {formatCounts.all}
                        </span>
                    </button>

                    {QUESTION_TYPE_OPTIONS.map((opt) => (
                        <button
                            key={opt.value}
                            type="button"
                            className={`practice-format-pill ${
                                formatFilter === opt.value ? 'is-active' : ''
                            }`}
                            onClick={() => setFormatFilter(opt.value)}
                        >
                            <i className={`bi ${opt.icon}`} aria-hidden="true" />
                            <span>{opt.label}</span>
                            <span className="badge rounded-pill bg-light text-secondary border border-light-subtle text-2xs">
                                {formatCounts[opt.value] || 0}
                            </span>
                        </button>
                    ))}
                </div>

                {/* Filter Inputs Row */}
                <div className="practice-filter-row">
                    {/* Search Field */}
                    <div className="position-relative flex-grow-1" style={{ minWidth: 220 }}>
                        <i
                            className="bi bi-search position-absolute top-50 start-0 translate-middle-y ps-3 text-muted"
                            aria-hidden="true"
                            style={{ zIndex: 4, fontSize: '0.8125rem' }}
                        />
                        <input
                            type="search"
                            className="form-control ps-5 pe-4 practice-filter-input"
                            placeholder="Search questions…"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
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

                    {/* Topic Filter */}
                    <div style={{ minWidth: 200, flex: '1 1 220px', maxWidth: 280 }}>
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
                    <div style={{ minWidth: 160, flex: '0 1 180px' }}>
                        <select
                            className="form-select practice-filter-select"
                            value={difficultyFilter}
                            onChange={(e) => setDifficultyFilter(e.target.value)}
                            aria-label="Filter by difficulty"
                        >
                            <option value="all">All Difficulties</option>
                            <option value={DIFFICULTY.EASY}>Easy</option>
                            <option value={DIFFICULTY.MEDIUM}>Medium</option>
                            <option value={DIFFICULTY.HARD}>Hard</option>
                        </select>
                    </div>
                </div>

                {/* Result Count & Reset Footer Strip */}
                <div className="practice-filter-footer">
                    <span>
                        Showing <strong className="text-dark">{filteredQuestions.length}</strong> of{' '}
                        {questions.length} {questions.length === 1 ? 'question' : 'questions'}
                    </span>
                    {hasActiveFilters && (
                        <button
                            type="button"
                            className="btn btn-link btn-sm p-0 text-primary text-decoration-none text-xs fw-semibold d-inline-flex align-items-center gap-1"
                            onClick={handleResetFilters}
                        >
                            <i className="bi bi-arrow-counterclockwise" aria-hidden="true" />
                            <span>Reset Filters</span>
                        </button>
                    )}
                </div>
            </div>

            {/* 2. Single-Row Horizontal Selection & Launch Bar */}
            <div className="practice-action-bar">
                <div className="practice-action-left">
                    <button
                        type="button"
                        className="practice-select-all-btn"
                        onClick={handleToggleAll}
                        disabled={filteredQuestions.length === 0}
                    >
                        <i
                            className={`bi bi-${
                                allFilteredSelected ? 'check-square-fill text-primary' : 'square'
                            }`}
                            aria-hidden="true"
                        />
                        <span>{allFilteredSelected ? 'Deselect All' : 'Select All'}</span>
                    </button>

                    <div className="d-flex align-items-center gap-2.5">
                        <div
                            className="practice-selection-progress"
                            role="progressbar"
                            aria-valuenow={selectionProgress}
                            aria-valuemin="0"
                            aria-valuemax="100"
                        >
                            <div
                                className="practice-selection-progress-fill"
                                style={{ width: `${selectionProgress}%` }}
                            />
                        </div>
                        <span className="text-xs text-secondary text-nowrap">
                            Selected: <strong className="text-dark">{selectedCount}</strong> of{' '}
                            {MAX_SESSION_QUESTIONS}
                        </span>
                    </div>

                    {selectedCount > 0 && (
                        <button
                            type="button"
                            className="btn btn-link btn-sm p-0 text-muted text-decoration-none text-xs"
                            onClick={onClearSelect}
                        >
                            Clear
                        </button>
                    )}
                </div>

                <div className="practice-action-right">
                    <Button
                        variant="white"
                        size="sm"
                        className="text-xs px-3 py-2 border shadow-2xs d-inline-flex align-items-center gap-1.5 rounded-3"
                        onClick={onOpenGenerate}
                    >
                        <i className="bi bi-stars text-primary" aria-hidden="true" />
                        <span>Generate More</span>
                    </Button>

                    <Button
                        variant="primary"
                        size="sm"
                        className="text-xs fw-semibold px-3.5 py-2 shadow-2xs d-inline-flex align-items-center gap-1.5 rounded-3"
                        onClick={onStartSession}
                        disabled={!canStartSession || isStarting}
                    >
                        {isStarting ? (
                            <>
                                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                                <span>Starting…</span>
                            </>
                        ) : (
                            <>
                                <i className="bi bi-play-fill fs-6" aria-hidden="true" />
                                <span>
                                    {selectedCount > 0
                                        ? `Start Practice (${selectedCount} ${selectedCount === 1 ? 'Question' : 'Questions'})`
                                        : 'Start Practice (Select)'}
                                </span>
                            </>
                        )}
                    </Button>
                </div>
            </div>

            {/* 3. Questions Bank List */}
            {isLoading ? (
                <PracticeSkeleton count={4} />
            ) : filteredQuestions.length === 0 ? (
                <div className="practice-surface-card p-5 text-center">
                    <div
                        className="rounded-circle bg-light d-flex align-items-center justify-content-center mx-auto mb-3 text-muted"
                        style={{ width: 48, height: 48 }}
                    >
                        <i className="bi bi-journal-x fs-4" aria-hidden="true" />
                    </div>
                    <h3 className="fs-6 fw-bold text-dark mb-1">No Practice Questions Found</h3>
                    <p className="text-secondary text-xs mb-3 mx-auto" style={{ maxWidth: 420 }}>
                        {questions.length === 0
                            ? 'Your question bank is empty. Generate practice questions from your course syllabus and uploaded documents.'
                            : 'No questions match your current search and filter criteria. Try resetting the filters.'}
                    </p>
                    <div className="d-flex align-items-center justify-content-center gap-2">
                        {questions.length === 0 ? (
                            <Button
                                variant="primary"
                                size="sm"
                                className="text-xs px-3.5 shadow-2xs d-inline-flex align-items-center gap-1.5"
                                onClick={onOpenGenerate}
                            >
                                <i className="bi bi-stars" aria-hidden="true" />
                                <span>Generate Questions</span>
                            </Button>
                        ) : (
                            <Button
                                variant="white"
                                size="sm"
                                className="text-xs px-3 border shadow-2xs"
                                onClick={handleResetFilters}
                            >
                                Reset Filters
                            </Button>
                        )}
                    </div>
                </div>
            ) : (
                <div className="practice-cards-list">
                    {filteredQuestions.map((q, idx) => (
                        <PracticeQuestionCard
                            key={q.id}
                            question={q}
                            index={idx}
                            isSelected={selectedIds.has(q.id)}
                            onToggleSelect={onToggleSelect}
                            onQuickPractice={onQuickPractice}
                            topicName={topicsMap.get(q.topic_id)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
