import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { useAuth } from '@/hooks/useAuth';
import { useUpdateProfile } from '../hooks/useUpdateProfile';
import { updateProfileSchema } from '../schemas';
import DeleteAccountSection from './DeleteAccountSection';
import { getInitials } from '@/utils/getInitials';
import { formatDate } from '@/utils/formatDate';
import { ROLES } from '@/constants/roles';

const LANGUAGE_OPTIONS = [
    { value: 'English', label: 'English' },
    { value: 'Spanish', label: 'Spanish (Español)' },
    { value: 'French', label: 'French (Français)' },
    { value: 'German', label: 'German (Deutsch)' },
    { value: 'Arabic', label: 'Arabic (العربية)' },
    { value: 'Chinese', label: 'Chinese (中文)' },
    { value: 'Portuguese', label: 'Portuguese (Português)' },
    { value: 'Hindi', label: 'Hindi (हिन्दी)' },
    { value: 'Japanese', label: 'Japanese (日本語)' },
];

/**
 * UserProfileModal - View and manage authenticated student profile and account settings.
 * Supports: full_name, avatar_url, program, semester, preferred_language, and account deletion.
 */
export default function UserProfileModal({ show, onHide }) {
    const { user } = useAuth();
    const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);

    const updateProfileMutation = useUpdateProfile({
        onSuccess: () => onHide(),
    });

    const {
        register,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(updateProfileSchema),
        defaultValues: {
            full_name: user?.full_name || '',
            avatar_url: user?.avatar_url || '',
            program: user?.program || '',
            semester: user?.semester || '',
            preferred_language: user?.preferred_language || 'English',
        },
    });

    const watchedAvatarUrl = watch('avatar_url') || '';
    const hasAvatar = Boolean(watchedAvatarUrl && failedAvatarUrl !== watchedAvatarUrl);

    // Reset form values whenever modal opens or user data changes
    useEffect(() => {
        if (show && user) {
            reset({
                full_name: user.full_name || '',
                avatar_url: user.avatar_url || '',
                program: user.program || '',
                semester: user.semester || '',
                preferred_language: user.preferred_language || 'English',
            });
        }
    }, [show, user, reset]);

    // Handle removing avatar image URL
    const handleClearAvatar = () => {
        setValue('avatar_url', '', { shouldDirty: true, shouldValidate: true });
        setFailedAvatarUrl(null);
    };

    const handleFormSubmit = async (values) => {
        const cleanFullName = values.full_name?.trim();
        const cleanAvatar = values.avatar_url?.trim() || null;
        const cleanProgram = values.program?.trim() || null;
        const cleanSemester = values.semester?.trim() || null;
        const cleanLanguage = values.preferred_language?.trim() || user?.preferred_language || 'English';

        // Construct strict payload containing only fields that have changed
        const payload = {};

        if (cleanFullName && cleanFullName !== (user?.full_name || '')) {
            payload.full_name = cleanFullName;
        }

        if (cleanAvatar !== (user?.avatar_url || null)) {
            payload.avatar_url = cleanAvatar;
        }

        if (cleanProgram !== (user?.program || null)) {
            payload.program = cleanProgram;
        }

        if (cleanSemester !== (user?.semester || null)) {
            payload.semester = cleanSemester;
        }

        if (cleanLanguage !== (user?.preferred_language || 'English')) {
            payload.preferred_language = cleanLanguage;
        }

        // If no fields changed, simply close the modal
        if (Object.keys(payload).length === 0) {
            onHide();
            return;
        }

        try {
            await updateProfileMutation.mutateAsync(payload);
        } catch {
            // Error notification is handled by mutation onError callback
        }
    };

    const isPending = updateProfileMutation.isPending;

    return (
        <Modal
            show={show}
            onHide={isPending ? undefined : onHide}
            title="Account Settings"
            subtitle="Manage your academic profile and application preferences."
            size="lg"
            backdrop={isPending ? 'static' : true}
            keyboard={!isPending}
            closeButton={!isPending}
        >
            {/* Header: Profile Overview */}
            <div className="d-flex align-items-center gap-3 p-3.5 rounded-3 bg-light border mb-4">
                <div className="position-relative flex-shrink-0">
                    {hasAvatar ? (
                        <img
                            src={watchedAvatarUrl}
                            alt={user?.full_name || 'User avatar'}
                            className="rounded-circle border shadow-sm object-fit-cover"
                            style={{ width: 56, height: 56 }}
                            onError={() => setFailedAvatarUrl(watchedAvatarUrl)}
                        />
                    ) : (
                        <div
                            className="avatar-circle flex-shrink-0 d-flex align-items-center justify-content-center fw-bold text-white fs-5 rounded-circle shadow-sm"
                            style={{
                                width: 56,
                                height: 56,
                                background: 'linear-gradient(135deg, #0077fe, #6366f1)',
                            }}
                        >
                            {getInitials(user?.full_name)}
                        </div>
                    )}
                </div>

                <div className="min-w-0 flex-grow-1">
                    <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                        <span className="fw-bold text-dark text-truncate fs-6">
                            {user?.full_name || 'Student'}
                        </span>
                        <Badge
                            variant={user?.role === ROLES.ADMIN ? 'violet' : 'primary'}
                            soft
                            className="text-xs"
                        >
                            {user?.role === ROLES.ADMIN ? 'Administrator' : 'Student'}
                        </Badge>
                    </div>
                    <span className="text-secondary text-xs d-block text-truncate">
                        {user?.email || 'No email registered'}
                    </span>
                    {(user?.program || user?.semester) && (
                        <div className="text-muted text-2xs mt-0.5 text-truncate">
                            {[user?.program, user?.semester].filter(Boolean).join(' • ')}
                        </div>
                    )}
                </div>
            </div>

            <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
                <div className="d-flex flex-column gap-3.5 mb-4">
                    {/* SECTION 1: Personal & Profile Details */}
                    <div>
                        <span className="text-secondary text-2xs text-uppercase fw-bold tracking-wider d-block mb-2">
                            Profile Details
                        </span>
                        <div className="row g-3">
                            {/* Full Name */}
                            <div className="col-12 col-md-6">
                                <Input
                                    label="Full Name"
                                    id="profile-full-name"
                                    required
                                    placeholder="Your full name"
                                    disabled={isPending}
                                    error={errors.full_name?.message}
                                    helperText="Your academic name displayed across workspaces."
                                    leftIcon={<i className="bi bi-person" aria-hidden="true" />}
                                    {...register('full_name')}
                                />
                            </div>

                            {/* Email Address (Read-only) */}
                            <div className="col-12 col-md-6">
                                <div className="form-group">
                                    <label className="form-label text-xs font-semibold text-uppercase tracking-wider mb-2">
                                        University Email
                                    </label>
                                    <div className="position-relative">
                                        <i
                                            className="bi bi-envelope position-absolute top-50 start-0 translate-middle-y ps-3 text-muted"
                                            style={{ zIndex: 4 }}
                                            aria-hidden="true"
                                        />
                                        <input
                                            type="email"
                                            className="form-control ps-5 bg-light text-muted"
                                            value={user?.email || ''}
                                            disabled
                                            readOnly
                                            style={{ height: 42 }}
                                        />
                                        <i
                                            className="bi bi-lock-fill position-absolute top-50 end-0 translate-middle-y pe-3 text-muted"
                                            style={{ zIndex: 4 }}
                                            aria-hidden="true"
                                        />
                                    </div>
                                    <div className="form-text text-muted text-2xs mt-1">
                                        Permanently bound to your academic sign-in identity.
                                    </div>
                                </div>
                            </div>

                            {/* Avatar URL */}
                            <div className="col-12">
                                <div className="form-group">
                                    <div className="d-flex align-items-center justify-content-between mb-2">
                                        <label
                                            htmlFor="profile-avatar-url"
                                            className="form-label text-xs font-semibold text-uppercase tracking-wider mb-0"
                                        >
                                            Avatar Image URL
                                        </label>
                                        {watchedAvatarUrl && (
                                            <button
                                                type="button"
                                                className="btn btn-link btn-sm text-danger text-2xs p-0 text-decoration-none fw-semibold"
                                                onClick={handleClearAvatar}
                                                disabled={isPending}
                                            >
                                                Remove Avatar
                                            </button>
                                        )}
                                    </div>
                                    <div className="position-relative">
                                        <i
                                            className="bi bi-image position-absolute top-50 start-0 translate-middle-y ps-3 text-muted"
                                            style={{ zIndex: 4 }}
                                            aria-hidden="true"
                                        />
                                        <input
                                            id="profile-avatar-url"
                                            type="url"
                                            className={`form-control ps-5 font-monospace text-xs ${
                                                errors.avatar_url ? 'is-invalid' : ''
                                            }`}
                                            placeholder="https://example.com/your-avatar.jpg"
                                            disabled={isPending}
                                            style={{ height: 42 }}
                                            {...register('avatar_url')}
                                        />
                                    </div>
                                    {errors.avatar_url ? (
                                        <div className="invalid-feedback d-block text-2xs mt-1">
                                            {errors.avatar_url.message}
                                        </div>
                                    ) : (
                                        <div className="form-text text-muted text-2xs mt-1">
                                            Direct URL to a public profile photo (PNG, JPG, or WEBP).
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* SECTION 2: Academic Program & Semester */}
                    <div className="pt-2 border-top border-light-subtle">
                        <span className="text-secondary text-2xs text-uppercase fw-bold tracking-wider d-block mb-2">
                            Academic Information
                        </span>
                        <div className="row g-3">
                            <div className="col-12 col-md-6">
                                <Input
                                    label="Program / Major"
                                    id="profile-program"
                                    placeholder="e.g. Computer Science, B.S."
                                    disabled={isPending}
                                    error={errors.program?.message}
                                    helperText="Your degree program or department."
                                    leftIcon={<i className="bi bi-mortarboard" aria-hidden="true" />}
                                    {...register('program')}
                                />
                            </div>

                            <div className="col-12 col-md-6">
                                <Input
                                    label="Semester / Term"
                                    id="profile-semester"
                                    placeholder="e.g. Fall 2025 or Term 4"
                                    disabled={isPending}
                                    error={errors.semester?.message}
                                    helperText="Current academic term or cohort level."
                                    leftIcon={<i className="bi bi-calendar3" aria-hidden="true" />}
                                    {...register('semester')}
                                />
                            </div>
                        </div>
                    </div>

                    {/* SECTION 3: Preferences (Language) */}
                    <div className="pt-2 border-top border-light-subtle">
                        <span className="text-secondary text-2xs text-uppercase fw-bold tracking-wider d-block mb-2">
                            Preferences
                        </span>
                        <div className="row g-3">
                            <div className="col-12 col-md-6">
                                <div className="form-group">
                                    <label
                                        htmlFor="profile-language"
                                        className="form-label text-xs font-semibold text-uppercase tracking-wider mb-2"
                                    >
                                        Preferred Language
                                    </label>
                                    <div className="position-relative">
                                        <i
                                            className="bi bi-translate position-absolute top-50 start-0 translate-middle-y ps-3 text-muted"
                                            style={{ zIndex: 4 }}
                                            aria-hidden="true"
                                        />
                                        <select
                                            id="profile-language"
                                            className={`form-select ps-5 text-xs ${
                                                errors.preferred_language ? 'is-invalid' : ''
                                            }`}
                                            disabled={isPending}
                                            style={{ height: 42 }}
                                            {...register('preferred_language')}
                                        >
                                            {LANGUAGE_OPTIONS.map((lang) => (
                                                <option key={lang.value} value={lang.value}>
                                                    {lang.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    {errors.preferred_language ? (
                                        <div className="invalid-feedback d-block text-2xs mt-1">
                                            {errors.preferred_language.message}
                                        </div>
                                    ) : (
                                        <div className="form-text text-muted text-2xs mt-1">
                                            Language used for study guidance and system notifications.
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Account Metadata Breakdown */}
                            <div className="col-12 col-md-6">
                                <div className="p-3 rounded-3 bg-light border h-100 d-flex flex-column justify-content-center text-xs">
                                    <div className="d-flex align-items-center justify-content-between mb-1">
                                        <span className="text-muted fw-semibold">Member Since:</span>
                                        <span className="text-dark fw-bold">
                                            {user?.created_at ? formatDate(user.created_at) : 'N/A'}
                                        </span>
                                    </div>
                                    <div className="d-flex align-items-center justify-content-between">
                                        <span className="text-muted fw-semibold">User Role:</span>
                                        <span className="text-dark fw-bold text-capitalize">
                                            {user?.role || 'student'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* SECTION 4: Danger Zone (Account Deletion) */}
                    <DeleteAccountSection onDeleted={onHide} />
                </div>

                {/* Footer Controls */}
                <div className="d-flex align-items-center justify-content-end gap-2 pt-3 border-top">
                    <Button
                        type="button"
                        variant="white"
                        size="sm"
                        onClick={onHide}
                        disabled={isPending}
                        className="px-3 py-2"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="gradient"
                        size="sm"
                        isLoading={isPending}
                        loadingText="Saving..."
                        className="px-4 py-2 rounded-3 shadow-sm fw-semibold"
                    >
                        Save Changes
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
