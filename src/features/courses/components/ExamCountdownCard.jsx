import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { formatExamDate, getExamCountdown } from '@/utils/examDate';

/**
 * ExamCountdownCard - Exam date and "N days left" for the course header.
 * Prompts the student to add a date when none is set (study plans need one).
 */
export default function ExamCountdownCard({ examDate, daysToExam, onEdit }) {
    const countdown = getExamCountdown(examDate, daysToExam);

    if (!countdown) {
        return (
            <div className="exam-card">
                <div className="d-flex align-items-center gap-2 mb-2">
                    <span className="exam-card__icon" aria-hidden="true">
                        <i className="bi bi-calendar-event" />
                    </span>
                    <span className="label-sm">Exam date</span>
                </div>
                <p className="text-secondary text-sm mb-3">
                    No exam date set. Add one to get a countdown and a study plan.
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

            <p className="fw-bold text-dark mb-3">{formatExamDate(examDate)}</p>

            <Button
                variant="white"
                size="sm"
                onClick={onEdit}
                leftIcon={<i className="bi bi-pencil" aria-hidden="true" />}
                className="w-100"
            >
                Change date
            </Button>
        </div>
    );
}
