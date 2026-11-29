import { Fragment, useEffect, useRef, useState } from 'react';
import { INSIGHTS_TAB_GROUPS } from '../constants';

const SCROLL_STEP_PX = 200;

/**
 * InsightsViewTabs - Single-row recessed sub-view switcher for Topic Insights,
 * grouping Analytics tabs and ML Insights tabs with horizontal-only scroll centering
 * and overflow scroll affordances.
 */
export function InsightsViewTabs({ activeView, onChangeView }) {
    const navRef = useRef(null);
    const [scrollState, setScrollState] = useState({
        canScrollLeft: false,
        canScrollRight: false,
    });

    useEffect(() => {
        const navEl = navRef.current;
        if (!navEl) return undefined;

        const syncScrollArrows = () => {
            const maxScrollLeft = navEl.scrollWidth - navEl.clientWidth;
            const hasOverflow = maxScrollLeft > 2;
            const nextLeft = hasOverflow && navEl.scrollLeft > 4;
            const nextRight = hasOverflow && navEl.scrollLeft < maxScrollLeft - 4;
            setScrollState((prev) =>
                prev.canScrollLeft === nextLeft && prev.canScrollRight === nextRight
                    ? prev
                    : { canScrollLeft: nextLeft, canScrollRight: nextRight }
            );
        };

        const frameId = window.requestAnimationFrame(syncScrollArrows);
        navEl.addEventListener('scroll', syncScrollArrows, { passive: true });

        let observer = null;
        if (typeof ResizeObserver !== 'undefined') {
            observer = new ResizeObserver(syncScrollArrows);
            observer.observe(navEl);
        } else {
            window.addEventListener('resize', syncScrollArrows);
        }

        return () => {
            window.cancelAnimationFrame(frameId);
            navEl.removeEventListener('scroll', syncScrollArrows);
            if (observer) {
                observer.disconnect();
            } else {
                window.removeEventListener('resize', syncScrollArrows);
            }
        };
    }, []);

    // Center active sub-view tab horizontally without triggering vertical page scroll.
    useEffect(() => {
        const navEl = navRef.current;
        if (!navEl) return;
        const activeEl = navEl.querySelector('[aria-selected="true"]');
        if (!activeEl) return;
        const targetLeft =
            activeEl.offsetLeft - navEl.clientWidth / 2 + activeEl.clientWidth / 2;
        navEl.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }, [activeView]);

    const handleScrollBy = (delta) => {
        const navEl = navRef.current;
        if (!navEl) return;
        navEl.scrollBy({ left: delta, behavior: 'smooth' });
    };

    const wrapClassName = [
        'insights-view-tabs-wrap',
        scrollState.canScrollLeft ? 'has-left-fade' : '',
        scrollState.canScrollRight ? 'has-right-fade' : '',
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className={wrapClassName}>
            {scrollState.canScrollLeft ? (
                <button
                    type="button"
                    className="insights-view-tabs__scroll-btn insights-view-tabs__scroll-btn--left"
                    aria-label="Scroll insights tabs left"
                    onClick={() => handleScrollBy(-SCROLL_STEP_PX)}
                >
                    <i className="bi bi-chevron-left" aria-hidden="true" />
                </button>
            ) : null}

            <div
                ref={navRef}
                className="insights-view-tabs"
                role="tablist"
                aria-label="Insights views"
            >
                {INSIGHTS_TAB_GROUPS.map((group, groupIndex) => (
                    <Fragment key={group.id}>
                        {groupIndex > 0 ? (
                            <span
                                className="insights-view-tabs__divider"
                                aria-hidden="true"
                            />
                        ) : null}

                        {group.tabs.map((tab) => {
                            const isActive = activeView === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    onClick={() => onChangeView(tab.id)}
                                    className={`insights-view-tab ${
                                        group.isMlGroup ? 'insights-view-tab--ml' : ''
                                    } ${isActive ? 'is-active' : ''}`.trim()}
                                >
                                    <i className={`bi ${tab.icon}`} aria-hidden="true" />
                                    <span>{tab.label}</span>
                                    {group.isMlGroup ? (
                                        <span
                                            className="insights-view-tab__ml-dot"
                                            aria-hidden="true"
                                        />
                                    ) : null}
                                </button>
                            );
                        })}
                    </Fragment>
                ))}
            </div>

            {scrollState.canScrollRight ? (
                <button
                    type="button"
                    className="insights-view-tabs__scroll-btn insights-view-tabs__scroll-btn--right"
                    aria-label="Scroll insights tabs right"
                    onClick={() => handleScrollBy(SCROLL_STEP_PX)}
                >
                    <i className="bi bi-chevron-right" aria-hidden="true" />
                </button>
            ) : null}
        </div>
    );
}

export default InsightsViewTabs;
