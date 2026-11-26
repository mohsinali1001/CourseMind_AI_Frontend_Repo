import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Modal from '@/components/ui/Modal';
import { useAuth } from '@/hooks/useAuth';
import { useUpdateProfile } from '../hooks/useUpdateProfile';
import { updateProfileSchema } from '../schemas';
import DeleteAccountSection from './DeleteAccountSection';
import { getInitials } from '@/utils/getInitials';
import { ROLES } from '@/constants/roles';

/**
 * UserProfileModal - View and manage authenticated user profile and account settings.
 * Supports: full_name, avatar_url, program, semester, and account deletion.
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
        },
    });

    const watchedFullName = watch('full_name') || '';
    const watchedAvatarUrl = watch('avatar_url') || '';
    const watchedProgram = watch('program') || '';
    const watchedSemester = watch('semester') || '';

    const hasAvatar = Boolean(watchedAvatarUrl && failedAvatarUrl !== watchedAvatarUrl);

    const hasChanges =
        (watchedFullName.trim() !== '' && watchedFullName.trim() !== (user?.full_name || '')) ||
        (watchedAvatarUrl.trim() || null) !== (user?.avatar_url || null) ||
        (watchedProgram.trim() || null) !== (user?.program || null) ||
        (watchedSemester.trim() || null) !== (user?.semester || null);

    // Reset form values whenever modal opens or user data changes
    useEffect(() => {
        if (show && user) {
            reset({
                full_name: user.full_name || '',
                avatar_url: user.avatar_url || '',
                program: user.program || '',
                semester: user.semester || '',
            });
        }
    }, [show, user, reset]);

    const handleClearAvatar = () => {
        setValue('avatar_url', '', { shouldDirty: true, shouldValidate: true });
        setFailedAvatarUrl(null);
    };

    const handleFormSubmit = async (values) => {
        const cleanFullName = values.full_name?.trim();
        const cleanAvatar = values.avatar_url?.trim() || null;
        const cleanProgram = values.program?.trim() || null;
        const cleanSemester = values.semester?.trim() || null;

        // Construct strict payload containing only changed fields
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
    const isAdmin = user?.role === ROLES.ADMIN;

    return (
        <Modal
            show={show}
            onHide={isPending ? undefined : onHide}
            title="Account Settings"
            subtitle="Manage your academic identity, avatar, and account preferences."
            size="lg"
            backdrop={isPending ? 'static' : true}
            keyboard={!isPending}
            closeButton={!isPending}
        >
            {/* Top Identity Summary Card */}
            <div className="profile-identity-card">
                <div className="profile-identity-card__left">
                    <div className="profile-identity-card__avatar">
                        {hasAvatar ? (
                            <img
                                src={watchedAvatarUrl}
                                alt={user?.full_name || 'User avatar'}
                                onError={() => setFailedAvatarUrl(watchedAvatarUrl)}
                            />
                        ) : (
                            <div className="profile-identity-card__initials">
                                {getInitials(user?.full_name)}
                            </div>
                        )}
                    </div>

                    <div className="min-w-0 flex-grow-1">
                        <div className="d-flex flex-wrap align-items-center gap-2">
                            <span className="profile-identity-card__name text-truncate">
                                {user?.full_name || 'Student'}
                            </span>
                            <span
                                className={`profile-identity-card__role ${
                                    isAdmin ? 'is-admin' : 'is-student'
                                }`}
                            >
                                {isAdmin ? 'Administrator' : 'Student'}
                            </span>
                        </div>
                        <div className="profile-identity-card__email text-truncate">
                            {user?.email || 'No email registered'}
                        </div>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
                <div className="profile-modal-sections">
                    {/* SECTION 1: PROFILE DETAILS */}
                    <section>
                        <div className="profile-section-label">Profile Details</div>
                        <div className="profile-form-grid">
                            {/* Full Name */}
                            <div>
                                <label htmlFor="profile-full-name" className="profile-field-label">
                                    Full Name <span className="text-danger">*</span>
                                </label>
                                <div className="profile-input-wrap">
                                    <i className="bi bi-person profile-input-wrap__icon-left" aria-hidden="true" />
                                    <input
                                        id="profile-full-name"
                                        type="text"
                                        className={`form-control profile-input ${
                                            errors.full_name ? 'is-invalid' : ''
                                        }`}
                                        placeholder="Your full name"
                                        disabled={isPending}
                                        {...register('full_name')}
                                    />
                                </div>
                                {errors.full_name ? (
                                    <div className="invalid-feedback d-block text-2xs mt-1">
                                        {errors.full_name.message}
                                    </div>
                                ) : (
                                    <div className="form-text text-muted text-2xs mt-1">
                                        Your academic name displayed across workspaces.
                                    </div>
                                )}
                            </div>

                            {/* University Email (Read-only) */}
                            <div>
                                <label htmlFor="profile-email-readonly" className="profile-field-label">
                                    University Email
                                </label>
                                <div className="profile-input-wrap">
                                    <i className="bi bi-envelope profile-input-wrap__icon-left" aria-hidden="true" />
                                    <input
                                        id="profile-email-readonly"
                                        type="email"
                                        className="form-control profile-input profile-input--readonly"
                                        value={user?.email || ''}
                                        disabled
                                        readOnly
                                    />
                                    <i className="bi bi-lock-fill profile-input-wrap__icon-right" aria-hidden="true" />
                                </div>
                                <div className="form-text text-muted text-2xs mt-1">
                                    Permanently bound to your academic sign-in identity.
                                </div>
                            </div>
                        </div>

                        {/* Avatar Image URL */}
                        <div className="mt-3">
                            <div className="d-flex align-items-center justify-content-between mb-1.5">
                                <label htmlFor="profile-avatar-url" className="profile-field-label mb-0">
                                    Avatar Image URL
                                </label>
                                {watchedAvatarUrl && (
                                    <button
                                        type="button"
                                        className="btn btn-link btn-sm text-danger text-2xs p-0 text-decoration-none fw-semibold"
                                        onClick={handleClearAvatar}
                                        disabled={isPending}
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>
                            <div className="profile-input-wrap">
                                <i className="bi bi-image profile-input-wrap__icon-left" aria-hidden="true" />
                                <input
                                    id="profile-avatar-url"
                                    type="url"
                                    className={`form-control profile-input font-monospace text-xs ${
                                        errors.avatar_url ? 'is-invalid' : ''
                                    }`}
                                    placeholder="https://example.com/your-avatar.jpg"
                                    disabled={isPending}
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
                    </section>

                    {/* SECTION 2: ACADEMIC INFORMATION */}
                    <section>
                        <div className="profile-section-label">Academic Information</div>
                        <div className="profile-form-grid">
                            <div>
                                <label htmlFor="profile-program" className="profile-field-label">
                                    Program / Major
                                </label>
                                <div className="profile-input-wrap">
                                    <i className="bi bi-mortarboard profile-input-wrap__icon-left" aria-hidden="true" />
                                    <input
                                        id="profile-program"
                                        type="text"
                                        className={`form-control profile-input ${
                                            errors.program ? 'is-invalid' : ''
                                        }`}
                                        placeholder="e.g. Computer Science, B.S."
                                        disabled={isPending}
                                        {...register('program')}
                                    />
                                </div>
                                {errors.program ? (
                                    <div className="invalid-feedback d-block text-2xs mt-1">
                                        {errors.program.message}
                                    </div>
                                ) : (
                                    <div className="form-text text-muted text-2xs mt-1">
                                        Your degree program or department.
                                    </div>
                                )}
                            </div>

                            <div>
                                <label htmlFor="profile-semester" className="profile-field-label">
                                    Semester / Term
                                </label>
                                <div className="profile-input-wrap">
                                    <i className="bi bi-calendar3 profile-input-wrap__icon-left" aria-hidden="true" />
                                    <input
                                        id="profile-semester"
                                        type="text"
                                        className={`form-control profile-input ${
                                            errors.semester ? 'is-invalid' : ''
                                        }`}
                                        placeholder="e.g. Fall 2026 or Semester 3"
                                        disabled={isPending}
                                        {...register('semester')}
                                    />
                                </div>
                                {errors.semester ? (
                                    <div className="invalid-feedback d-block text-2xs mt-1">
                                        {errors.semester.message}
                                    </div>
                                ) : (
                                    <div className="form-text text-muted text-2xs mt-1">
                                        Current academic term or cohort level.
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* SECTION 3: DANGER ZONE (Account Deletion) */}
                    <DeleteAccountSection onDeleted={onHide} />
                </div>

                {/* Footer Controls */}
                <div className="profile-modal-footer">
                    <button
                        type="button"
                        onClick={onHide}
                        disabled={isPending}
                        className="profile-modal-btn profile-modal-btn--secondary"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isPending || !hasChanges}
                        className="profile-modal-btn profile-modal-btn--primary"
                    >
                        {isPending && (
                            <span
                                className="spinner-border spinner-border-sm"
                                style={{ width: 14, height: 14, borderWidth: 2 }}
                                aria-hidden="true"
                            />
                        )}
                        <span>{isPending ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                </div>
            </form>
        </Modal>
    );
}
