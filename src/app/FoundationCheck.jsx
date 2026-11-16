import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/features/auth/services/auth.service';
import { apiClient } from '@/services/apiClient';
import { tokenStorage } from '@/services/tokenStorage';
import { getErrorMessage } from '@/utils/getErrorMessage';
import emblem from '@/assets/images/emblem.png';

const BROKEN_ACCESS_TOKEN = 'broken.access.token';

export default function FoundationCheck() {
    const { status, user, signIn, signOut } = useAuth();
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const [output, setOutput] = useState('Nothing run yet.');
    const [busy, setBusy] = useState(false);

    async function run(label, action) {
        setBusy(true);
        try {
            const result = await action();
            setOutput(`${label}: OK\n${JSON.stringify(result, null, 2)}`);
        } catch (error) {
            setOutput(`${label}: FAILED\n${error.response?.status ?? ''} ${getErrorMessage(error)}`);
        } finally {
            setBusy(false);
        }
    }

    const login = (event) => {
        event.preventDefault();
        run('Login', async () => {
            const result = await authService.login(credentials);
            signIn(result);
            return result.user;
        });
    };

    const callMe = () => run('GET /auth/me', () => authService.getMe());

    const listCourses = () =>
        run('GET /courses', () => apiClient.get('/courses').then((response) => response.data));

    // Corrupt only the access token, then call the API: the client should refresh and succeed.
    const testAutoRefresh = () =>
        run('Auto-refresh', async () => {
            const session = tokenStorage.getSession();
            if (!session) throw new Error('Log in first.');
            tokenStorage.setSession({ ...session, access_token: BROKEN_ACCESS_TOKEN });

            const me = await authService.getMe();
            const after = tokenStorage.getSession();
            return { refreshed: after.access_token !== BROKEN_ACCESS_TOKEN, email: me.email };
        });

    // Corrupt both tokens: the session is dead, so the app should sign the user out.
    const testDeadSession = () =>
        run('Dead session', async () => {
            const session = tokenStorage.getSession();
            if (!session) throw new Error('Log in first.');
            tokenStorage.setSession({
                ...session,
                access_token: BROKEN_ACCESS_TOKEN,
                refresh_token: 'broken-refresh-token',
            });
            return authService.getMe();
        });

    return (
        <main className="container py-5" style={{ maxWidth: 900 }}>
            <div className="d-flex align-items-center gap-3 mb-4">
                <img src={emblem} alt="" height="48" />
                <div>
                    <h1 className="h3 mb-0">Foundation check</h1>
                    <p className="text-secondary mb-0">Temporary page. It is deleted in Part D.</p>
                </div>
            </div>

            <div className="row g-4">
                <div className="col-md-6">
                    <div className="card h-100">
                        <div className="card-body">
                            <h2 className="h5 mb-3">Theme</h2>
                            <div className="d-flex flex-wrap gap-2 mb-3">
                                <button type="button" className="btn btn-gradient">Gradient</button>
                                <button type="button" className="btn btn-primary">Primary</button>
                                <button type="button" className="btn btn-white">White</button>
                                <button type="button" className="btn btn-ghost">Ghost</button>
                            </div>
                            <div className="d-flex flex-wrap gap-2 mb-3">
                                <span className="badge badge-soft-primary">Primary</span>
                                <span className="badge badge-soft-success">Success</span>
                                <span className="badge badge-soft-warning">Warning</span>
                                <span className="badge badge-soft-danger">Danger</span>
                                <span className="badge badge-soft-violet">Violet</span>
                                <span className="badge badge-soft-neutral">Neutral</span>
                            </div>
                            <input className="form-control mb-3" placeholder="Click me: blue focus halo" aria-label="Focus test" />
                            <p className="h4 mb-0 text-gradient">Plus Jakarta Sans</p>
                        </div>
                    </div>
                </div>

                <div className="col-md-6">
                    <div className="card h-100">
                        <div className="card-body">
                            <h2 className="h5 mb-3">Auth</h2>
                            <p className="mb-3">
                                Status: <code>{status}</code>
                                {user && (
                                    <>
                                        {' '}
                                        | <code>{user.email}</code> | <code>{user.role}</code>
                                    </>
                                )}
                            </p>

                            {status !== 'authenticated' ? (
                                <form onSubmit={login} className="d-grid gap-2">
                                    <input
                                        type="email"
                                        className="form-control"
                                        placeholder="Email"
                                        autoComplete="username"
                                        value={credentials.email}
                                        onChange={(event) => setCredentials({ ...credentials, email: event.target.value })}
                                    />
                                    <input
                                        type="password"
                                        className="form-control"
                                        placeholder="Password"
                                        autoComplete="current-password"
                                        value={credentials.password}
                                        onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
                                    />
                                    <button type="submit" className="btn btn-gradient" disabled={busy}>
                                        Log in
                                    </button>
                                </form>
                            ) : (
                                <div className="d-flex flex-wrap gap-2">
                                    <button type="button" className="btn btn-white btn-sm" disabled={busy} onClick={callMe}>
                                        GET /auth/me
                                    </button>
                                    <button type="button" className="btn btn-white btn-sm" disabled={busy} onClick={listCourses}>
                                        GET /courses
                                    </button>
                                    <button type="button" className="btn btn-white btn-sm" disabled={busy} onClick={testAutoRefresh}>
                                        Test auto-refresh
                                    </button>
                                    <button type="button" className="btn btn-white btn-sm" disabled={busy} onClick={testDeadSession}>
                                        Test dead session
                                    </button>
                                    <button type="button" className="btn btn-ghost btn-sm" onClick={signOut}>
                                        Log out
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <pre className="bg-white border rounded-3 p-3 mt-4 small" style={{ minHeight: 140 }}>
                {output}
            </pre>
        </main>
    );
}