import { formatPercent } from '@/utils/formatPercent';

function formatFactorVal(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return '0.00';
    return num.toFixed(2);
}

/**
 * PriorityFactorBreakdown - Algorithmic 4-factor weight & normalized value breakdown
 * rendered inside an expanded row in PriorityTable.
 */
export function PriorityFactorBreakdown({ factors, weights }) {
    const values = factors?.values || {};
    const activeWeights = factors?.weights || weights || {};

    const freqWeight = formatPercent((activeWeights.frequency ?? 0.4) * 100, { fallback: '40%' });
    const marksWeight = formatPercent((activeWeights.marks ?? 0.25) * 100, { fallback: '25%' });
    const syllabusWeight = formatPercent(
        (activeWeights.syllabus_weight ?? activeWeights.syllabus ?? 0.2) * 100,
        { fallback: '20%' }
    );
    const masteryWeight = formatPercent((activeWeights.mastery ?? 0.15) * 100, { fallback: '15%' });

    const avgMarks = factors?.average_question_marks;
    const branchNodes = factors?.syllabus_branch_nodes;
    const accuracy = factors?.practice_accuracy;

    const tiles = [
        {
            key: 'frequency',
            label: 'Exam Frequency',
            weight: freqWeight,
            value: formatFactorVal(values.frequency),
            helper:
                factors?.frequency_reason ||
                'Normalized past-paper appearance rate across ready papers',
        },
        {
            key: 'marks',
            label: 'Question Marks',
            weight: marksWeight,
            value: formatFactorVal(values.marks),
            helper:
                avgMarks != null && Number(avgMarks) > 0
                    ? `Avg ${Number(avgMarks).toFixed(1)} marks per question`
                    : 'No question marks recorded yet',
        },
        {
            key: 'syllabus',
            label: 'Syllabus Breadth',
            weight: syllabusWeight,
            value: formatFactorVal(values.syllabus_weight ?? values.syllabus),
            helper:
                branchNodes != null
                    ? `${branchNodes} ${branchNodes === 1 ? 'node' : 'nodes'} in topic branch`
                    : 'Relative syllabus branch size',
        },
        {
            key: 'mastery',
            label: 'Mastery Deficit',
            weight: masteryWeight,
            value: formatFactorVal(values.mastery),
            helper:
                accuracy != null
                    ? `Practice accuracy ${formatPercent(accuracy)}`
                    : 'Not yet assessed (0.50 baseline deficit)',
            accentClass: 'is-purple',
        },
    ];

    return (
        <div className="priority-breakdown-box">
            <div className="priority-breakdown-box__header">
                <div className="d-inline-flex align-items-center gap-1.5">
                    <i className="bi bi-sliders text-primary" aria-hidden="true" />
                    <span className="priority-breakdown-box__title">
                        Algorithmic Factor Weight Breakdown
                    </span>
                </div>
                <span className="text-secondary text-2xs">
                    Normalized Values (0.00 – 1.00)
                </span>
            </div>

            <div className="priority-breakdown-grid">
                {tiles.map((tile) => (
                    <div key={tile.key} className="priority-breakdown-tile">
                        <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                            <span className="text-2xs fw-semibold text-secondary">
                                {tile.label}
                            </span>
                            <span className={`priority-weight-pill ${tile.accentClass || ''}`}>
                                {tile.weight}
                            </span>
                        </div>
                        <div className={`priority-breakdown-tile__val ${tile.accentClass || ''}`}>
                            {tile.value}
                        </div>
                        <p className="text-2xs text-secondary mb-0 mt-1">
                            {tile.helper}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default PriorityFactorBreakdown;
