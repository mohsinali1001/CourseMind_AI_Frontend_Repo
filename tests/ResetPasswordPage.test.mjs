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
let resolveResetLinkState;
let isRecoveryHash;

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
    resolveResetLinkState = helperMod.resolveResetLinkState;
    isRecoveryHash = helperMod.isRecoveryHash;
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

describe('ResetPasswordPage states', () => {
    it('renders the password reset form for a valid token_hash query param', () => {
        const html = renderResetPage('/reset-password?token_hash=abc123&type=recovery');

        assert.match(html, /Create a New Password/);
        assert.doesNotMatch(html, /Reset Link Expired or Invalid/);
        assert.doesNotMatch(html, /old format/i);
    });

    it('renders the old-format message with a /forgot-password link for hash-only recovery links', () => {
        const html = renderResetPage('/reset-password#access_token=tok123&type=recovery');

        assert.match(html, /This reset link is an old format\. Please request a new one/);
        assert.match(html, /href="\/forgot-password"/);
        assert.doesNotMatch(html, /Create a New Password/);
    });

    it('renders the expired state when the hash contains otp_expired or access_denied', () => {
        const html = renderResetPage(
            '/reset-password#error=access_denied&error_code=otp_expired&error_description=Link+expired'
        );

        assert.match(html, /Reset Link Expired or Invalid/);
        assert.match(html, /href="\/forgot-password"/);
        assert.doesNotMatch(html, /old format/i);
    });
});

describe('recoveryLink helpers', () => {
    it('classifies valid, legacy_hash, and expired states accurately', () => {
        assert.deepEqual(resolveResetLinkState('?token_hash=xyz&type=recovery', ''), {
            tokenHash: 'xyz',
            mode: 'valid',
        });
        assert.deepEqual(resolveResetLinkState('', '#access_token=abc&type=recovery'), {
            tokenHash: '',
            mode: 'legacy_hash',
        });
        assert.deepEqual(resolveResetLinkState('', '#type=recovery'), {
            tokenHash: '',
            mode: 'legacy_hash',
        });
        assert.deepEqual(
            resolveResetLinkState('', '#error=access_denied&error_code=otp_expired'),
            {
                tokenHash: '',
                mode: 'expired',
            }
        );
    });

    it('identifies recovery hashes for root/non-reset route redirects without matching normal URLs', () => {
        assert.equal(isRecoveryHash('#access_token=tok&type=recovery'), true);
        assert.equal(isRecoveryHash('#type=recovery'), true);
        assert.equal(isRecoveryHash('#error=access_denied&error_code=otp_expired'), true);
        assert.equal(isRecoveryHash(''), false);
        assert.equal(isRecoveryHash('#section-features'), false);
    });
});
