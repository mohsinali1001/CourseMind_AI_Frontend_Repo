import preloader from '@/assets/LoadingAnimation/coursemind-preloader.svg';
import emblem from '@/assets/images/emblem.png';

/**
 * Shows the animated preloader. For users who prefer reduced motion, CSS
 * swaps it for the static emblem (see .fullpage-loader in _components.scss).
 */
export default function FullPageLoader({ label = 'Loading CourseMind AI' }) {
    return (
        <div className="fullpage-loader" role="status" aria-live="polite">
            <img src={preloader} alt="" className="fullpage-loader__animated" />
            <img src={emblem} alt="" className="fullpage-loader__static" />
            <span className="visually-hidden">{label}</span>
        </div>
    );
}