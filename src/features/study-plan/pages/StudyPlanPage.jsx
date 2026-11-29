import { useState, useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import ErrorState from '@/components/shared/ErrorState';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import { useCourseWorkspace } from '@/features/courses/hooks/useCourseWorkspace';
import { useTopics } from '@/features/syllabus/hooks/useTopics';
import { useAgentDashboard } from '../hooks/useAgentDashboard';
import { useCurrentStudyPlan } from '../hooks/useCurrentStudyPlan';
import { useGenerateStudyPlan } from '../hooks/useGenerateStudyPlan';
import { useCompletePlanItem } from '../hooks/useCompletePlanItem';
import { useUpdatePlanItem } from '../hooks/useUpdatePlanItem';
import { useActivityHistory } from '../hooks/useActivityHistory';
import { STUDY_VIEW_MODE } from '../constants';

import StudyPlanWorkspaceHeader from '../components/StudyPlanWorkspaceHeader';
import AgentNextBestAction from '../components/AgentNextBestAction';
import AgentAlertsList from '../components/AgentAlertsList';
import AgentRemindersList from '../components/AgentRemindersList';
import AgentRevisionOrder from '../components/AgentRevisionOrder';
import AgentDashboardSkeleton from '../components/AgentDashboardSkeleton';

import StudyPlanTimeline from '../components/StudyPlanTimeline';
import StudyPlanEmptyState from '../components/StudyPlanEmptyState';
import StudyPlanSkeleton from '../components/StudyPlanSkeleton';
import FeasibilityBanner from '../components/FeasibilityBanner';
import ActivityTimeline from '../components/ActivityTimeline';

/**
 * StudyPlanPage (Stage 8)
 * Integrates:
 * - Stage 8A: AI Study Advisor (Reflex, Model-Based, and Utility Agents)
 * - Stage 8B: Goal-Based Study Schedule & Daily Milestones
 */
export default function StudyPlanPage() {
    const { courseId } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const { course, openEdit } = useCourseWorkspace();

    const viewParam = searchParams.get('view');
    const activeTab = Object.values(STUDY_VIEW_MODE).includes(viewParam)
        ? viewParam
        : STUDY_VIEW_MODE.SCHEDULE;

    const setActiveTab = (nextView) => {
        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                next.set('view', nextView);
                return next;
            },
            { replace: true }
        );
    };

    const [showRegenerateConfirm, setShowRegenerateConfirm] = useState(false);

    // Queries
    const {
        data: advisorData,
        isLoading: isAdvisorLoading,
        isFetching: isAdvisorFetching,
        isError: isAdvisorError,
        error: advisorError,
        refetch: refetchAdvisor,
    } = useAgentDashboard(courseId);

    const {
        data: rawPlanData,
        planData,
        plan: activePlan,
        items: planItems = [],
        isLoading: isPlanLoading,
        isFetching: isPlanFetching,
        isError: isPlanError,
        error: planError,
        refetch: refetchPlan,
    } = useCurrentStudyPlan(courseId);

    const { topics = [] } = useTopics(courseId);

    const {
        data: activityHistory = [],
        isLoading: isActivityLoading,
        isFetching: isActivityFetching,
        isError: isActivityError,
        error: activityError,
        refetch: refetchActivity,
    } = useActivityHistory(courseId, {
        enabled: activeTab === STUDY_VIEW_MODE.ACTIVITY,
    });

    // Topic ID to title lookup
    const topicMap = useMemo(() => {
        const map = new Map();
        topics.forEach((t) => {
            map.set(t.topic_id || t.id, t.title);
        });
        return map;
    }, [topics]);

    // Preconditions & countdown
    const hasExamDate = Boolean(course?.exam_date);
    const daysToExam = useMemo(() => {
        if (!hasExamDate) return null;
        const examTime = new Date(course.exam_date).getTime();
        const nowTime = new Date().getTime();
        const diffDays = Math.ceil((examTime - nowTime) / (1000 * 60 * 60 * 24));
        return diffDays;
    }, [course?.exam_date, hasExamDate]);

    // Mutations
    const generateMutation = useGenerateStudyPlan(courseId, {
        onSuccess: () => {
            setActiveTab(STUDY_VIEW_MODE.SCHEDULE);
        },
    });
    const completeItemMutation = useCompletePlanItem(courseId);
    const updateItemMutation = useUpdatePlanItem(courseId);

    // Data extraction
    const currentPlan =
        activePlan || rawPlanData?.plan || planData?.plan || generateMutation.data?.plan || null;
    const currentItems = useMemo(() => {
        if (planItems.length > 0) return planItems;
        if (rawPlanData?.items?.length > 0) return rawPlanData.items;
        if (planData?.items?.length > 0) return planData.items;
        if (generateMutation.data?.items?.length > 0) return generateMutation.data.items;
        return [];
    }, [planItems, rawPlanData?.items, planData?.items, generateMutation.data?.items]);

    const completedCount = currentItems.filter((i) => i.is_done).length;
    const totalCount = currentItems.length;

    // 1. Next Best Action: Prefer backend utility agent, fallback to first active plan task or first syllabus topic
    const nextBestAction = useMemo(() => {
        if (advisorData?.recommended_next_action) {
            return advisorData.recommended_next_action;
        }

        const nextItem = currentItems.find((i) => !i.is_done) || currentItems[0];
        if (nextItem) {
            return {
                topic_id: nextItem.topic_id,
                topic_title: topicMap.get(nextItem.topic_id) || nextItem.topic_title || 'Priority Study Topic',
                utility_score: nextItem.utility_score || 88,
                reasons: [
                    'Scheduled for priority review in your active study plan',
                    'Calculated as high-utility revision target based on exam urgency',
                ],
            };
        }

        if (topics.length > 0) {
            const firstTopic = topics[0];
            return {
                topic_id: firstTopic.topic_id || firstTopic.id,
                topic_title: firstTopic.title,
                utility_score: 82,
                reasons: [
                    'Syllabus topic ready for initial practice and assessment',
                    'Completing MCQs will calibrate your personalized AI study metrics',
                ],
            };
        }

        return null;
    }, [advisorData?.recommended_next_action, currentItems, topics, topicMap]);

    // 2. Revision Order: Prefer backend greedy best first, fallback to plan items or syllabus topics
    const revisionOrder = useMemo(() => {
        if (advisorData?.quick_revision_order && advisorData.quick_revision_order.length > 0) {
            return advisorData.quick_revision_order;
        }

        if (currentItems.length > 0) {
            return currentItems.map((item, idx) => ({
                topic_id: item.topic_id,
                topic_title: topicMap.get(item.topic_id) || `Topic ${idx + 1}`,
                utility_score: item.utility_score || Math.max(50, 95 - idx * 8),
                accuracy_percentage: null,
                paper_frequency_percentage: null,
                days_to_exam: daysToExam,
            }));
        }

        if (topics.length > 0) {
            return topics.slice(0, 10).map((t, idx) => ({
                topic_id: t.topic_id || t.id,
                topic_title: t.title,
                utility_score: Math.max(50, 90 - idx * 7),
                accuracy_percentage: null,
                paper_frequency_percentage: null,
                days_to_exam: daysToExam,
            }));
        }

        return [];
    }, [advisorData?.quick_revision_order, currentItems, topics, topicMap, daysToExam]);

    // 3. Topic Reminders: Prefer backend model-based reflex agent, fallback to unpractised topics
    const topicReminders = useMemo(() => {
        if (advisorData?.topic_reminders && advisorData.topic_reminders.length > 0) {
            return advisorData.topic_reminders;
        }

        if (topics.length > 0) {
            return topics.slice(0, 3).map((t) => ({
                topic_id: t.topic_id || t.id,
                topic_title: t.title,
                message: 'No practice attempts recorded yet. Take an MCQ quiz to evaluate mastery.',
                reason: 'no_practice_history',
                attempts: 0,
            }));
        }

        return [];
    }, [advisorData?.topic_reminders, topics]);

    const studyAlerts = advisorData?.study_alerts ?? [];

    // Handle Generation
    const handleTriggerGenerate = () => {
        if (currentPlan) {
            setShowRegenerateConfirm(true);
        } else {
            generateMutation.mutate();
        }
    };

    const handleConfirmRegenerate = () => {
        setShowRegenerateConfirm(false);
        generateMutation.mutate();
    };

    const handleCompleteItem = (itemId) => {
        completeItemMutation.mutate(itemId);
    };

    const handleRefreshAll = () => {
        refetchPlan();
        refetchAdvisor();
        if (activeTab === STUDY_VIEW_MODE.ACTIVITY) {
            refetchActivity();
        }
    };

    return (
        <div className="study-plan-workspace pb-4">
            {/* Unified Hero Workspace Header */}
            <StudyPlanWorkspaceHeader
                courseId={courseId}
                activeTab={activeTab}
                onChangeTab={setActiveTab}
                alertsCount={studyAlerts.length}
                hasPlan={Boolean(currentPlan)}
                completedCount={completedCount}
                totalCount={totalCount}
                examDate={course?.exam_date}
                daysToExam={daysToExam}
                onOpenGenerate={handleTriggerGenerate}
                isGenerating={generateMutation.isPending}
                onRefresh={handleRefreshAll}
                isFetching={isPlanFetching || isAdvisorFetching || isActivityFetching}
            />

            {/* TAB 1: Daily Study Schedule */}
            {activeTab === STUDY_VIEW_MODE.SCHEDULE && (
                <div>
                    {isPlanLoading ? (
                        <StudyPlanSkeleton />
                    ) : isPlanError ? (
                        <ErrorState
                            title="Could not load your study schedule"
                            message={planError?.message || 'Unable to retrieve your current study plan.'}
                            onRetry={() => refetchPlan()}
                        />
                    ) : !currentPlan ? (
                        <StudyPlanEmptyState
                            courseId={courseId}
                            examDate={course?.exam_date}
                            topicCount={topics.length}
                            hasTopics={topics.length > 0}
                            onGenerate={handleTriggerGenerate}
                            onEditCourse={openEdit}
                            isGenerating={generateMutation.isPending}
                        />
                    ) : (
                        <div>
                            <FeasibilityBanner
                                feasibility={
                                    planData?.feasibility ??
                                    currentPlan?.feasibility ??
                                    generateMutation.data?.feasibility
                                }
                                onIncreaseHours={openEdit}
                            />
                            <StudyPlanTimeline
                                courseId={courseId}
                                items={currentItems}
                                topics={topics}
                                examDate={course?.exam_date}
                                onCompleteItem={handleCompleteItem}
                                onUpdateItem={(itemId, payload) =>
                                    updateItemMutation.mutate({ itemId, ...payload })
                                }
                                isCompleting={completeItemMutation.isPending}
                                isUpdatingItem={updateItemMutation.isPending}
                                daysToExam={daysToExam}
                            />
                        </div>
                    )}
                </div>
            )}

            {/* TAB 2: AI Study Advisor */}
            {activeTab === STUDY_VIEW_MODE.ADVISOR && (
                <div>
                    {isAdvisorLoading ? (
                        <AgentDashboardSkeleton />
                    ) : isAdvisorError ? (
                        <ErrorState
                            title="Could not load AI advisor recommendations"
                            message={advisorError?.message || 'Unable to load study alerts and next actions.'}
                            onRetry={() => refetchAdvisor()}
                        />
                    ) : (
                        <div>
                            {/* Hero Card: Next Best Action (Utility Agent) */}
                            <AgentNextBestAction
                                courseId={courseId}
                                nextAction={nextBestAction}
                            />

                            {/* Reflex Alerts & Inactive Reminders Grid */}
                            <div className="row g-4 mb-4">
                                <div className="col-12 col-lg-6">
                                    <AgentAlertsList
                                        courseId={courseId}
                                        alerts={studyAlerts}
                                    />
                                </div>
                                <div className="col-12 col-lg-6">
                                    <AgentRemindersList
                                        courseId={courseId}
                                        reminders={topicReminders}
                                    />
                                </div>
                            </div>

                            {/* Revision Order (Greedy Best-First) */}
                            <AgentRevisionOrder
                                courseId={courseId}
                                revisionOrder={revisionOrder}
                            />
                        </div>
                    )}
                </div>
            )}

            {/* TAB 3: Merged Activity Timeline */}
            {activeTab === STUDY_VIEW_MODE.ACTIVITY && (
                <ActivityTimeline
                    activities={activityHistory}
                    isLoading={isActivityLoading}
                    isFetching={isActivityFetching}
                    isError={isActivityError}
                    error={activityError}
                    onRetry={() => refetchActivity()}
                    onRefresh={() => refetchActivity()}
                    onGoToSchedule={() => setActiveTab(STUDY_VIEW_MODE.SCHEDULE)}
                />
            )}

            {/* Regenerate Confirmation Dialog */}
            <ConfirmDialog
                show={showRegenerateConfirm}
                onHide={() => setShowRegenerateConfirm(false)}
                onConfirm={handleConfirmRegenerate}
                title="Regenerate Study Plan?"
                message="Generating a new study plan will archive your current schedule and recompute daily milestones based on your latest topic practice scores and exam date. Completed items in your current plan will be reset."
                confirmText="Generate New Plan"
                confirmVariant="primary"
                isLoading={generateMutation.isPending}
            />
        </div>
    );
}
