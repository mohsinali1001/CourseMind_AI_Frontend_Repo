import { INSIGHTS_VIEWS } from '../constants';

const VIEW_TABS = [
    { id: INSIGHTS_VIEWS.OVERVIEW, label: 'Overview', icon: 'bi-bar-chart-line' },
    { id: INSIGHTS_VIEWS.PRIORITY, label: 'Priority Ranking', icon: 'bi-sort-numeric-down' },
    { id: INSIGHTS_VIEWS.PAPER_INSIGHTS, label: 'Paper Insights', icon: 'bi-journal-check' },
    { id: INSIGHTS_VIEWS.COVERAGE, label: 'Coverage', icon: 'bi-layers' },
    { id: INSIGHTS_VIEWS.GAPS, label: 'Gaps', icon: 'bi-exclamation-diamond' },
    { id: INSIGHTS_VIEWS.KNOWLEDGE_MAP, label: 'Knowledge Map', icon: 'bi-diagram-3' },
    { id: INSIGHTS_VIEWS.WEIGHTS, label: 'Priority Weights', icon: 'bi-sliders' },
    { id: INSIGHTS_VIEWS.READINESS, label: 'Readiness', icon: 'bi-speedometer2' },
    { id: INSIGHTS_VIEWS.PATTERNS, label: 'Patterns', icon: 'bi-bezier2' },
    { id: INSIGHTS_VIEWS.MODELS, label: 'AI Models', icon: 'bi-cpu' },
];

/**
 * InsightsViewTabs - Sub-view segmented pill switcher for Topic Insights.
 */
export function InsightsViewTabs({ activeView, onChangeView }) {
    return (
        <div className="insights-view-tabs" role="tablist" aria-label="Insights views">
            {VIEW_TABS.map((tab) => {
                const isActive = activeView === tab.id;
                return (
                    <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onChangeView(tab.id)}
                        className={`insights-view-tab ${isActive ? 'is-active' : ''}`}
                    >
                        <i className={`bi ${tab.icon}`} aria-hidden="true" />
                        <span>{tab.label}</span>
                    </button>
                );
            })}
        </div>
    );
}

export default InsightsViewTabs;
