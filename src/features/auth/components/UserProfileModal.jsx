import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { useAuth } from '@/hooks/useAuth';
import { useUpdateProfile } from '../hooks/useUpdateProfile';
import { getInitials } from '@/utils/getInitials';
import { formatDate } from '@/utils/formatDate';
import { ROLES } from '@/constants/roles';

const profileSchema = z.object({
    full_name: z
        .string()
        .trim()
        .min(2, 'Full name must be at least 2 characters')
        .max(150, 'Full name must be at most 150 characters'),
});

/**
 * UserProfileModal - View and manage authenticated account details.
 * Connects directly to GET /auth/me and PATCH /auth/me.
 */
export default function UserProfileModal({ show, onHide }) {
    const { user } = useAuth();
    const updateProfileMutation = useUpdateProfile({
        onSuccess: () => onHide(),
    });

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isDirty },
    } = useForm({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            full_name: user?.full_name || '',
        },
    });

    useEffect(() => {
        if (show && user) {
            reset({ full_name: user.full_name || '' });
        }
    }, [show, user, reset]);

    const handleFormSubmit = async (values) => {
        if (!isDirty && values.full_name.trim() === user?.full_name) {
            onHide();
            return;
        }

        await updateProfileMutation.mutateAsync({
            full_name: values.full_name.trim(),
        });
    };

    const isPending = updateProfileMutation.isPending;

    return (
        <Modal
            show={show}
            onHide={isPending ? undefined : onHide}
            title="Profile & Account Settings"
            subtitle="Manage your personal details and academic account information."
            size="md"
            backdrop={isPending ? 'static' : true}
            keyboard={!isPending}
            closeButton={!isPending}
        >
            {/* Account Banner */}
            <div className="d-flex align-items-center gap-3 p-3 rounded-3 bg-light border mb-4">
                <div
                    className="avatar-circle flex-shrink-0 d-flex align-items-center justify-content-center fw-bold text-white fs-5 rounded-circle shadow-sm"
                    style={{
                        width: 52,
                        height: 52,
                        background: 'linear-gradient(135deg, #0077fe, #6366f1)',
                    }}
                >
                    {getInitials(user?.full_name)}
                </div>
                <div className="min-w-0 flex-grow-1">
                    <div className="d-flex align-items-center gap-2 mb-0.5">
                        <span className="fw-bold text-dark text-truncate">{user?.full_name || 'Student'}</span>
                        <Badge
                            variant={user?.role === ROLES.ADMIN ? 'violet' : 'primary'}
                            soft
                            className="text-xs"
                        >
                            {user?.role === ROLES.ADMIN ? 'Administrator' : 'Student'}
                        </Badge>
                    </div>
                    <span className="text-secondary text-xs d-block text-truncate">{user?.email || 'No email registered'}</span>
                </div>
            </div>

            <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
                <div className="d-flex flex-column gap-3 mb-4">
                    {/* Full Name Edit */}
                    <Input
                        label="Full Name"
                        id="profile-full-name"
                        required
                        placeholder="Your full name"
                        disabled={isPending}
                        error={errors.full_name?.message}
                        helperText="Your academic name displayed on course workspaces and certificates."
                        leftIcon={<i className="bi bi-person" aria-hidden="true" />}
                        {...register('full_name')}
                    />

                    {/* Email (Read-Only) */}
                    <div className="form-group">
                        <label className="form-label text-xs font-semibold text-uppercase tracking-wider mb-2">
                            Email Address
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
                            />
                            <i
                                className="bi bi-lock-fill position-absolute top-50 end-0 translate-middle-y pe-3 text-muted"
                                style={{ zIndex: 4 }}
                                aria-hidden="true"
                            />
                        </div>
                        <div className="form-text text-muted text-xs mt-1">
                            Email is permanently bound to your academic sign-in identity.
                        </div>
                    </div>

                    {/* Account Metadata Breakdown */}
                    <div className="p-3 rounded-3 bg-light border row g-2 text-xs">
                        <div className="col-6">
                            <span className="text-muted d-block fw-semibold mb-0.5">Account Role</span>
                            <span className="text-dark fw-bold text-capitalize">{user?.role || 'student'}</span>
                        </div>
                        <div className="col-6">
                            <span className="text-muted d-block fw-semibold mb-0.5">Joined On</span>
                            <span className="text-dark fw-bold">{user?.created_at ? formatDate(user.created_at) : 'N/A'}</span>
                        </div>
                        <div className="col-12 mt-2 pt-2 border-top">
                            <span className="text-muted d-block fw-semibold mb-0.5">Account UUID</span>
                            <span className="text-muted font-monospace text-xs text-truncate d-block" title={user?.id}>
                                {user?.id || 'N/A'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Footer Controls */}
                <div className="d-flex align-items-center justify-content-end gap-2 pt-3 border-top">
                    <Button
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
                        className="px-4 py-2 rounded-3 shadow-sm"
                    >
                        Save Changes
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
