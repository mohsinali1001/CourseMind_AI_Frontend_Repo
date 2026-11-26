import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import ErrorState from '@/components/shared/ErrorState';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { MAX_SESSION_QUESTIONS } from '../constants';

/**
 * PastPaperPracticeList - Stage F10A Selection list for reviewed university past-paper questions.
 * Supports keyword search, topic filtering, dynamic year/paper filtering, multi-select (max 50),
 * and launching a written past-paper practice session.
 */
export default function PastPaperPracticeList({
    courseId,
    questions = [],
    total = 0,
    isLoading = false,
    isError = false,
    error = null,
    onRetry,
    topics = [],
    selectedTopicId = '',
    onSelectTopic,
    selectedIds = new Set(),
    onToggleSelect,
    onSelectAll,
    onClearSelect,
    onStartSession,
    isStarting = false,
}) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedPaperFilter, setSelectedPaperFilter] = useState('all');

    // Build dynamic year / paper options exclusively from fetched questions
    const paperOptions = useMemo(() => {
        const seen = new Map();
        for (const q of questions) {
            const labelParts = [];
            if (q.paper_year) labelParts.push(String(q.paper_year));
            if (q.document_title) labelParts.push(q.document_title);
            const key = labelParts.join(' — ') || null;
            if (key && !seen.has(key)) {
                seen.set(key, key);
            }
        }
        return Array.from(seen.values());
    }, [questions]);

    // Filter questions client-side by keyword & dynamic paper/year
    const filteredQuestions = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        return questions.filter((q) => {
            if (selectedPaperFilter !== 'all') {
                const labelParts = [];
                if (q.paper_year) labelParts.push(String(q.paper_year));
                if (q.document_title) labelParts.push(q.document_title);
                const key = labelParts.join(' — ') || '';
                if (key !== selectedPaperFilter) return false;
            }

            if (query) {
                const textMatch = q.question_text?.toLowerCase().includes(query);
                const numMatch = q.question_number?.toLowerCase().includes(query);
                const docMatch = q.document_title?.toLowerCase().includes(query);
                const topicMatch = q.topics?.some((t) =>
                    t.title?.toLowerCase().includes(query)
                );
                if (!textMatch && !numMatch && !docMatch && !topicMatch) {
                    return false;
                }
            }
            return true;
        });
    }, [questions, searchQuery, selectedPaperFilter]);

    const selectedCount = selectedIds.size;
    const selectionProgress = Math.min(
        100,
        Math.round((selectedCount / MAX_SESSION_QUESTIONS) * 100)
    );

    const allFilteredSelected =
        filteredQuestions.length > 0 &&
        filteredQuestions.every((q) => selectedIds.has(q.id));

    const handleToggleAllFiltered = () => {
        if (allFilteredSelected) {
            onClearSelect();
            return;
        }
        const cappedIds = filteredQuestions
            .slice(0, MAX_SESSION_QUESTIONS)
            .map((q) => q.id);
        if (filteredQuestions.length > MAX_SESSION_QUESTIONS) {
            toast(`Selected the first ${MAX_SESSION_QUESTIONS} questions (maximum per session).`);
        }
        onSelectAll(cappedIds);
    };

    const handleCardToggle = (questionId) => {
        if (!selectedIds.has(questionId) && selectedCount >= MAX_SESSION_QUESTIONS) {
            toast.error(`You can select up to ${MAX_SESSION_QUESTIONS} questions per session.`);
            return;
        }
        onToggleSelect(questionId);
    };

    const hasActiveFilters = Boolean(
        searchQuery.trim() || selectedPaperFilter !== 'all' || selectedTopicId
    );

    const handleResetFilters = () => {
        setSearchQuery('');
        setSelectedPaperFilter('all');
        onClearSelect();
        onSelectTopic('');
    };

    return (
        <div className="d-flex flex-column gap-4">
            {/* Editorial Header Block */}
            <div className="practice-section-header mb-0">
                <div style={{ maxWidth: 680 }}>
                    <div className="practice-eyebrow-badge">
                        <span
                            className="rounded-circle bg-primary"
                            style={{ width: 6, height: 6 }}
                        />
                        <span>Official Examination Archive</span>
                    </div>
                    <h2 className="practice-section-title">Past-Paper Practice</h2>
                    <p className="practice-section-subtitle">
                        Select verified questions extracted from official university past exams to practise written responses.
                    </p>
                </div>

                {/* Right-aligned Stats Capsule */}
                <div className="practice-surface-card px-3.5 py-2.5 d-inline-flex align-items-center gap-3 flex-shrink-0">
                    <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-patch-check-fill text-primary fs-5" aria-hidden="true" />
                        <div>
                            <div className="fw-bold text-dark text-xs lh-sm">{total} Reviewed</div>
                            <div className="text-secondary text-3xs">Available in Corpus</div>
                        </div>
                    </div>
                    <div className="vr opacity-25" style={{ height: 28 }} />
                    <div>
                        <div className="fw-bold text-dark text-xs lh-sm">Max {MAX_SESSION_QUESTIONS}</div>
                        <div className="text-secondary text-3xs">Per Practice Run</div>
                    </div>
                </div>
            </div>

            {/* Filter Card */}
            <div className="practice-surface-card">
                <div className="practice-filter-row mt-0">
                    {/* Keyword Search */}
                    <div className="position-relative flex-grow-1" style={{ minWidth: 220 }}>
                        <i
                            className="bi bi-search position-absolute top-50 start-0 translate-middle-y ps-3 text-muted"
                            style={{ zIndex: 4, fontSize: '0.8125rem' }}
                            aria-hidden="true"
                        />
                        <input
                            type="search"
                            className="form-control ps-5 pe-4 practice-filter-input"
                            placeholder="Filter questions by keyword..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            aria-label="Filter past-paper questions by keyword"
                        />
                    </div>

                    {/* Topic Filter */}
                    <div style={{ minWidth: 200, flex: '1 1 220px', maxWidth: 260 }}>
                        <select
                            className="form-select practice-filter-select"
                            value={selectedTopicId}
                            onChange={(e) => {
                                onClearSelect();
                                onSelectTopic(e.target.value);
                            }}
                            aria-label="Filter by syllabus topic"
                        >
                            <option value="">All Syllabus Topics</option>
                            {topics.map((t) => (
                                <option key={t.id} value={t.id}>
                                    {t.title}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Dynamic Year / Paper Filter */}
                    {paperOptions.length > 0 && (
                        <div style={{ minWidth: 180, flex: '1 1 200px', maxWidth: 260 }}>
                            <select
                                className="form-select practice-filter-select"
                                value={selectedPaperFilter}
                                onChange={(e) => setSelectedPaperFilter(e.target.value)}
                                aria-label="Filter by past paper or year"
                            >
                                <option value="all">All Past Papers</option>
                                {paperOptions.map((opt) => (
                                    <option key={opt} value={opt}>
                                        {opt}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>

                {/* Result Count & Reset Footer Strip */}
                <div className="practice-filter-footer">
                    <span>
                        Showing <strong className="text-dark">{filteredQuestions.length}</strong> of{' '}
                        {questions.length} reviewed {questions.length === 1 ? 'question' : 'questions'}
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

            {/* Single-Row Horizontal Selection & Launch Bar */}
            <div className="practice-action-bar">
                <div className="practice-action-left">
                    <button
                        type="button"
                        className="practice-select-all-btn"
                        onClick={handleToggleAllFiltered}
                        disabled={filteredQuestions.length === 0}
                    >
                        <i
                            className={`bi bi-${
                                allFilteredSelected ? 'check-square-fill text-primary' : 'square'
                            }`}
                            aria-hidden="true"
                        />
                        <span>
                            {allFilteredSelected
                                ? 'Deselect All'
                                : `Select All (${Math.min(filteredQuestions.length, MAX_SESSION_QUESTIONS)})`}
                        </span>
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
                        variant="primary"
                        size="sm"
                        className="text-xs fw-semibold px-3.5 py-2 shadow-2xs d-inline-flex align-items-center gap-1.5 rounded-3"
                        disabled={selectedCount === 0 || isStarting}
                        onClick={onStartSession}
                    >
                        {isStarting ? (
                            <>
                                <span
                                    className="spinner-border spinner-border-sm"
                                    role="status"
                                    aria-hidden="true"
                                />
                                <span>Starting Session…</span>
                            </>
                        ) : (
                            <>
                                <i className="bi bi-play-fill fs-6" aria-hidden="true" />
                                <span>
                                    {selectedCount === 0
                                        ? 'Start Past-Paper Practice (Select)'
                                        : `Start Past-Paper Practice (${selectedCount} ${selectedCount === 1 ? 'Question' : 'Questions'})`}
                                </span>
                            </>
                        )}
                    </Button>
                </div>
            </div>

            {/* Main Content States: Loading / Error / Empty / List */}
            {isLoading ? (
                <div className="past-paper-list">
                    {[1, 2, 3, 4].map((n) => (
                        <div key={n} className="past-paper-card" style={{ cursor: 'default' }}>
                            <div className="cm-skeleton mb-2" style={{ height: 18, width: '78%' }} />
                            <div className="cm-skeleton" style={{ height: 14, width: '42%' }} />
                        </div>
                    ))}
                </div>
            ) : isError ? (
                <ErrorState
                    title="Could not load past-paper questions"
                    error={error}
                    onRetry={onRetry}
                />
            ) : questions.length === 0 ? (
                <div className="card border border-light-subtle rounded-4 p-5 text-center bg-white shadow-2xs">
                    <div
                        className="badge-soft-primary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                        style={{ width: 56, height: 56 }}
                    >
                        <i className="bi bi-journal-check fs-4 text-primary" aria-hidden="true" />
                    </div>
                    <h3 className="h6 fw-bold text-dark mb-1">
                        No reviewed past-paper questions yet
                    </h3>
                    <p className="text-secondary text-xs mb-3 mx-auto" style={{ maxWidth: 420 }}>
                        {selectedTopicId
                            ? 'No reviewed past-paper questions are mapped to this topic yet. Try selecting All Syllabus Topics or review questions in the Past Papers tab.'
                            : 'Review questions in the Past Papers tab to unlock this mode.'}
                    </p>
                    <div className="d-flex justify-content-center gap-2">
                        {selectedTopicId && (
                            <Button
                                variant="white"
                                size="sm"
                                className="text-xs border"
                                onClick={() => onSelectTopic('')}
                            >
                                Show All Topics
                            </Button>
                        )}
                        <Link
                            to={coursePath(courseId, COURSE_TAB.PAST_PAPERS)}
                            className="btn btn-primary btn-sm text-xs fw-semibold px-3 py-1.5 rounded-3 d-inline-flex align-items-center gap-1.5"
                        >
                            <span>Go to Past Papers Tab</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            ) : filteredQuestions.length === 0 ? (
                <div className="card border border-light-subtle rounded-4 p-4 text-center bg-white shadow-2xs">
                    <p className="text-secondary text-sm mb-2">
                        No reviewed past-paper questions match your current filters.
                    </p>
                    <div>
                        <Button
                            variant="white"
                            size="sm"
                            className="text-xs border"
                            onClick={() => {
                                setSearchQuery('');
                                setSelectedPaperFilter('all');
                            }}
                        >
                            Clear Search & Paper Filters
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="past-paper-list">
                    {filteredQuestions.map((q) => {
                        const isSelected = selectedIds.has(q.id);
                        const firstTopic = q.topics?.[0]?.title;
                        const extraTopicCount =
                            q.topics && q.topics.length > 1 ? q.topics.length - 1 : 0;

                        const paperBadge =
                            q.paper_year && q.document_title
                                ? `${q.paper_year} • ${q.document_title}`
                                : q.paper_year
                                  ? `${q.paper_year} Paper`
                                  : q.document_title || 'Past Paper';

                        return (
                            <article
                                key={q.id}
                                className={`past-paper-card ${isSelected ? 'is-selected' : ''}`}
                                onClick={(e) => {
                                    if (e.target.closest('input[type="checkbox"]')) return;
                                    handleCardToggle(q.id);
                                }}
                            >
                                <div className="d-flex align-items-start gap-3">
                                    <input
                                        type="checkbox"
                                        className="past-paper-checkbox flex-shrink-0"
                                        checked={isSelected}
                                        onChange={() => handleCardToggle(q.id)}
                                        aria-label={`Select past-paper question ${q.question_number || ''}`}
                                    />

                                    <div className="flex-grow-1 min-w-0">
                                        <div className="d-flex flex-column flex-sm-row align-items-sm-baseline justify-content-between gap-2">
                                            <p
                                                className="mb-0 text-dark fw-semibold text-break"
                                                style={{ fontSize: '0.9375rem', lineHeight: 1.5 }}
                                            >
                                                {q.question_text}
                                            </p>
                                            {q.marks != null && (
                                                <span className="past-paper-marks-badge flex-shrink-0">
                                                    {q.marks} {Number(q.marks) === 1 ? 'Mark' : 'Marks'}
                                                </span>
                                            )}
                                        </div>

                                        {/* Metadata Pill Strip (max 4 chips, wraps cleanly) */}
                                        <div className="d-flex flex-wrap align-items-center gap-2 mt-3 text-xs text-secondary">
                                            <span className="badge badge-soft-primary rounded-2 px-2 py-1 text-2xs fw-semibold d-inline-flex align-items-center gap-1">
                                                <i className="bi bi-mortarboard" aria-hidden="true" />
                                                <span className="text-truncate" style={{ maxWidth: 200 }}>
                                                    {paperBadge}
                                                </span>
                                            </span>

                                            {q.question_number && (
                                                <span className="badge bg-light text-secondary border border-light-subtle rounded-2 px-2 py-1 text-2xs fw-medium">
                                                    Q{q.question_number}
                                                </span>
                                            )}

                                            {q.page_number != null && (
                                                <span className="badge bg-light text-secondary border border-light-subtle rounded-2 px-2 py-1 text-2xs fw-medium">
                                                    Page {q.page_number}
                                                </span>
                                            )}

                                            {firstTopic && (
                                                <span className="badge bg-light text-dark border border-light-subtle rounded-2 px-2 py-1 text-2xs fw-medium d-inline-flex align-items-center gap-1">
                                                    <i className="bi bi-diagram-2 text-primary" aria-hidden="true" />
                                                    <span>
                                                        {firstTopic}
                                                        {extraTopicCount > 0 ? ` +${extraTopicCount}` : ''}
                                                    </span>
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {/* Pedagogy Notice Footer Card */}
            <div className="practice-surface-card d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                <div className="d-flex align-items-start gap-3">
                    <i className="bi bi-info-circle-fill text-primary fs-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                        <div className="fw-semibold text-dark text-xs mb-0.5">
                            Official Examination Pedagogy &amp; Assessment Note
                        </div>
                        <p className="text-secondary text-xs mb-0" style={{ maxWidth: 660 }}>
                            Only reviewed past-paper questions appear here. Written responses are saved for your own review and are not automatically graded.
                        </p>
                    </div>
                </div>
                <Link
                    to={coursePath(courseId, COURSE_TAB.PAST_PAPERS)}
                    className="text-xs fw-semibold text-primary text-decoration-none d-inline-flex align-items-center gap-1 flex-shrink-0"
                >
                    <span>Manage in Past Papers tab</span>
                    <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
            </div>
        </div>
    );
}
