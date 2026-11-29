import { useMemo, useState } from 'react';
import ErrorState from '@/components/shared/ErrorState';
import { formatPercent } from '@/utils/formatPercent';
import { getAiErrorMessage } from '@/utils/aiErrors';
import {
    DEFAULT_PRIORITY_WEIGHTS,
    ENABLE_WEIGHT_EDITING,
} from '../constants';
import { usePriority } from '../hooks/usePriority';
import { usePriorityWeights } from '../hooks/usePriorityWeights';
import { useSavePriorityWeights } from '../hooks/useSavePriorityWeights';

const WEIGHT_FACTORS = [
    {
        key: 'frequency',
        sub: '1',
        title: 'Past-Paper Frequency',
        defaultPct: 40,
        color: '#0077FE',
        softBg: '#EFF6FF',
        fallbackDesc: 'Higher frequency increases emphasis on recurring exam questions and patterns.',
        scale: ['0% (Ignore History)', 'High Correlation', '100% (Strict Frequency)'],
    },
    {
        key: 'marks',
        sub: '2',
        title: 'Question Marks Weight',
        defaultPct: 25,
        color: '#712AE2',
        softBg: '#F3E8FF',
        fallbackDesc: 'Prioritizes topics that carry high-value multi-part questions and long proofs.',
        scale: ['0% (Equal Point Density)', 'Balanced Point Load', '100% (High-Yield Marks)'],
    },
    {
        key: 'syllabus_weight',
        sub: '3',
        title: 'Syllabus Breadth & Prerequisites',
        defaultPct: 20,
        color: '#B10077',
        softBg: '#FDF2F8',
        fallbackDesc: 'Weights foundational topics that unblock downstream learning in the syllabus tree.',
        scale: ['0% (Ignore Precedence)', 'Foundational Nodes', '100% (Topological First)'],
    },
    {
        key: 'mastery',
        sub: '4',
        title: 'Mastery Deficit',
        defaultPct: 15,
        color: '#4F46E5',
        softBg: '#EEF2FF',
        fallbackDesc: 'Elevates topics where current personal practice accuracy is below proficiency threshold.',
        scale: ['0% (Ignore Weakness)', 'Adaptive Diagnostic', '100% (Weakest Areas)'],
    },
];

function formatSignedDelta(delta) {
    const rounded = Math.round(delta);
    if (rounded > 0) return `+${rounded}%`;
    if (rounded < 0) return `${rounded}%`;
    return '0%';
}

function getTierMeta(score) {
    if (score >= 70) return { label: 'HIGH', className: 'is-high' };
    if (score >= 40) return { label: 'MED', className: 'is-med' };
    return { label: 'LOW', className: 'is-low' };
}

/**
 * Two-Column Priority Weights Calibration Console & Live Topic Re-Rank Preview.
 * Powered by GET /priority/weights and GET /priority; saving is gated behind ENABLE_WEIGHT_EDITING.
 */
