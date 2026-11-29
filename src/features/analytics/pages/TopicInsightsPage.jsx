import { useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import { useCourseWorkspace } from '@/features/courses/hooks/useCourseWorkspace';
import { useTopicInsights } from '../hooks/useTopicInsights';
import { usePriority } from '../hooks/usePriority';
import { usePaperInsights } from '../hooks/usePaperInsights';
import { useCoverage } from '../hooks/useCoverage';
import { useGaps } from '../hooks/useGaps';
import { useKnowledgeMap } from '../hooks/useKnowledgeMap';
import { INSIGHTS_VIEWS } from '../constants';
import TopicInsightsHeader from '../components/TopicInsightsHeader';
import InsightsViewTabs from '../components/InsightsViewTabs';
import TopicInsightsStats from '../components/TopicInsightsStats';
import TopicFrequencyNotice from '../components/TopicFrequencyNotice';
import TopicInsightsTable from '../components/TopicInsightsTable';
import TopicInsightsSkeleton from '../components/TopicInsightsSkeleton';
import PriorityTable from '../components/PriorityTable';
import PaperInsightsTable from '../components/PaperInsightsTable';
import CoverageTable from '../components/CoverageTable';
import GapList from '../components/GapList';
import KnowledgeMapTable from '../components/KnowledgeMapTable';
import PriorityWeightsPanel from '../components/PriorityWeightsPanel';
import ReadinessView from '@/features/ml/pages/ReadinessView';
import PatternsView from '@/features/ml/pages/PatternsView';
import AiModelsView from '@/features/ml/pages/AiModelsView';
import TopicEvidenceDrawer from '../components/TopicEvidenceDrawer';
import MaterialLinkDrawer from '../components/MaterialLinkDrawer';
import TopicKnowledgeDrawer from '../components/TopicKnowledgeDrawer';
import { coursePath, COURSE_TAB } from '@/constants/routes';
import { getErrorMessage, getRequestId } from '@/utils/getErrorMessage';

const VALID_VIEWS = Object.values(INSIGHTS_VIEWS);

/**
 * TopicInsightsPage — Stage 5 + Stage F14 Topic Insights screen.
 * Sub-views synced with ?view=overview|priority|paper-insights.
 */
export default function TopicInsightsPage() {
    const { courseId } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const { course } = useCourseWorkspace() || {};
    const [selectedTopic, setSelectedTopic] = useState({ id: null, title: '' });
    const [linkingTopic, setLinkingTopic] = useState(null);
    const [inspectTopicId, setInspectTopicId] = useState(null);

    const handleSelectTopic = (topicId, topicTitle = '') => {
        setSelectedTopic({ id: topicId, title: topicTitle });
    };

    const handleCloseEvidence = () => {
        setSelectedTopic({ id: null, title: '' });
    };

    const rawView = searchParams.get('view');
    const activeView = VALID_VIEWS.includes(rawView) ? rawView : INSIGHTS_VIEWS.OVERVIEW;

    const handleChangeView = (nextView) => {
        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                next.set('view', nextView);
                return next;
            },
            { replace: true }
        );
    };

    const {
        topics,
        courseHasFrequencyData,
        weakCount,
        unpractisedCount,
        examDate,
        daysToExam,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useTopicInsights(courseId);

    const priorityQuery = usePriority(courseId, {
        enabled: activeView === INSIGHTS_VIEWS.PRIORITY,
    });

    const paperInsightsQuery = usePaperInsights(courseId, {
        enabled: activeView === INSIGHTS_VIEWS.PAPER_INSIGHTS,
    });

    const coverageQuery = useCoverage(courseId, {
        enabled: activeView === INSIGHTS_VIEWS.COVERAGE,
    });

    const gapsQuery = useGaps(courseId, {
        enabled: activeView === INSIGHTS_VIEWS.GAPS,
    });

    const knowledgeMapQuery = useKnowledgeMap(courseId, {
        enabled: activeView === INSIGHTS_VIEWS.KNOWLEDGE_MAP,
    });

    const handleRefresh = () => {
        refetch();
        if (activeView === INSIGHTS_VIEWS.PRIORITY) {
            priorityQuery.refetch();
        } else if (activeView === INSIGHTS_VIEWS.PAPER_INSIGHTS) {
            paperInsightsQuery.refetch();
        } else if (activeView === INSIGHTS_VIEWS.COVERAGE) {
            coverageQuery.refetch();
        } else if (activeView === INSIGHTS_VIEWS.GAPS) {
            gapsQuery.refetch();
        } else if (activeView === INSIGHTS_VIEWS.KNOWLEDGE_MAP) {
            knowledgeMapQuery.refetch();
        }
    };

    // ── 1. Loading State (Overview initial load) ──────────────────────────────
    if (isLoading && activeView === INSIGHTS_VIEWS.OVERVIEW) {
        return <TopicInsightsSkeleton />;
    }

    // ── 2. Error State (Overview initial load) ────────────────────────────────
    if (isError && activeView === INSIGHTS_VIEWS.OVERVIEW) {
        return (
            <div className="py-4">
                <ErrorState
                    title="Could not load topic insights"
                    message={getErrorMessage(error, 'Unable to retrieve topic statistics from the server.')}
                    onRetry={refetch}
                    requestId={getRequestId(error)}
                />
            </div>
        );
    }

    // ── 3. Precondition: No syllabus topics exist yet ─────────────────────────
    if (activeView === INSIGHTS_VIEWS.OVERVIEW && (!topics || topics.length === 0)) {
        return (
            <div className="card border-0 shadow-sm rounded-4 p-5 bg-white text-center">
                <EmptyState
                    title="No syllabus topics yet"
                    message="Build your syllabus topic tree first. Topic insights and frequency analysis will appear once topics have been created."
                    action={
                        <Link
                            to={coursePath(courseId, COURSE_TAB.SYLLABUS)}
                            className="btn btn-primary d-inline-flex align-items-center gap-2"
                        >
                            <i className="bi bi-diagram-3" aria-hidden="true" />
                            <span>Go to Syllabus</span>
                        </Link>
                    }
                />
            </div>
        );
    }

    // ── 4. Main Success View ──────────────────────────────────────────────────
    return (
        <div className="topic-insights-workspace pb-5">
            {/* Header: title, exam countdown indicator, refresh button */}
            <TopicInsightsHeader
                courseId={courseId}
                course={course}
                examDate={examDate}
                daysToExam={daysToExam}
                isFetching={isFetching || priorityQuery.isFetching}
                onRefresh={handleRefresh}
            />

            {/* Sub-view Switcher: Overview | Priority Ranking | Paper Insights */}
            <InsightsViewTabs
                activeView={activeView}
                onChangeView={handleChangeView}
            />

            {/* TAB 1: Overview (Stage 5) */}
            {activeView === INSIGHTS_VIEWS.OVERVIEW && (
                <>
                    <TopicInsightsStats
                        courseId={courseId}
                        weakCount={weakCount}
                        unpractisedCount={unpractisedCount}
                        daysToExam={daysToExam}
                        examDate={examDate}
                    />

                    {!courseHasFrequencyData && <TopicFrequencyNotice courseId={courseId} />}

                    <TopicInsightsTable
                        courseId={courseId}
                        topics={topics}
                        courseHasFrequencyData={courseHasFrequencyData}
                    />
                </>
            )}

            {/* TAB 2: Priority Ranking (Stage F14 Phase 14A) */}
            {activeView === INSIGHTS_VIEWS.PRIORITY && (
                <PriorityTable
                    courseId={courseId}
                    data={priorityQuery.data}
                    courseHasFrequencyData={courseHasFrequencyData}
                    selectedTopicId={selectedTopic.id}
                    onSelectTopic={handleSelectTopic}
                    isLoading={priorityQuery.isLoading}
                    isError={priorityQuery.isError}
                    error={priorityQuery.error}
                    onRetry={() => priorityQuery.refetch()}
                />
            )}

            {/* TAB 3: Paper Insights (Stage F14 Phase 14B) */}
            {activeView === INSIGHTS_VIEWS.PAPER_INSIGHTS && (
                <PaperInsightsTable
                    courseId={courseId}
                    data={paperInsightsQuery.data}
                    selectedTopicId={selectedTopic.id}
                    onSelectTopic={handleSelectTopic}
                    isLoading={paperInsightsQuery.isLoading}
                    isError={paperInsightsQuery.isError}
                    error={paperInsightsQuery.error}
                    onRetry={() => paperInsightsQuery.refetch()}
                />
            )}

            {/* TAB 4: Curriculum Material Coverage (Stage F15 Phase 15A) */}
            {activeView === INSIGHTS_VIEWS.COVERAGE && (
                <CoverageTable
                    courseId={courseId}
                    data={coverageQuery.data}
                    onOpenLinkDrawer={setLinkingTopic}
                    isLoading={coverageQuery.isLoading}
                    isError={coverageQuery.isError}
                    error={coverageQuery.error}
                    onRetry={() => coverageQuery.refetch()}
                />
            )}

            {/* TAB 5: Curriculum & Preparation Gaps (Stage F15 Phase 15A) */}
            {activeView === INSIGHTS_VIEWS.GAPS && (
                <GapList
                    courseId={courseId}
                    data={gapsQuery.data}
                    onOpenLinkDrawer={setLinkingTopic}
                    isLoading={gapsQuery.isLoading}
                    isError={gapsQuery.isError}
                    error={gapsQuery.error}
                    onRetry={() => gapsQuery.refetch()}
                />
            )}

            {/* TAB 6: Knowledge Map (Stage F16 Phase 16A) */}
            {activeView === INSIGHTS_VIEWS.KNOWLEDGE_MAP && (
                <KnowledgeMapTable
                    courseId={courseId}
                    data={knowledgeMapQuery.data}
                    selectedTopicId={inspectTopicId}
                    onInspectTopic={setInspectTopicId}
                    isLoading={knowledgeMapQuery.isLoading}
                    isError={knowledgeMapQuery.isError}
                    error={knowledgeMapQuery.error}
                    onRetry={() => knowledgeMapQuery.refetch()}
                />
            )}

            {/* TAB 7: Priority Weights (Stage F16 Phase 16B) */}
            {activeView === INSIGHTS_VIEWS.WEIGHTS && (
                <PriorityWeightsPanel
                    courseId={courseId}
                    onViewPriority={() => handleChangeView(INSIGHTS_VIEWS.PRIORITY)}
                />
            )}

            {/* TAB 8: Student Readiness View (Stage V6-A) */}
            {activeView === INSIGHTS_VIEWS.READINESS && <ReadinessView courseId={courseId} />}

            {/* TAB 9: Learning Patterns View (Stage V7) */}
            {activeView === INSIGHTS_VIEWS.PATTERNS && <PatternsView courseId={courseId} />}

            {/* TAB 10: AI Models Console (Stage V3-A) */}
            {activeView === INSIGHTS_VIEWS.MODELS && <AiModelsView courseId={courseId} />}

            {/* Right-hand Topic Evidence Slide-Over Drawer */}
            <TopicEvidenceDrawer
                courseId={courseId}
                topicId={selectedTopic.id}
                topicTitle={selectedTopic.title}
                onClose={handleCloseEvidence}
            />

            {/* Right-hand Material Linking Slide-Over Drawer (Stage F15 Phase 15B) */}
            <MaterialLinkDrawer
                courseId={courseId}
                topic={linkingTopic}
                onClose={() => setLinkingTopic(null)}
            />

            {/* Right-hand Topic Knowledge Slide-Over Drawer (Stage F16 Phase 16A) */}
            <TopicKnowledgeDrawer
                courseId={courseId}
                topicId={inspectTopicId}
                onClose={() => setInspectTopicId(null)}
            />
        </div>
    );
}
