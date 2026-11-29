import { formatConfidence } from '@/utils/formatConfidence';
import { useConfirmMapping } from '../hooks/useConfirmMapping';
import { useUnmapQuestionTopic } from '../hooks/usePastPaperMutations';

/**
 * Compact topic chips for question table rows, cards, and review panels.
 * Supports confirming or removing ai_suggested mappings inline.
 */
export default function QuestionTopicChips({
    courseId,
    questionId,
    questionTopics = [],
    courseTopics = [],
    onManageTopics,
    maxVisible = 2,
}) {
    const confirmMutation = useConfirmMapping(courseId);
    const unmapMutation = useUnmapQuestionTopic(courseId);

    const resolvedTopics = questionTopics.map((qt) => {
        const found = courseTopics.find((t) => t.id === qt.topic_id);
        return {
            topic_id: qt.topic_id,
            title: found?.title || qt.topic_title || qt.title || 'Unknown Topic',
            mapping_method: qt.mapping_method,
            confidence: qt.confidence,
        };
    });

    const visibleTopics = resolvedTopics.slice(0, maxVisible);
    const hiddenCount = resolvedTopics.length - maxVisible;
    const canMutateInline = Boolean(courseId && questionId);

    if (resolvedTopics.length === 0) {
        return (
            <button
                type="button"
                className="btn btn-ghost btn-sm text-xs py-1 px-2 text-muted d-inline-flex align-items-center gap-1.5 border border-dashed rounded-2"
                onClick={onManageTopics}
                title="Map syllabus topics"
            >
                <i className="bi bi-plus-lg text-primary" style={{ fontSize: '0.6875rem' }} aria-hidden="true" />
                <span>Map topic</span>
            </button>
        );
    }

    return (
        <div className="pp-topic-chips">
            {visibleTopics.map((t) => {
                const isAiSuggested =
                    t.mapping_method === 'ai_suggested' || t.mapping_method === 'ai';

                if (isAiSuggested) {
                    const conf = formatConfidence(t.confidence);
                    const isConfirming =
                        confirmMutation.isPending &&
                        confirmMutation.variables?.questionId === questionId &&
                        confirmMutation.variables?.topicId === t.topic_id;
                    const isRemoving =
                        unmapMutation.isPending &&
                        unmapMutation.variables?.questionId === questionId &&
                        unmapMutation.variables?.topicId === t.topic_id;
                    const isBusy = isConfirming || isRemoving;

                    const confidenceText = conf ? `${conf.tier} ${conf.percent}` : null;
                    const fullTitle = `${t.title} (AI Suggested${conf ? ` · ${conf.label}` : ''})`;

                    return (
                        <span
                            key={t.topic_id}
                            className="pp-ai-topic-chip"
                            title={fullTitle}
                        >
                            <i
                                className="bi bi-stars pp-ai-topic-chip__icon"
                                aria-hidden="true"
                            />
                            <span className="pp-ai-topic-chip__label ml-tabular">
                                {t.title}
                                {confidenceText ? ` • ${confidenceText}` : ''}
                            </span>

                            {canMutateInline ? (
                                <span className="pp-ai-topic-chip__actions">
                                    <button
                                        type="button"
                                        className="pp-ai-topic-chip__btn pp-ai-topic-chip__btn--confirm"
                                        aria-label="Confirm suggested topic"
                                        title="Confirm topic mapping"
                                        disabled={isBusy}
                                        onClick={() =>
                                            confirmMutation.mutate({
                                                questionId,
                                                topicId: t.topic_id,
                                            })
                                        }
                                    >
                                        <i className="bi bi-check-lg" aria-hidden="true" />
                                    </button>
                                    <button
                                        type="button"
                                        className="pp-ai-topic-chip__btn pp-ai-topic-chip__btn--reject"
                                        aria-label="Reject suggested topic"
                                        title="Remove suggested topic"
                                        disabled={isBusy}
                                        onClick={() =>
                                            unmapMutation.mutate({
                                                questionId,
                                                topicId: t.topic_id,
                                            })
                                        }
                                    >
                                        <i className="bi bi-x-lg" aria-hidden="true" />
                                    </button>
                                </span>
                            ) : null}
                        </span>
                    );
                }

                return (
                    <span
                        key={t.topic_id}
                        className="badge pp-topic-chip badge-soft-primary"
                        title={t.title}
                    >
                        <span className="text-truncate">{t.title}</span>
                    </span>
                );
            })}

            {hiddenCount > 0 && (
                <button
                    type="button"
                    className="badge badge-soft-neutral border-0 text-muted cursor-pointer"
                    style={{ fontSize: '0.6875rem', padding: '0.2rem 0.45rem' }}
                    onClick={onManageTopics}
                    title="View all mapped topics"
                >
                    +{hiddenCount}
                </button>
            )}

            <button
                type="button"
                className="pp-topic-edit-btn"
                onClick={onManageTopics}
                title="Manage topic mappings"
                aria-label="Manage topics"
            >
                <i className="bi bi-pencil-square" style={{ fontSize: '0.75rem' }} aria-hidden="true" />
            </button>
        </div>
    );
}
