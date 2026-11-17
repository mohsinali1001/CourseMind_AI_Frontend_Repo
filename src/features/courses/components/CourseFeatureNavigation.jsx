/**
 * CourseFeatureNavigation - Contextual secondary navigation for the individual course workspace.
 * Allows students to switch between academic modules: Overview, Materials, AI Assistant,
 * Syllabus Topics, Past Papers, and Practice MCQs.
 */
export default function CourseFeatureNavigation({
    activeTab = 'overview',
    onTabChange,
}) {
    const tabs = [
        {
            id: 'overview',
            label: 'Overview & Syllabus',
            icon: 'bi-grid-1x2',
        },
        {
            id: 'materials',
            label: 'Study Materials',
            icon: 'bi-folder2-open',
            badge: '3 Categories',
            badgeVariant: 'primary',
        },
        {
            id: 'assistant',
            label: 'AI Study Assistant',
            icon: 'bi-stars',
            badge: 'Phase 6',
            badgeVariant: 'violet',
        },
        {
            id: 'topics',
            label: 'Syllabus Topics',
            icon: 'bi-list-check',
            badge: 'Phase 6',
            badgeVariant: 'neutral',
        },
        {
            id: 'past-papers',
            label: 'Past Papers',
            icon: 'bi-journal-text',
            badge: 'Phase 7',
            badgeVariant: 'neutral',
        },
        {
            id: 'practice',
            label: 'Practice & MCQs',
            icon: 'bi-lightning-charge',
            badge: 'Phase 8',
            badgeVariant: 'neutral',
        },
    ];

    return (
        <div className="course-feature-nav mb-4 border-bottom">
            <nav
                className="d-flex align-items-center gap-1 overflow-x-auto pb-1 text-nowrap"
                role="tablist"
                aria-label="Course Workspace Tabs"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            className={`btn btn-sm d-inline-flex align-items-center gap-2 px-3 py-2.5 rounded-3 fw-semibold transition-all border-0 ${
                                isActive
                                    ? 'bg-primary text-white shadow-sm'
                                    : 'text-secondary hover-bg-light'
                            }`}
                            onClick={() => onTabChange(tab.id)}
                        >
                            <i className={`bi ${tab.icon} ${isActive ? 'text-white' : 'text-muted'}`} aria-hidden="true" />
                            <span>{tab.label}</span>
                            {tab.badge && (
                                <span
                                    className={`badge text-xs px-2 py-0.5 rounded-pill ${
                                        isActive
                                            ? 'bg-white text-primary'
                                            : `badge-soft-${tab.badgeVariant || 'neutral'}`
                                    }`}
                                >
                                    {tab.badge}
                                </span>
                            )}
                        </button>
                    );
                })}
            </nav>
        </div>
    );
}
