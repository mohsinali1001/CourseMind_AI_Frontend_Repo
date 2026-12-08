import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(__dirname, '..');

let viteServer;
let ResetPasswordPage;
let parseRecoveryLink;
let isRecoveryHash;
let RECOVERY_MODES;
let authService;
let apiClient;

before(async () => {
    viteServer = await createServer({
        root: frontendRoot,
        logLevel: 'silent',
        server: { middlewareMode: true },
        appType: 'custom',
    });

    const pageMod = await viteServer.ssrLoadModule('/src/features/auth/pages/ResetPasswordPage.jsx');
    ResetPasswordPage = pageMod.default;

    const helperMod = await viteServer.ssrLoadModule('/src/features/auth/utils/recoveryLink.js');
    parseRecoveryLink = helperMod.parseRecoveryLink;
    isRecoveryHash = helperMod.isRecoveryHash;
    RECOVERY_MODES = helperMod.RECOVERY_MODES;

    const apiMod = await viteServer.ssrLoadModule('/src/services/apiClient.js');
    apiClient = apiMod.apiClient;

    const authMod = await viteServer.ssrLoadModule('/src/features/auth/services/auth.service.js');
    authService = authMod.authService;
});

after(async () => {
    await viteServer?.close();
});

function renderResetPage(initialEntry) {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    return renderToStaticMarkup(
        React.createElement(
            QueryClientProvider,
            { client: queryClient },
            React.createElement(
                MemoryRouter,
                { initialEntries: [initialEntry] },
                React.createElement(ResetPasswordPage)
            )
        )
    );
}

describe('parseRecoveryLink', () => {
    it('accepts valid token_hash query with type=recovery and backward-compatible token_hash without type', () => {
        const withType = parseRecoveryLink('?token_hash=tok_abc&type=recovery', '');
        assert.deepEqual(withType, {
            mode: RECOVERY_MODES.TOKEN_HASH,
            tokenHash: 'tok_abc',
            accessToken: null,
            refreshToken: null,
            error: null,
        });

        const withoutType = parseRecoveryLink('?token_hash=tok_legacy', '');
        assert.equal(withoutType.mode, RECOVERY_MODES.TOKEN_HASH);
        assert.equal(withoutType.tokenHash, 'tok_legacy');
    });

    it('accepts valid Supabase default access_token hash with type=recovery', () => {
        const parsed = parseRecoveryLink(
            '',
            '#access_token=jwt_access_123&refresh_token=ref_456&expires_in=3600&token_type=bearer&type=recovery'
        );

        assert.deepEqual(parsed, {
            mode: RECOVERY_MODES.ACCESS_TOKEN,
            tokenHash: null,
            accessToken: 'jwt_access_123',
            refreshToken: 'ref_456',
            error: null,
        });
    });

    it('rejects access_token without type=recovery', () => {
        const missingType = parseRecoveryLink('', '#access_token=jwt_access_123');
        assert.equal(missingType.mode, RECOVERY_MODES.UNSUPPORTED);
        assert.equal(missingType.accessToken, null);

        const wrongType = parseRecoveryLink('', '#access_token=jwt_access_123&type=magiclink');
        assert.equal(wrongType.mode, RECOVERY_MODES.UNSUPPORTED);
        assert.equal(wrongType.accessToken, null);
    });

    it('returns unsupported when access_token is missing or URL is empty', () => {
        assert.equal(parseRecoveryLink('', '#type=recovery').mode, RECOVERY_MODES.UNSUPPORTED);
        assert.equal(parseRecoveryLink('', '').mode, RECOVERY_MODES.UNSUPPORTED);
        assert.equal(parseRecoveryLink('?token_hash=tok_abc&type=signup', '').mode, RECOVERY_MODES.UNSUPPORTED);
    });

    it('detects expired OTP and access_denied errors', () => {
        const otpExpired = parseRecoveryLink(
            '',
            '#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired'
        );
        assert.equal(otpExpired.mode, RECOVERY_MODES.EXPIRED);
        assert.deepEqual(otpExpired.error, {
            code: 'otp_expired',
            error: 'access_denied',
            description: 'Email link is invalid or has expired',
        });

        const accessDenied = parseRecoveryLink('', '#error=access_denied');
        assert.equal(accessDenied.mode, RECOVERY_MODES.EXPIRED);
        assert.equal(accessDenied.error?.error, 'access_denied');
    });

    it('handles malformed parameters and unrelated query parameters safely', () => {
        assert.equal(parseRecoveryLink('%%%bad%%%', '###%%%').mode, RECOVERY_MODES.UNSUPPORTED);
        assert.equal(parseRecoveryLink(null, undefined).mode, RECOVERY_MODES.UNSUPPORTED);
        assert.equal(parseRecoveryLink({}, 123).mode, RECOVERY_MODES.UNSUPPORTED);
        assert.equal(parseRecoveryLink('?foo=bar&code=pkce_code_123', '').mode, RECOVERY_MODES.UNSUPPORTED);
    });

    it('identifies recovery hashes cleanly without matching non-recovery hashes', () => {
        assert.equal(isRecoveryHash('#access_token=tok&type=recovery'), true);
        assert.equal(isRecoveryHash('#type=recovery'), true);
        assert.equal(isRecoveryHash('#error=access_denied&error_code=otp_expired'), true);
        assert.equal(isRecoveryHash('#access_token=tok'), false);
        assert.equal(isRecoveryHash(''), false);
        assert.equal(isRecoveryHash('#section-features'), false);
    });
});

