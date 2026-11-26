import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@/components/ui/Button';
import { branchPracticeFormSchema } from '../schemas';
import {
    BRANCH_DEFAULT_PER_TOPIC,
    BRANCH_DEFAULT_TOTAL,
    BRANCH_MAX_PER_TOPIC,
    BRANCH_MAX_TOTAL,
    BRANCH_MIN_PER_TOPIC,
    BRANCH_MIN_TOTAL,
} from '../constants';

/**
 * BranchPracticeSetup - Stage F10B Setup panel for Depth-First Search (DFS) branch practice.
 * Allows selecting a syllabus topic, configuring per-topic and total question caps,
 * and offers a direct fallback to Generate Questions if the selected branch has none.
 */
export default function BranchPracticeSetup({
    topics = [],
    initialTopicId = '',
    onStartBranch,
    isStarting = false,
    branchError = null,
    onSwitchToGenerate,
}) {
    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(branchPracticeFormSchema),
        defaultValues: {
            topic_id: initialTopicId || '',
            max_questions_per_topic: BRANCH_DEFAULT_PER_TOPIC,
            max_total_questions: BRANCH_DEFAULT_TOTAL,
        },
    });

    const selectedTopicId = watch('topic_id');

    useEffect(() => {
        if (initialTopicId) {
            setValue('topic_id', initialTopicId);
        } else if (topics.length > 0 && !selectedTopicId) {
            setValue('topic_id', topics[0].id);
        }
    }, [initialTopicId, topics, selectedTopicId, setValue]);

    const onSubmit = (values) => {
        if (isStarting) return;
        onStartBranch(values);
    };

    const errorMessage =
        branchError?.response?.data?.error?.message ||
        branchError?.response?.data?.detail ||
        branchError?.message ||
        '';
    const isNoQuestionsError =
        Boolean(branchError) &&
        errorMessage.toLowerCase().includes('no generated practice questions');

    return (
        <div className="d-flex flex-column gap-4">
            {/* Editorial Header */}
            <div className="practice-section-header mb-0">
                <div style={{ maxWidth: 680 }}>
                    <div className="practice-eyebrow-badge is-branch">
                        <i className="bi bi-diagram-3-fill" aria-hidden="true" />
                        <span>Syllabus Graph Traversal</span>
                    </div>
                    <h2 className="practice-section-title">Branch Practice</h2>
                    <p className="practice-section-subtitle">
                        Practise an entire syllabus topic together with all of its descendant subtopics in depth-first order.
                    </p>
                </div>
            </div>

            {/* Branch Configuration Card */}
            <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="practice-surface-card p-4"
            >
                <div className="row g-4">
                    {/* Topic Selector */}
                    <div className="col-12">
                        <label htmlFor="branch-topic-select" className="form-label text-xs fw-bold text-dark">
                            Root Syllabus Topic <span className="text-danger">*</span>
                        </label>
                        <select
                            id="branch-topic-select"
                            className={`form-select text-sm rounded-3 ${errors.topic_id ? 'is-invalid' : ''}`}
                            disabled={topics.length === 0 || isStarting}
                            {...register('topic_id')}
                        >
                            {topics.length === 0 ? (
                                <option value="">No syllabus topics available</option>
                            ) : (
                                <>
                                    <option value="">Select a syllabus topic…</option>
                                    {topics.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.title}
                                        </option>
                                    ))}
                                </>
                            )}
                        </select>
                        {errors.topic_id && (
                            <div className="invalid-feedback d-block text-xs">
                                {errors.topic_id.message}
                            </div>
                        )}
                    </div>

                    {/* Max Questions Per Topic */}
                    <div className="col-12 col-md-6">
                        <label htmlFor="branch-max-per-topic" className="form-label text-xs fw-bold text-dark">
                            Max Questions Per Topic ({BRANCH_MIN_PER_TOPIC}–{BRANCH_MAX_PER_TOPIC})
                        </label>
                        <input
                            id="branch-max-per-topic"
                            type="number"
                            min={BRANCH_MIN_PER_TOPIC}
                            max={BRANCH_MAX_PER_TOPIC}
                            className={`form-control text-sm rounded-3 ${
                                errors.max_questions_per_topic ? 'is-invalid' : ''
                            }`}
                            disabled={isStarting}
                            {...register('max_questions_per_topic')}
                        />
                        {errors.max_questions_per_topic ? (
                            <div className="invalid-feedback d-block text-xs">
                                {errors.max_questions_per_topic.message}
                            </div>
                        ) : (
                            <div className="form-text text-2xs text-secondary">
                                Caps how many questions each topic in the subtree contributes.
                            </div>
                        )}
                    </div>

                    {/* Max Total Questions */}
                    <div className="col-12 col-md-6">
                        <label htmlFor="branch-max-total" className="form-label text-xs fw-bold text-dark">
                            Max Total Questions ({BRANCH_MIN_TOTAL}–{BRANCH_MAX_TOTAL})
                        </label>
                        <input
                            id="branch-max-total"
                            type="number"
                            min={BRANCH_MIN_TOTAL}
                            max={BRANCH_MAX_TOTAL}
                            className={`form-control text-sm rounded-3 ${
                                errors.max_total_questions ? 'is-invalid' : ''
                            }`}
                            disabled={isStarting}
                            {...register('max_total_questions')}
                        />
                        {errors.max_total_questions ? (
                            <div className="invalid-feedback d-block text-xs">
                                {errors.max_total_questions.message}
                            </div>
                        ) : (
                            <div className="form-text text-2xs text-secondary">
                                Total questions included in the combined branch session.
                            </div>
                        )}
                    </div>
                </div>

                {/* DFS Order Note */}
                <div className="mt-4 p-3 rounded-3 bg-light border border-light-subtle d-flex align-items-start gap-2.5 text-xs text-secondary">
                    <i className="bi bi-info-circle-fill mt-0.5 flex-shrink-0" style={{ color: '#712AE2' }} aria-hidden="true" />
                    <span>
                        <strong>Traversal order:</strong> Depth-First Search (DFS) across the selected topic and all descendant subtopics.
                    </span>
                </div>

                {/* Empty / No-Questions Guidance Card */}
                {isNoQuestionsError && (
                    <div
                        className="mt-4 p-4 rounded-3 bg-warning bg-opacity-10 border border-warning border-opacity-50 d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3"
                        role="alert"
                    >
                        <div>
                            <div className="fw-bold text-dark text-xs mb-1">
                                No generated questions found in this branch
                            </div>
                            <p className="text-secondary text-xs mb-0">
                                Generate practice questions for this topic first, then come back to run a branch session.
                            </p>
                        </div>
                        <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            className="text-xs fw-semibold px-3 py-2 flex-shrink-0 d-inline-flex align-items-center gap-1.5"
                            onClick={() => onSwitchToGenerate?.(selectedTopicId)}
                        >
                            <i className="bi bi-stars" aria-hidden="true" />
                            <span>Generate Questions for This Topic</span>
                        </Button>
                    </div>
                )}

                {/* Launch Action */}
                <div className="d-flex justify-content-end mt-4 pt-3 border-top border-light-subtle">
                    <Button
                        type="submit"
                        variant="primary"
                        size="md"
                        className="text-xs fw-bold px-4 py-2 rounded-3 d-inline-flex align-items-center gap-2 shadow-2xs"
                        disabled={!selectedTopicId || topics.length === 0 || isStarting}
                    >
                        {isStarting ? (
                            <>
                                <span
                                    className="spinner-border spinner-border-sm"
                                    role="status"
                                    aria-hidden="true"
                                />
                                <span>Building DFS Branch Session…</span>
                            </>
                        ) : (
                            <>
                                <i className="bi bi-play-circle-fill" aria-hidden="true" />
                                <span>Start Branch Practice</span>
                                <i className="bi bi-arrow-right" aria-hidden="true" />
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
}
