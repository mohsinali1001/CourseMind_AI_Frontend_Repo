import { Link } from 'react-router-dom';
import { COURSE_TAB, coursePath } from '@/constants/routes';

function formatEstimatedMinutes(minutes) {
    const mins = Number(minutes);
    if (!Number.isFinite(mins) || mins <= 0) return '';
    if (mins < 60) return `${Math.round(mins)} min`;
    const h = Math.floor(mins / 60);
    const m = Math.round(mins % 60);
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function formatAvgTime(seconds) {
    if (seconds == null || Number.isNaN(Number(seconds))) return '—';
    const rounded = Math.max(0, Math.round(Number(seconds)));
    if (rounded < 60) return `${rounded}s`;
    const mins = Math.floor(rounded / 60);
    const secs = rounded % 60;
    return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}

function formatSourceText(source) {
    if (!source) return null;
    const title = source.document_title || 'Course Document';
    if (source.page_start != null && source.page_end != null && source.page_start !== source.page_end) {
        return `${title} • Pages ${source.page_start}–${source.page_end}`;
    }
    if (source.page_start != null) {
        return `${title} • Page ${source.page_start}`;
    }
    return title;
}

/**
 * SessionReportPanel - Displays the Stage 11A MCQ session report:
 * 4 KPI tiles, per-topic accuracy breakdown, incorrect questions review,
 * and recommended follow-up revision tasks.
 */
export default function SessionReportPanel({
    courseId,
    report,
    questions = [],
    attempts = {},
    onPractiseTopic,
}) {
    const score = report?.score || {};
    const topicBreakdown = Array.isArray(report?.topic_breakdown)
        ? report.topic_breakdown
        : [];
    const incorrectQuestions = Array.isArray(report?.incorrect_questions)
        ? report.incorrect_questions
        : [];
    const followUpTasks = Array.isArray(report?.follow_up_tasks)
        ? report.follow_up_tasks
        : [];

    const accuracyVal = Math.round(Number(score.accuracy_percentage ?? 0));
    const answered = score.answered ?? 0;
    const total = score.total_questions ?? questions.length;
    const correct = score.correct ?? 0;
    const incorrect = score.incorrect ?? 0;
    const unanswered = score.unanswered ?? 0;

    const questionLookup = new Map(questions.map((q) => [q.id, q]));

    return (
        <div className="session-report-stack">
            {/* 1. 4 KPI Score Tiles */}
            <div className="session-report-kpis">
                <div className="session-report-kpi">
                    <span className="session-report-kpi__label">Accuracy</span>
                    <div className="session-report-kpi__value text-primary">{accuracyVal}%</div>
                    <span className="session-report-kpi__sub">
                        {answered} of {total} answered
                    </span>
                </div>

                <div className="session-report-kpi">
                    <span className="session-report-kpi__label">Correct Answers</span>
                    <div className="session-report-kpi__value text-success">{correct}</div>
                    <span className="session-report-kpi__sub">
                        Out of {answered || total} attempted
                    </span>
                </div>

                <div className="session-report-kpi">
                    <span className="session-report-kpi__label">Incorrect / Unanswered</span>
                    <div className="session-report-kpi__value text-danger">
                        {incorrect} / {unanswered}
                    </div>
                    <span className="session-report-kpi__sub">
                        {incorrect === 0 ? 'Zero mistakes' : 'Needs revision'}
                    </span>
                </div>

                <div className="session-report-kpi">
                    <span className="session-report-kpi__label">Avg Response Time</span>
                    <div className="session-report-kpi__value">
                        {formatAvgTime(score.average_response_time_seconds)}
                    </div>
                    <span className="session-report-kpi__sub">Per answered question</span>
                </div>
            </div>

            {/* 2. Per-Topic Breakdown Card */}
            {topicBreakdown.length > 0 && (
                <div className="session-report-card">
                    <div className="session-report-card__header">
                        <h3 className="session-report-card__title">Per-Topic Breakdown</h3>
                        <span className="badge badge-soft-neutral text-xs">
                            {topicBreakdown.length} {topicBreakdown.length === 1 ? 'topic' : 'topics'}
                        </span>
                    </div>

                    {/* Desktop Table (>= 768px) */}
                    <div className="d-none d-md-block table-responsive">
                        <table className="table align-middle mb-0 session-topic-table">
                            <thead>
                                <tr>
                                    <th>Topic</th>
                                    <th className="text-center">Attempted</th>
                                    <th className="text-center">Correct</th>
                                    <th style={{ width: '220px' }}>Accuracy</th>
                                </tr>
                            </thead>
                            <tbody>
                                {topicBreakdown.map((t, idx) => {
                                    const pct = Math.round(Number(t.accuracy_percentage ?? 0));
                                    const barClass =
                                        pct >= 75
                                            ? 'bg-success'
                                            : pct >= 50
                                            ? 'bg-warning'
                                            : 'bg-danger';
                                    return (
                                        <tr key={t.topic_id || idx}>
                                            <td className="fw-semibold text-dark">{t.topic_title}</td>
                                            <td className="text-center text-secondary">{t.answered}</td>
                                            <td className="text-center text-secondary">{t.correct}</td>
                                            <td>
                                                <div className="session-topic-bar-wrap">
                                                    <div className="session-topic-bar">
                                                        <div
                                                            className={`session-topic-bar__fill ${barClass}`}
                                                            style={{ width: `${pct}%` }}
                                                        />
                                                    </div>
                                                    <span className="session-topic-pct">{pct}%</span>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Stacked Cards (< 768px) */}
                    <div className="d-md-none d-flex flex-column gap-2">
                        {topicBreakdown.map((t, idx) => {
                            const pct = Math.round(Number(t.accuracy_percentage ?? 0));
                            const barClass =
                                pct >= 75
                                    ? 'bg-success'
                                    : pct >= 50
                                    ? 'bg-warning'
                                    : 'bg-danger';
                            return (
                                <div key={t.topic_id || idx} className="session-topic-mobile-item">
                                    <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                                        <span className="fw-semibold text-dark small text-truncate">
                                            {t.topic_title}
                                        </span>
                                        <span className="text-secondary small flex-shrink-0">
                                            {t.correct}/{t.answered}
                                        </span>
                                    </div>
                                    <div className="session-topic-bar-wrap">
                                        <div className="session-topic-bar">
                                            <div
                                                className={`session-topic-bar__fill ${barClass}`}
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                        <span className="session-topic-pct">{pct}%</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* 3. Incorrect Questions Review Card */}
            {incorrectQuestions.length > 0 && (
                <div className="session-report-card">
                    <div className="session-report-card__header">
                        <h3 className="session-report-card__title">Incorrect Questions Review</h3>
                        <span className="badge badge-soft-danger text-xs">
                            {incorrectQuestions.length} missed
                        </span>
                    </div>

                    <div className="d-flex flex-column gap-3">
                        {incorrectQuestions.map((item, idx) => {
                            const qObj = questionLookup.get(item.question_id);
                            const localAttempt = attempts[item.question_id];
                            const selectedOpt = qObj?.options?.find(
                                (o) => o.id === localAttempt?.selectedOptionId,
                            );
                            const correctOptText = localAttempt?.correct_option?.option_text;
                            const sourceText = formatSourceText(item.source);

                            return (
                                <div key={item.question_id || idx} className="session-incorrect-item">
                                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                                        <span className="badge badge-soft-neutral text-xs">
                                            {item.topic_title || 'Topic Review'}
                                        </span>
                                        {sourceText && (
                                            <Link
                                                to={coursePath(courseId, COURSE_TAB.DOCUMENTS)}
                                                className="session-source-link"
                                            >
                                                <i className="bi bi-file-earmark-text" aria-hidden="true" />
                                                <span>{sourceText}</span>
                                            </Link>
                                        )}
                                    </div>

                                    <p className="fw-semibold text-dark small mb-2 text-break">
                                        {item.question_text}
                                    </p>

                                    {(selectedOpt || correctOptText) && (
                                        <div className="d-flex flex-column gap-1 mb-2 small">
                                            {selectedOpt && (
                                                <div className="text-danger">
                                                    <strong>Your answer:</strong> {selectedOpt.option_text}
                                                </div>
                                            )}
                                            {correctOptText && (
                                                <div className="text-success">
                                                    <strong>Correct answer:</strong> {correctOptText}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {item.explanation && (
                                        <p className="text-secondary small mb-0 text-break">
                                            {item.explanation}
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* 4. Follow-Up Revision Tasks Card */}
            {followUpTasks.length > 0 && (
                <div className="session-report-card">
                    <div className="session-report-card__header">
                        <h3 className="session-report-card__title">Follow-Up Revision Tasks</h3>
                        <span className="badge badge-soft-primary text-xs">
                            {followUpTasks.length} recommended
                        </span>
                    </div>

                    <div className="d-flex flex-column gap-2">
                        {followUpTasks.map((task, idx) => (
                            <div key={task.topic_id || idx} className="session-task-item">
                                <div className="min-w-0">
                                    <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                                        <span className="fw-bold text-dark small">{task.title}</span>
                                        {task.topic_title && (
                                            <span className="badge badge-soft-neutral text-xs">
                                                {task.topic_title}
                                            </span>
                                        )}
                                        {task.estimated_minutes != null && (
                                            <span className="badge badge-soft-primary text-xs">
                                                {formatEstimatedMinutes(task.estimated_minutes)}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-secondary small mb-0">{task.description}</p>
                                </div>

                                {onPractiseTopic && task.topic_id && (
                                    <button
                                        type="button"
                                        onClick={() => onPractiseTopic(task.topic_id)}
                                        className="mistake-btn-primary flex-shrink-0"
                                    >
                                        <i className="bi bi-arrow-repeat" aria-hidden="true" />
                                        <span>Practise</span>
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
