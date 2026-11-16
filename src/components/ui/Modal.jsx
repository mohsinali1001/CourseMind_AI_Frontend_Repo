import { Modal as BsModal } from 'react-bootstrap';

/**
 * Accessible, customizable modal wrapper for CourseMind AI.
 * Styled with soft borders, rounded corners, and consistent typography.
 */
export default function Modal({
    show,
    onHide,
    title,
    subtitle,
    children,
    footer,
    size,
    centered = true,
    closeButton = true,
    backdrop = true,
    keyboard = true,
    className = '',
    contentClassName = '',
    dialogClassName = '',
    ...props
}) {
    return (
        <BsModal
            show={show}
            onHide={onHide}
            size={size}
            centered={centered}
            backdrop={backdrop}
            keyboard={keyboard}
            className={`cm-modal ${className}`.trim()}
            dialogClassName={`rounded-4 ${dialogClassName}`.trim()}
            contentClassName={`border-0 shadow-lg rounded-4 overflow-hidden ${contentClassName}`.trim()}
            {...props}
        >
            {title && (
                <BsModal.Header
                    closeButton={closeButton}
                    className="border-0 px-4 pt-4 pb-2 d-flex align-items-start"
                >
                    <div>
                        <BsModal.Title as="h2" className="h5 fw-bold text-dark mb-1">
                            {title}
                        </BsModal.Title>
                        {subtitle && <p className="text-secondary text-sm mb-0">{subtitle}</p>}
                    </div>
                </BsModal.Header>
            )}

            <BsModal.Body className="px-4 py-3">{children}</BsModal.Body>

            {footer && (
                <BsModal.Footer className="border-0 px-4 pb-4 pt-2 d-flex align-items-center justify-content-end gap-2 bg-transparent">
                    {footer}
                </BsModal.Footer>
            )}
        </BsModal>
    );
}

Modal.Header = BsModal.Header;
Modal.Title = BsModal.Title;
Modal.Body = BsModal.Body;
Modal.Footer = BsModal.Footer;
