import { useParams, Link } from 'react-router-dom';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import { useCourseWorkspace } from '@/features/courses/hooks/useCourseWorkspace';
import { useTopicInsights } from '../hooks/useTopicInsights';
import TopicInsightsHeader from '../components/TopicInsightsHeader';
import TopicInsightsStats from '../components/TopicInsightsStats';
import TopicFrequencyNotice from '../components/TopicFrequencyNotice';
import TopicInsightsTable from '../components/TopicInsightsTable';
import TopicInsightsSkeleton from '../components/TopicInsightsSkeleton';
import { coursePath, COURSE_TAB } from '@/constants/routes';
import { getErrorMessage, getRequestId } from '@/utils/getErrorMessage';

/**
 * TopicInsightsPage — Stage 5 Topic Insights screen.
 * Displays per-topic exam frequency, practice accuracy, recency, and performance labels.
 */
export default function TopicInsightsPage() {
    const { courseId } = useParams();
    const { course } = useCourseWorkspace() || {};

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

    // ── 1. Loading State ───────────────────────────────────────────────────────
    if (isLoading) {
        return <TopicInsightsSkeleton />;
    }

    // ── 2. Error State ─────────────────────────────────────────────────────────
    if (isError) {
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

    // ── 3. Precondition: No syllabus topics exist yet ──────────────────────────
    if (!topics || topics.length === 0) {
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

    // ── 4. Main Success View ───────────────────────────────────────────────────
    return (
        <div className="topic-insights-workspace pb-5">
            {/* Header: title, exam countdown indicator, refresh button */}
            <TopicInsightsHeader
                courseId={courseId}
                course={course}
                examDate={examDate}
                daysToExam={daysToExam}
                isFetching={isFetching}
                onRefresh={refetch}
            />

            {/* 3 Summary Cards: Weak topics, Unpractised topics, Exam countdown */}
            <TopicInsightsStats
                courseId={courseId}
                weakCount={weakCount}
                unpractisedCount={unpractisedCount}
                daysToExam={daysToExam}
                examDate={examDate}
            />

            {/* Grounding Notice: displayed when course_has_frequency_data is false */}
            {!courseHasFrequencyData && <TopicFrequencyNotice courseId={courseId} />}

            {/* Table & Cards: sortable, filterable list of topics with Practise action */}
            <TopicInsightsTable
                courseId={courseId}
                topics={topics}
                courseHasFrequencyData={courseHasFrequencyData}
            />
        </div>
    );
}