describe('ResetPasswordPage states', () => {
    it('renders the password reset form for a valid token_hash query param', () => {
        const html = renderResetPage('/reset-password?token_hash=abc123&type=recovery');

        assert.match(html, /Create a New Password/);
        assert.doesNotMatch(html, /Reset Link Expired or Invalid/);
        assert.doesNotMatch(html, /old format/i);
    });

    it('renders the password reset form for a valid Supabase access_token hash', () => {
        const html = renderResetPage(
            '/reset-password#access_token=jwt_tok_123&refresh_token=ref_456&type=recovery'
        );

        assert.match(html, /Create a New Password/);
        assert.doesNotMatch(html, /Old Reset Link Format/i);
        assert.doesNotMatch(html, /Reset Link Expired or Invalid/);
    });

    it('renders the expired state when the hash contains otp_expired or access_denied', () => {
        const html = renderResetPage(
            '/reset-password#error=access_denied&error_code=otp_expired&error_description=Link+expired'
        );

        assert.match(html, /Reset Link Expired or Invalid/);
        assert.match(html, /href="\/forgot-password"/);
        assert.doesNotMatch(html, /Create a New Password/);
        assert.doesNotMatch(html, /old format/i);
    });

    it('does not render the password form for unsupported or missing credentials', () => {
        const html = renderResetPage('/reset-password?code=pkce_only');

        assert.match(html, /Reset Link Expired or Invalid/);
        assert.match(html, /href="\/forgot-password"/);
        assert.doesNotMatch(html, /Create a New Password/);
    });
});

describe('authService.resetPassword payloads', () => {
    it('sends the right payload for token_hash and access_token formats without leaking the other credential', async () => {
        const calls = [];
        const originalPost = apiClient.post;
        apiClient.post = async (url, body, config) => {
            calls.push({ url, body, config });
            return { data: { data: { message: 'ok' } } };
        };

        try {
            await authService.resetPassword({ token_hash: 'th_123', password: 'Password1!' });
            await authService.resetPassword({ access_token: 'at_456', password: 'Password1!' });
            await authService.resetPassword('th_legacy', 'Password1!');

            assert.equal(calls.length, 3);

            assert.equal(calls[0].url, '/auth/reset-password');
            assert.deepEqual(calls[0].body, { token_hash: 'th_123', password: 'Password1!' });
            assert.equal('access_token' in calls[0].body, false);
            assert.deepEqual(calls[0].config, { skipAuthRefresh: true });

            assert.equal(calls[1].url, '/auth/reset-password');
            assert.deepEqual(calls[1].body, { access_token: 'at_456', password: 'Password1!' });
            assert.equal('token_hash' in calls[1].body, false);
            assert.deepEqual(calls[1].config, { skipAuthRefresh: true });

            assert.deepEqual(calls[2].body, { token_hash: 'th_legacy', password: 'Password1!' });
        } finally {
            apiClient.post = originalPost;
        }
    });
});
