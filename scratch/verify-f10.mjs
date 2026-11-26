import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
    PRACTICE_MODES,
    MAX_PAST_PAPER_LIMIT,
    BRANCH_DEFAULT_PER_TOPIC,
    BRANCH_DEFAULT_TOTAL,
} from '../src/features/practice/constants.js';

import {
    startPastPaperSessionSchema,
    submitPastPaperAttemptSchema,
    branchPracticeFormSchema,
} from '../src/features/practice/schemas.js';

import { practiceKeys } from '../src/features/practice/hooks/practiceKeys.js';

console.log('=== Stage F10 Verification Suite: Past-Paper & Branch Practice ===');

const validUuid1 = '123e4567-e89b-42d3-a456-426614174001';
const validUuid2 = '123e4567-e89b-42d3-a456-426614174002';

// 1. Constants
assert.equal(PRACTICE_MODES.GENERATED, 'generated');
assert.equal(PRACTICE_MODES.PAST_PAPER, 'past-paper');
assert.equal(PRACTICE_MODES.BRANCH, 'branch');
assert.equal(MAX_PAST_PAPER_LIMIT, 100);
assert.equal(BRANCH_DEFAULT_PER_TOPIC, 5);
assert.equal(BRANCH_DEFAULT_TOTAL, 50);
console.log('✔ Stage F10 constants passed.');

// 2. startPastPaperSessionSchema
assert.ok(
    startPastPaperSessionSchema.safeParse({
        question_ids: [validUuid1, validUuid2],
        topic_id: null,
    }).success
);
assert.equal(
    startPastPaperSessionSchema.safeParse({
        question_ids: [validUuid1, validUuid1],
    }).success,
    false,
    'Should reject duplicate past-paper IDs'
);
assert.equal(
    startPastPaperSessionSchema.safeParse({
        question_ids: [],
    }).success,
    false,
    'Should reject empty past-paper IDs'
);
console.log('✔ startPastPaperSessionSchema passed.');

// 3. submitPastPaperAttemptSchema
assert.ok(
    submitPastPaperAttemptSchema.safeParse({
        question_id: validUuid1,
        response_text: 'Bellman optimality equation...',
        response_time_seconds: 32,
    }).success
);
assert.equal(
    submitPastPaperAttemptSchema.safeParse({
        question_id: validUuid1,
        response_text: '   ',
    }).success,
    false,
    'Should reject whitespace-only response_text'
);
console.log('✔ submitPastPaperAttemptSchema passed.');

// 4. branchPracticeFormSchema
assert.ok(
    branchPracticeFormSchema.safeParse({
        topic_id: validUuid1,
        max_questions_per_topic: 5,
        max_total_questions: 50,
    }).success
);
assert.equal(
    branchPracticeFormSchema.safeParse({
        topic_id: validUuid1,
        max_questions_per_topic: 21,
        max_total_questions: 50,
    }).success,
    false,
    'Should reject max_questions_per_topic > 20'
);
assert.equal(
    branchPracticeFormSchema.safeParse({
        topic_id: validUuid1,
        max_questions_per_topic: 5,
        max_total_questions: 51,
    }).success,
    false,
    'Should reject max_total_questions > 50'
);
console.log('✔ branchPracticeFormSchema passed.');

// 5. Query keys
assert.deepEqual(practiceKeys.pastPaperQuestions('c-1', 't-1'), [
    'practice',
    'course',
    'c-1',
    'past-paper-questions',
    't-1',
]);
assert.deepEqual(practiceKeys.pastPaperQuestions('c-1', null), [
    'practice',
    'course',
    'c-1',
    'past-paper-questions',
    'all',
]);
console.log('✔ practiceKeys.pastPaperQuestions passed.');

// 6. Service endpoints in source
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const servicePath = path.resolve(__dirname, '../src/features/practice/services/practice.service.js');
const serviceSrc = fs.readFileSync(servicePath, 'utf8');

assert.ok(serviceSrc.includes('/courses/${courseId}/ai/practice/past-paper/questions'));
assert.ok(serviceSrc.includes('/courses/${courseId}/ai/practice/past-paper/sessions'));
assert.ok(serviceSrc.includes('/courses/${courseId}/ai/practice/past-paper/sessions/${sessionId}/attempts'));
assert.ok(serviceSrc.includes('/courses/${courseId}/ai/practice/topics/${topicId}/branch-session'));
console.log('✔ practiceService Stage F10 endpoints confirmed.');

// 7. Required files exist
const requiredFiles = [
    '../src/features/practice/hooks/usePastPaperQuestions.js',
    '../src/features/practice/hooks/useStartPastPaperSession.js',
    '../src/features/practice/hooks/useSubmitPastPaperAttempt.js',
    '../src/features/practice/hooks/useStartBranchSession.js',
    '../src/features/practice/components/PastPaperPracticeList.jsx',
    '../src/features/practice/components/PastPaperAnswerCard.jsx',
    '../src/features/practice/components/BranchCoveragePanel.jsx',
    '../src/features/practice/components/BranchPracticeSetup.jsx',
];
for (const rel of requiredFiles) {
    assert.ok(fs.existsSync(path.resolve(__dirname, rel)), `Missing file: ${rel}`);
}
console.log('✔ All Stage F10 files exist on disk.');

console.log('\n🎉 ALL STAGE F10 VERIFICATION CHECKS PASSED!');
