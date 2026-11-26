import { useState } from 'react';
import { PLAN_ITEM_STATUS } from '../constants';

function getLocalTodayYYYYMMDD() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function normalizeDateYYYYMMDD(value) {
    if (!value || typeof value !== 'string') return '';
    return value.slice(0, 10);
}

/**
 * PlanItemActions - Inline status actions (Done, Skip, Reschedule with date picker, Undo)
 * for a single study plan item.
 */
export function PlanItemActions({
    item,
    topicTitle,
    examDate,
    isPending = false,
    onUpdateItem,
}) {
    const todayStr = getLocalTodayYYYYMMDD();
    const normalizedExam = normalizeDateYYYYMMDD(examDate);
    const maxDate = normalizedExam && normalizedExam >= todayStr ? normalizedExam : undefined;

    const currentStatus =
        item.status || (item.is_done ? PLAN_ITEM_STATUS.DONE : PLAN_ITEM_STATUS.PENDING);
    const isCompletedOrSkipped =
        currentStatus === PLAN_ITEM_STATUS.DONE ||
        currentStatus === PLAN_ITEM_STATUS.SKIPPED;

    const [isRescheduling, setIsRescheduling] = useState(false);
    const [selectedDate, setSelectedDate] = useState(() => {
        const planned = normalizeDateYYYYMMDD(item.planned_date);
        if (planned && planned >= todayStr) return planned;
        return todayStr;
    });

    const handleOpenReschedule = () => {
        const planned = normalizeDateYYYYMMDD(item.planned_date);
        setSelectedDate(planned && planned >= todayStr ? planned : todayStr);
        setIsRescheduling(true);
    };

    const handleSaveDate = () => {
        if (!selectedDate || isPending) return;
        onUpdateItem?.(item.id, {
            status: PLAN_ITEM_STATUS.RESCHEDULED,
            planned_date: selectedDate,
        });
        setIsRescheduling(false);
    };

    if (isCompletedOrSkipped) {
        return (
            <div className="d-flex align-items-center gap-1.5 flex-wrap">
                <button
                    type="button"
                    className="btn btn-sm study-item-action-btn study-item-action-btn--undo d-inline-flex align-items-center gap-1.5"
                    disabled={isPending}
                    onClick={() =>
                        onUpdateItem?.(item.id, { status: PLAN_ITEM_STATUS.PENDING })
                    }
                    aria-label={`Undo status for ${topicTitle}`}
                >
                    <i className="bi bi-arrow-counterclockwise" aria-hidden="true" />
                    <span>Undo</span>
                </button>
            </div>
        );
    }

    if (isRescheduling) {
        return (
            <div className="study-reschedule-picker d-flex flex-wrap align-items-center gap-1.5">
                <input
                    type="date"
                    className="form-control form-control-sm study-reschedule-picker__input"
                    value={selectedDate}
                    min={todayStr}
                    max={maxDate}
                    disabled={isPending}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    aria-label={`Reschedule ${topicTitle} date`}
                />
                <button
                    type="button"
                    className="btn btn-sm btn-primary study-item-action-btn d-inline-flex align-items-center gap-1.5"
                    disabled={isPending || !selectedDate}
                    onClick={handleSaveDate}
                >
                    <i className="bi bi-check2" aria-hidden="true" />
                    <span>Save Date</span>
                </button>
                <button
                    type="button"
                    className="btn btn-sm study-item-action-btn study-item-action-btn--neutral d-inline-flex align-items-center gap-1.5"
                    disabled={isPending}
                    onClick={() => setIsRescheduling(false)}
                >
                    <span>Cancel</span>
                </button>
            </div>
        );
    }

    return (
        <div className="d-flex align-items-center gap-1.5 flex-wrap">
            <button
                type="button"
                className="btn btn-sm study-item-action-btn study-item-action-btn--done d-inline-flex align-items-center gap-1.5"
                disabled={isPending}
                onClick={() =>
                    onUpdateItem?.(item.id, { status: PLAN_ITEM_STATUS.DONE })
                }
                aria-label={`Mark ${topicTitle} done`}
            >
                <i className="bi bi-check2" aria-hidden="true" />
                <span>Done</span>
            </button>
            <button
                type="button"
                className="btn btn-sm study-item-action-btn study-item-action-btn--neutral d-inline-flex align-items-center gap-1.5"
                disabled={isPending}
                onClick={() =>
                    onUpdateItem?.(item.id, { status: PLAN_ITEM_STATUS.SKIPPED })
                }
                aria-label={`Skip ${topicTitle}`}
            >
                <i className="bi bi-skip-forward" aria-hidden="true" />
                <span>Skip</span>
            </button>
            <button
                type="button"
                className="btn btn-sm study-item-action-btn study-item-action-btn--reschedule d-inline-flex align-items-center gap-1.5"
                disabled={isPending}
                onClick={handleOpenReschedule}
                aria-label={`Reschedule ${topicTitle}`}
            >
                <i className="bi bi-calendar-event" aria-hidden="true" />
                <span>Reschedule</span>
            </button>
        </div>
    );
}

export default PlanItemActions;
