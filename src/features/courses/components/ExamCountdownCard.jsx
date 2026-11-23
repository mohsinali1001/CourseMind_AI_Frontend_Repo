import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { formatExamDate, getExamCountdown } from '@/utils/examDate';

/**
 * ExamCountdownCard - Exam date, days remaining, and study pacing commitment.
 * Prompts the student to set an exam date when missing to unlock adaptive study plans.
 */
export default function ExamCountdownCard({ examDate, daysToExam, hoursPerDay = 2, onEdit }) {
    const countdown = getExamCountdown(examDate, daysToExam);
    const formattedHours = hoursPerDay != null ? Number(hoursPerDay) : 2;

    if (!countdown) {
        return (
            <div className="exam-card">
                <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                    <div className="d-flex align-items-center gap-2">
                        <span className="exam-card__icon" aria-hidden="true">
                            <i className="bi bi-calendar-event" />
                        </span>
                        <span className="label-sm">Exam date</span>
                    </div>
                    <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2 py-0.5">
                        <i className="bi bi-clock-history me-1 text-primary" aria-hidden="true" />
                        {formattedHours} hrs/day
                    </span>
                </div>
                <p className="text-secondary text-sm mb-3" style={{ lineHeight: 1.5 }}>
                    No exam date set. Add an exam date to enable your personalized study plan.
                </p>
                <Button
                    variant="white"
                    size="sm"
                    onClick={onEdit}
                    leftIcon={<i className="bi bi-plus-lg" aria-hidden="true" />}
                    className="w-100"
                >
                    Set exam date
                </Button>
            </div>
        );
    }

    return (
        <div className="exam-card">
            <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                <div className="d-flex align-items-center gap-2">
                    <span className="exam-card__icon" aria-hidden="true">
                        <i className="bi bi-calendar-event" />
                    </span>
                    <span className="label-sm">Exam date</span>
                </div>
                <Badge variant={countdown.variant} soft className="text-xs fw-bold">
                    {countdown.label}
                </Badge>
            </div>

            <div className="d-flex align-items-baseline justify-content-between gap-2 mb-2">
                <p className="fw-bold text-dark mb-0 fs-6">{formatExamDate(examDate)}</p>
                <span className="text-2xs text-secondary fw-semibold">
                    <i className="bi bi-clock-history me-1 text-primary" aria-hidden="true" />
                    {formattedHours} hrs/day target
                </span>
            </div>

            <Button
                variant="white"
                size="sm"
                onClick={onEdit}
                leftIcon={<i className="bi bi-pencil" aria-hidden="true" />}
                className="w-100"
            >
                Change date & pacing
            </Button>
        </div>
    );
}
