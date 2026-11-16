import { Link } from 'react-router-dom';
import logoFull from '@/assets/images/logo-full.png';
import emblem from '@/assets/images/emblem.png';
import { ROUTES } from '@/constants/routes';

export default function BrandLogo({
    variant = 'full', // 'full' | 'emblem'
    height = 36,
    to = ROUTES.HOME,
    className = '',
}) {
    const image = variant === 'emblem' ? emblem : logoFull;

    const content = (
        <img
            src={image}
            alt="CourseMind AI"
            height={height}
            className={`brand-logo object-fit-contain ${className}`.trim()}
        />
    );

    if (to) {
        return (
            <Link to={to} className="d-inline-flex align-items-center text-decoration-none">
                {content}
            </Link>
        );
    }

    return content;
}
