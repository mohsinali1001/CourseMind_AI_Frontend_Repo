import preloader from '@/assets/LoadingAnimation/coursemind-preloader.svg';
import emblem from '@/assets/images/emblem.png';

/**
 * Full-screen CourseMind AI preloader with scaled vector artwork,
 * subtle optical aura, brand caption, and smooth progress indicator.
 * For users who prefer reduced motion, CSS swaps to the static emblem.
 */
export default function FullPageLoader({
    label = 'Loading CourseMind AI',
    isExiting = false,
}) {
    return (
        <div
            className={`cm-preloader-overlay ${isExiting ? 'is-exiting' : ''}`}
            role="status"
            aria-live="polite"
        >
            <div className="cm-preloader-aura" aria-hidden="true" />

            <div className="cm-preloader-artwork">
                <img
                    src={preloader}
                    alt=""
                    className="cm-preloader-artwork__animated"
                />
                <img
                    src={emblem}
                    alt=""
                    className="cm-preloader-artwork__static"
                />
            </div>

            <div className="cm-preloader-caption">
                <div className="cm-preloader-title">CourseMind AI</div>
                <div className="cm-preloader-subtitle">
                    Preparing your academic workspace...
                </div>
                <div className="cm-preloader-progress" aria-hidden="true">
                    <div className="cm-preloader-progress__fill" />
                </div>
            </div>

            <span className="visually-hidden">{label}</span>
        </div>
    );
}
