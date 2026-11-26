import { useEffect, useRef, useState } from 'react';
import { RouterProvider } from 'react-router-dom';
import AppProviders from '@/app/providers';
import { router } from '@/app/router';
import { useAuth } from '@/hooks/useAuth';

const MIN_PRELOADER_DURATION_MS = 1250;
const REDUCED_MOTION_DURATION_MS = 250;
const EXIT_FALLBACK_TIMEOUT_MS = 450;

/**
 * Coordinates the single continuous #cm-boot-preloader node from index.html:
 * - Waits until auth hydration finishes AND MIN_PRELOADER_DURATION_MS has elapsed.
 * - Completes the progress bar smoothly to scaleX(1).
 * - Uses double-requestAnimationFrame so React's initial paint completes before fade-out.
 * - Removes #cm-boot-preloader after transitionend (with 450ms safety fallback).
 */
function BootPreloaderController({ children }) {
    const { status } = useAuth();
    const isAuthLoading = status === 'loading';
    const [minElapsed, setMinElapsed] = useState(false);
    const hasStartedExitRef = useRef(false);

    useEffect(() => {
        const prefersReduced = window.matchMedia?.(
            '(prefers-reduced-motion: reduce)',
        )?.matches;
        const targetMs = prefersReduced
            ? REDUCED_MOTION_DURATION_MS
            : MIN_PRELOADER_DURATION_MS;

        const elapsed =
            typeof performance !== 'undefined' ? performance.now() : 0;
        const remaining = Math.max(0, targetMs - elapsed);

        const timerId = window.setTimeout(() => {
            setMinElapsed(true);
        }, remaining);

        return () => window.clearTimeout(timerId);
    }, []);

    useEffect(() => {
        if (hasStartedExitRef.current || isAuthLoading || !minElapsed) {
            return undefined;
        }

        const bootEl = document.getElementById('cm-boot-preloader');
        if (!bootEl) {
            hasStartedExitRef.current = true;
            return undefined;
        }

        hasStartedExitRef.current = true;

        // Phase 2: Complete progress bar monotonically to 100%
        const barFill = document.getElementById('cm-boot-bar-fill');
        if (barFill) {
            barFill.style.animation = 'none';
            barFill.style.transition =
                'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
            barFill.style.transform = 'scaleX(1)';
        }

        let raf1 = null;
        let raf2 = null;
        let fallbackTimer = null;

        const cleanupNode = () => {
            if (bootEl.parentNode) {
                bootEl.remove();
            }
            if (fallbackTimer !== null) {
                window.clearTimeout(fallbackTimer);
                fallbackTimer = null;
            }
        };

        const handleTransitionEnd = (event) => {
            if (event.target === bootEl && event.propertyName === 'opacity') {
                bootEl.removeEventListener('transitionend', handleTransitionEnd);
                cleanupNode();
            }
        };

        // Double-rAF guarantees underlying React layout is painted before fade-out
        raf1 = window.requestAnimationFrame(() => {
            raf2 = window.requestAnimationFrame(() => {
                bootEl.addEventListener('transitionend', handleTransitionEnd);
                bootEl.classList.add('cm-preloader--exiting');
                fallbackTimer = window.setTimeout(() => {
                    bootEl.removeEventListener('transitionend', handleTransitionEnd);
                    cleanupNode();
                }, EXIT_FALLBACK_TIMEOUT_MS);
            });
        });

        return () => {
            if (raf1 !== null) window.cancelAnimationFrame(raf1);
            if (raf2 !== null) window.cancelAnimationFrame(raf2);
        };
    }, [isAuthLoading, minElapsed]);

    return children;
}

export default function App() {
    return (
        <AppProviders>
            <BootPreloaderController>
                <RouterProvider router={router} />
            </BootPreloaderController>
        </AppProviders>
    );
}
