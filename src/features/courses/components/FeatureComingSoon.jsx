import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';

/**
 * FeatureComingSoon - Accessible modal that communicates upcoming academic roadmap
 * milestones without deceptive simulations or fabricated data.
 */
export default function FeatureComingSoon({
    show,
    onHide,
    feature = null,
}) {
    if (!feature) return null;

    const {
        title = 'Feature In Development',
        phase = 'Upcoming Phase',
        icon = 'bi-stars',
        iconVariant = 'primary',
        description = 'This capability is part of the planned CourseMind AI academic pipeline and will be connected in an upcoming phase.',
        highlights = [],
    } = feature;

    return (
        <Modal
            show={show}
            onHide={onHide}
            size="md"
            centered
        >
            <div className="text-center pt-2 pb-1">
                <div
                    className={`badge-soft-${iconVariant} rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3`}
                    style={{ width: 64, height: 64 }}
                >
                    <i className={`bi ${icon} fs-2 text-${iconVariant}`} aria-hidden="true" />
                </div>

                <div className="mb-2">
                    <Badge variant="violet" soft pill className="text-xs px-3 py-1 fw-bold">
                        <i className="bi bi-clock-history me-1" aria-hidden="true" />
                        {phase}
                    </Badge>
                </div>

                <h3 className="h5 fw-bold text-dark mb-2">{title}</h3>
                <p className="text-secondary text-sm mb-4 px-2" style={{ lineHeight: 1.6 }}>
                    {description}
                </p>

                {highlights.length > 0 && (
                    <div className="bg-light rounded-3 p-3 text-start mb-4 border">
                        <div className="text-xs fw-bold text-uppercase text-muted mb-2 tracking-wider">
                            What to expect:
                        </div>
                        <ul className="list-unstyled mb-0 d-flex flex-column gap-2 text-sm text-dark">
                            {highlights.map((item, idx) => (
                                <li key={idx} className="d-flex align-items-start gap-2">
                                    <i className="bi bi-check-circle-fill text-primary mt-0.5 fs-6" aria-hidden="true" />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="d-flex justify-content-center">
                    <Button
                        variant="primary"
                        size="sm"
                        onClick={onHide}
                        className="px-4 py-2 rounded-3 shadow-sm"
                    >
                        Got It
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