export default function PriorityWeightsPanel({ courseId, onViewPriority }) {
    const weightsQuery = usePriorityWeights(courseId);
    const priorityQuery = usePriority(courseId);
    const saveMutation = useSavePriorityWeights(courseId);
    const [draftPctOverrides, setDraftPctOverrides] = useState(null);

    const defaultWeights = weightsQuery.data?.defaults || DEFAULT_PRIORITY_WEIGHTS;

    const defaultPct = useMemo(
        () => ({
            frequency: Math.round(
                Number(defaultWeights.frequency ?? DEFAULT_PRIORITY_WEIGHTS.frequency) * 100,
            ),
            marks: Math.round(
                Number(defaultWeights.marks ?? DEFAULT_PRIORITY_WEIGHTS.marks) * 100,
            ),
            syllabus_weight: Math.round(
                Number(defaultWeights.syllabus_weight ?? DEFAULT_PRIORITY_WEIGHTS.syllabus_weight) *
                    100,
            ),
            mastery: Math.round(
                Number(defaultWeights.mastery ?? DEFAULT_PRIORITY_WEIGHTS.mastery) * 100,
            ),
        }),
        [defaultWeights],
    );

    const serverPct = useMemo(() => {
        const w = weightsQuery.data?.weights || {};
        return {
            frequency: Math.round(Number(w.frequency ?? defaultWeights.frequency) * 100),
            marks: Math.round(Number(w.marks ?? defaultWeights.marks) * 100),
            syllabus_weight: Math.round(
                Number(w.syllabus_weight ?? defaultWeights.syllabus_weight) * 100,
            ),
            mastery: Math.round(Number(w.mastery ?? defaultWeights.mastery) * 100),
        };
    }, [weightsQuery.data?.weights, defaultWeights]);

    const pct = draftPctOverrides ?? serverPct;
    const descriptions = weightsQuery.data?.description || {};

    const rawPercentSum =
        pct.frequency + pct.marks + pct.syllabus_weight + pct.mastery;

    const { norm, normPct } = useMemo(() => {
        const nextNorm = {};
        const nextNormPct = {};
        for (const factor of WEIGHT_FACTORS) {
            const share = rawPercentSum > 0 ? pct[factor.key] / rawPercentSum : 0.25;
            nextNorm[factor.key] = share;
            nextNormPct[factor.key] = share * 100;
        }
        return { norm: nextNorm, normPct: nextNormPct };
    }, [pct, rawPercentSum]);

    const priorityTopics = useMemo(
        () => (Array.isArray(priorityQuery.data?.topics) ? priorityQuery.data.topics : []),
        [priorityQuery.data?.topics],
    );

    const simulatedTopFive = useMemo(() => {
        if (priorityTopics.length === 0) return [];

        const scored = priorityTopics.map((topic, oldIndex) => {
            const vals = topic.factors?.values;
            let simulatedScore = Number(topic.priority_score ?? 0);

            if (vals) {
                const f = Number(vals.frequency ?? 0);
                const m = Number(vals.marks ?? 0);
                const s = Number(vals.syllabus_weight ?? vals.syllabus ?? 0);
                const d = Number(vals.mastery ?? 0);
                simulatedScore =
                    100 *
                    (f * norm.frequency +
                        m * norm.marks +
                        s * norm.syllabus_weight +
                        d * norm.mastery);
            }

            return {
                topicId: topic.topic_id,
                title: topic.topic_title,
                oldIndex,
                simulatedScore,
            };
        });

        scored.sort((a, b) => b.simulatedScore - a.simulatedScore);

        return scored.slice(0, 5).map((item, newIndex) => ({
            ...item,
            rank: newIndex + 1,
            rankDelta: item.oldIndex - newIndex,
        }));
    }, [priorityTopics, norm]);

    const topFactor = useMemo(() => {
        let best = WEIGHT_FACTORS[0];
        for (const factor of WEIGHT_FACTORS) {
            if (normPct[factor.key] > normPct[best.key]) {
                best = factor;
            }
        }
        return best;
    }, [normPct]);

    const examYieldDelta =
        normPct.frequency + normPct.marks - (defaultPct.frequency + defaultPct.marks);
    const syllabusMasteryDelta =
        normPct.syllabus_weight +
        normPct.mastery -
        (defaultPct.syllabus_weight + defaultPct.mastery);

    const handlePctChange = (key, rawValue) => {
        const parsed = Number(rawValue);
        const clamped = Number.isFinite(parsed)
            ? Math.min(100, Math.max(0, Math.round(parsed)))
            : 0;
        setDraftPctOverrides({
            ...pct,
            [key]: clamped,
        });
    };

    const handleResetDefaults = () => {
        setDraftPctOverrides({ ...defaultPct });
    };

    const handleSave = async () => {
        if (!ENABLE_WEIGHT_EDITING || rawPercentSum <= 0) return;
        try {
            await saveMutation.mutateAsync({
                frequency: Number(norm.frequency.toFixed(4)),
                marks: Number(norm.marks.toFixed(4)),
                syllabus_weight: Number(norm.syllabus_weight.toFixed(4)),
                mastery: Number(norm.mastery.toFixed(4)),
            });
            setDraftPctOverrides(null);
        } catch {
            // Toast handled in useSavePriorityWeights
        }
    };

    if (weightsQuery.isLoading) {
        return (
            <div className="wcal-grid" aria-busy="true" aria-label="Loading priority weights calibration console">
                <div className="d-flex flex-column gap-3">
                    <div className="wcal-card placeholder-glow">
                        <span className="placeholder col-6 rounded mb-2" style={{ height: 24 }} />
                        <span className="placeholder col-12 rounded" style={{ height: 32 }} />
                    </div>
                    {[1, 2, 3, 4].map((n) => (
                        <div key={n} className="wcal-card placeholder-glow">
                            <span className="placeholder col-7 rounded mb-2" style={{ height: 20 }} />
                            <span className="placeholder col-12 rounded" style={{ height: 28 }} />
                        </div>
                    ))}
                </div>
                <div className="d-flex flex-column gap-3">
                    <div className="wcal-card placeholder-glow">
                        <span className="placeholder col-6 rounded mb-3" style={{ height: 22 }} />
                        <span className="placeholder col-12 rounded" style={{ height: 140 }} />
                    </div>
                </div>
            </div>
        );
    }

    if (weightsQuery.isError) {
        return (
            <div className="priority-table-card p-4">
                <ErrorState
                    title="Could not load priority weights"
                    message={getAiErrorMessage(
                        weightsQuery.error,
                        'Unable to load priority ranking weights.',
                    )}
                    onRetry={() => weightsQuery.refetch()}
                />
            </div>
        );
    }

    return (
        <div className="wcal-grid">
            {/* Left Column: Calibration Console & Factor Sliders */}
            <div className="d-flex flex-column gap-3">
                {/* 1. Header & Weight Distribution Continuum Card */}
                <div className="wcal-card">
                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                        <div className="d-flex align-items-center gap-2.5 min-w-0">
                            <span className="wcal-header-icon" aria-hidden="true">
                                <i className="bi bi-sliders2" />
                            </span>
                            <h2 className="wcal-header-title">
                                Algorithmic Priority Weights &amp; Calibration
                            </h2>
                        </div>

                        {ENABLE_WEIGHT_EDITING ? (
                            <span className="wcal-mode-badge is-active">
                                <i className="bi bi-pencil-square" aria-hidden="true" />
                                <span>CUSTOM WEIGHT TUNING ACTIVE</span>
                            </span>
                        ) : (
                            <span className="wcal-mode-badge is-readonly">
                                <i className="bi bi-lock-fill" aria-hidden="true" />
                                <span>READ-ONLY PREVIEW &bull; STAGE B2 REQUIRED</span>
                            </span>
                        )}
                    </div>

                    <p className="wcal-header-subtitle">
                        {ENABLE_WEIGHT_EDITING
                            ? 'Adjust sliders or percentage inputs to calibrate topic ranking urgency according to your revision strategy.'
                            : 'Preview how adjusting the four academic ranking factors shifts topic urgency. Saving custom weights requires the Stage B2 backend update.'}
                    </p>

                    {/* Weight Distribution Continuum */}
                    <div className="wcal-continuum">
                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                            <span className="wcal-continuum__label">
                                WEIGHT DISTRIBUTION CONTINUUM
                            </span>
                            {rawPercentSum === 100 ? (
                                <span className="wcal-continuum__status is-balanced">
                                    <i className="bi bi-check-circle-fill" aria-hidden="true" />
                                    <span>Total Allocation: 100% (Balanced)</span>
                                </span>
                            ) : rawPercentSum > 0 ? (
                                <span className="wcal-continuum__status is-normalized">
                                    <i className="bi bi-arrow-repeat" aria-hidden="true" />
                                    <span>Raw Sum: {rawPercentSum}% (Auto-Normalized to 100%)</span>
                                </span>
                            ) : (
                                <span className="wcal-continuum__status is-zero">
                                    <i className="bi bi-exclamation-triangle-fill" aria-hidden="true" />
                                    <span>Total Allocation: 0% (Select at least one factor)</span>
                                </span>
                            )}
                        </div>

                        <div className="wcal-stacked-bar" aria-hidden="true">
                            {WEIGHT_FACTORS.map((factor) => (
                                <div
                                    key={factor.key}
                                    style={{
                                        width: `${normPct[factor.key]}%`,
                                        backgroundColor: factor.color,
                                        transition: 'width 0.2s ease',
                                    }}
                                />
                            ))}
                        </div>

                        <div className="wcal-legend-strip">
                            {WEIGHT_FACTORS.map((factor) => (
                                <span key={factor.key} className="wcal-legend-item">
                                    <span
                                        className="wcal-legend-dot"
                                        style={{ backgroundColor: factor.color }}
                                        aria-hidden="true"
                                    />
                                    <span>
                                        {factor.title} ({formatPercent(normPct[factor.key])}%)
                                    </span>
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 2. Four Factor Slider Cards */}
                <div className="d-flex flex-column gap-3">
                    {WEIGHT_FACTORS.map((factor) => {
                        const val = pct[factor.key];
                        const desc = descriptions[factor.key] || factor.fallbackDesc;

                        return (
                            <section key={factor.key} className="wcal-card">
                                <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-3">
                                    <div className="d-flex align-items-start gap-3 min-w-0 flex-grow-1">
                                        <span
                                            className="wcal-factor-badge"
                                            style={{
                                                backgroundColor: factor.softBg,
                                                color: factor.color,
                                            }}
                                        >
                                            w<sub>{factor.sub}</sub>
                                        </span>
                                        <div className="min-w-0">
                                            <div className="d-flex flex-wrap align-items-center gap-2">
                                                <h3 className="wcal-factor-title">{factor.title}</h3>
                                                <span className="wcal-default-pill">
                                                    Default: {defaultPct[factor.key]}%
                                                </span>
                                            </div>
                                            <p className="wcal-factor-desc">{desc}</p>
                                        </div>
                                    </div>

                                    <div className="d-flex align-items-center gap-1.5 flex-shrink-0">
                                        <input
                                            type="number"
                                            min={0}
                                            max={100}
                                            value={val}
                                            onChange={(e) => handlePctChange(factor.key, e.target.value)}
                                            aria-label={`${factor.title} percentage`}
                                            className="form-control wcal-pct-input"
                                            style={{ color: factor.color }}
                                        />
                                        <span className="fw-bold text-muted" style={{ fontSize: '0.85rem' }}>
                                            %
                                        </span>
                                    </div>
                                </div>

                                <input
                                    type="range"
                                    min={0}
                                    max={100}
                                    step={1}
                                    value={val}
                                    onChange={(e) => handlePctChange(factor.key, e.target.value)}
                                    aria-label={`${factor.title} slider`}
                                    className="wcal-range"
                                    style={{ accentColor: factor.color }}
                                />

                                <div className="wcal-scale-ticks" aria-hidden="true">
                                    <span>{factor.scale[0]}</span>
                                    <span style={{ color: factor.color, fontWeight: 600 }}>
                                        {factor.scale[1]}
                                    </span>
                                    <span>{factor.scale[2]}</span>
                                </div>
                            </section>
                        );
                    })}
                </div>

                {/* 3. Dynamic Score Formulation & Action Dock Card */}
                <div className="wcal-card">
                    <div className="wcal-formula-box">
                        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1.5">
                            <span className="wcal-continuum__label">
                                DYNAMIC SCORE FORMULATION
                            </span>
                            <span className="fw-bold text-primary" style={{ fontSize: '0.6875rem' }}>
                                Standard Range: [0.0 &ndash; 100.0]
                            </span>
                        </div>
                        <div className="wcal-formula-code">
                            UrgencyScore = 100 &times; [ (Freq &times; {norm.frequency.toFixed(2)}) + (Marks &times; {norm.marks.toFixed(2)}) + (Syllabus &times; {norm.syllabus_weight.toFixed(2)}) + (Deficit &times; {norm.mastery.toFixed(2)}) ]
                        </div>
                    </div>

                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                        <span className="text-muted d-inline-flex align-items-center gap-1.5" style={{ fontSize: '0.78125rem' }}>
                            <i className="bi bi-layers text-primary" aria-hidden="true" />
                            <span>
                                Previewing changes across{' '}
                                <strong className="text-dark">{priorityTopics.length}</strong> curriculum topics
                            </span>
                        </span>

                        <div className="d-flex flex-wrap align-items-center gap-2.5">
                            <button
                                type="button"
                                className="wcal-reset-btn"
                                onClick={handleResetDefaults}
                            >
                                <i className="bi bi-arrow-counterclockwise" aria-hidden="true" />
                                <span>
                                    Reset to Defaults ({defaultPct.frequency}/{defaultPct.marks}/
                                    {defaultPct.syllabus_weight}/{defaultPct.mastery})
                                </span>
                            </button>

                            {ENABLE_WEIGHT_EDITING && (
                                <button
                                    type="button"
                                    className="wcal-save-btn"
                                    disabled={rawPercentSum <= 0 || saveMutation.isPending}
                                    onClick={handleSave}
                                >
                                    {saveMutation.isPending ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                                            <span>Saving...</span>
                                        </>
                                    ) : (
                                        <>
                                            <i className="bi bi-stars" aria-hidden="true" />
                                            <span>Save &amp; Recalculate Priority Rankings</span>
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Column: Real-Data Calibration Impact & Live Topic Re-Rank */}
            <div className="d-flex flex-column gap-3">
                {/* 1. Calibration Impact Card */}
                <div className="wcal-card">
                    <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                        <h3 className="wcal-side-title">Calibration Impact</h3>
                        <span className="wcal-sim-pill">Simulated</span>
                    </div>

                    <div className="wcal-delta-grid">
                        <div className="wcal-delta-tile">
                            <div className="wcal-delta-tile__val is-primary">
                                {formatSignedDelta(examYieldDelta)}
                            </div>
                            <div className="wcal-delta-tile__label">Exam Yield Weight</div>
                        </div>
                        <div className="wcal-delta-tile">
                            <div className="wcal-delta-tile__val is-magenta">
                                {formatSignedDelta(syllabusMasteryDelta)}
                            </div>
                            <div className="wcal-delta-tile__label">Syllabus &amp; Mastery Weight</div>
                        </div>
                    </div>

                    <p className="text-muted mb-0" style={{ fontSize: '0.8125rem', lineHeight: 1.5 }}>
                        Current calibration places highest emphasis on{' '}
                        <strong className="text-dark">{topFactor.title}</strong> (
                        {formatPercent(normPct[topFactor.key])}% normalized share). Exam-facing weights account for{' '}
                        <strong className="text-dark">
                            {formatPercent(normPct.frequency + normPct.marks)}%
                        </strong>{' '}
                        of the composite score.
                    </p>
                </div>

                {/* 2. Live Topic Re-Rank Preview Card */}
                <div className="wcal-card">
                    <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                        <span className="d-inline-flex align-items-center gap-1.5 wcal-side-title">
                            <i className="bi bi-sort-down text-primary" aria-hidden="true" />
                            <span>Live Topic Re-Rank</span>
                        </span>
                        <span className="text-muted" style={{ fontSize: '0.72rem', fontWeight: 600 }}>
                            Top 5 Urgency
                        </span>
                    </div>

                    {priorityQuery.isLoading ? (
                        <div className="placeholder-glow d-flex flex-column gap-2">
                            {[1, 2, 3].map((n) => (
                                <span key={n} className="placeholder col-12 rounded" style={{ height: 48 }} />
                            ))}
                        </div>
                    ) : simulatedTopFive.length === 0 ? (
                        <p className="text-muted mb-0" style={{ fontSize: '0.8125rem', lineHeight: 1.45 }}>
                            Add syllabus topics and past papers to preview live re-ranking.
                        </p>
                    ) : (
                        <div className="d-flex flex-column gap-2">
                            {simulatedTopFive.map((item) => {
                                const tier = getTierMeta(item.simulatedScore);
                                return (
                                    <div key={item.topicId} className="wcal-rank-row">
                                        <div className="d-flex align-items-center gap-2.5 min-w-0 flex-grow-1">
                                            <span className={`wcal-rank-circle ${item.rank === 1 ? 'is-top' : ''}`}>
                                                {item.rank}
                                            </span>
                                            <div className="min-w-0">
                                                <div className="fw-semibold text-dark text-truncate" style={{ fontSize: '0.84375rem' }}>
                                                    {item.title}
                                                </div>
                                                <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                                                    <span className="text-primary fw-semibold">
                                                        {item.simulatedScore.toFixed(1)} Score
                                                    </span>
                                                    {' · '}
                                                    {item.rankDelta > 0 ? (
                                                        <span style={{ color: '#B10077', fontWeight: 600 }}>
                                                            &uarr; {item.rankDelta} rank{item.rankDelta === 1 ? '' : 's'}
                                                        </span>
                                                    ) : item.rankDelta < 0 ? (
                                                        <span>
                                                            &darr; {Math.abs(item.rankDelta)} rank{Math.abs(item.rankDelta) === 1 ? '' : 's'}
                                                        </span>
                                                    ) : (
                                                        <span>No change</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <span className={`wcal-tier-pill ${tier.className}`}>
                                            {tier.label}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {priorityTopics.length > 0 && (
                        <button
                            type="button"
                            className="wcal-view-all-btn"
                            onClick={onViewPriority}
                        >
                            <span>View All {priorityTopics.length} Ranked Units</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                        </button>
                    )}
                </div>

                {/* 3. Ground Truth Constraint Card */}
                <div className="wcal-constraint-card">
                    <i
                        className="bi bi-shield-check fs-5 text-primary flex-shrink-0"
                        style={{ marginTop: 2 }}
                        aria-hidden="true"
                    />
                    <div>
                        <div className="fw-bold text-dark" style={{ fontSize: '0.8125rem' }}>
                            Ground Truth Constraint
                        </div>
                        <p className="text-muted mb-0 mt-0.5" style={{ fontSize: '0.75rem', lineHeight: 1.45 }}>
                            Weights only adjust topic urgency ranking. CourseMind AI ensures all syllabus topics remain included in study planning.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
