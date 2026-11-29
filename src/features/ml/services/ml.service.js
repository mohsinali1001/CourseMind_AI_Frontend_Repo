import { apiClient, unwrap } from '@/services/apiClient';
import { ML_TRAIN_TIMEOUT_MS } from '../constants';

/**
 * ML Service — Axios calls only for the 12 Node backend ML endpoints.
 */
export const mlService = {
    async getTopicClassifierStatus(courseId) {
        return unwrap(await apiClient.get(`/courses/${courseId}/ml/status`));
    },

    async trainTopicClassifier(courseId, payload = {}) {
        return unwrap(
            await apiClient.post(`/courses/${courseId}/ml/topic-classifier/train`, payload, {
                timeout: ML_TRAIN_TIMEOUT_MS,
            }),
        );
    },

    async classifyQuestions(courseId, payload = {}) {
        return unwrap(await apiClient.post(`/courses/${courseId}/ml/classify-questions`, payload));
    },

    async getDifficultyStatus(courseId) {
        return unwrap(await apiClient.get(`/courses/${courseId}/ml/difficulty/status`));
    },

    async trainDifficultyModel(courseId, payload = {}) {
        return unwrap(
            await apiClient.post(`/courses/${courseId}/ml/difficulty/train`, payload, {
                timeout: ML_TRAIN_TIMEOUT_MS,
            }),
        );
    },

    async predictDifficulty(courseId, payload = {}) {
        return unwrap(await apiClient.post(`/courses/${courseId}/ml/difficulty/predict`, payload));
    },

    async getStudentReadiness(courseId, params = {}) {
        return unwrap(await apiClient.get(`/courses/${courseId}/ml/readiness`, { params }));
    },

    async getLearningPatterns(courseId) {
        return unwrap(await apiClient.get(`/courses/${courseId}/ml/learning-patterns`));
    },

    async getPatternsStatus() {
        return unwrap(await apiClient.get('/ml/patterns/status'));
    },

    async trainPatternsModel(payload = {}) {
        return unwrap(
            await apiClient.post('/ml/patterns/train', payload, {
                timeout: ML_TRAIN_TIMEOUT_MS,
            }),
        );
    },

    async getPerformanceStatus() {
        return unwrap(await apiClient.get('/admin/ml/performance/status'));
    },

    async trainPerformanceModel(payload = {}) {
        return unwrap(
            await apiClient.post('/admin/ml/performance/train', payload, {
                timeout: ML_TRAIN_TIMEOUT_MS,
            }),
        );
    },
};

export default mlService;
