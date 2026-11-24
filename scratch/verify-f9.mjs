import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
    DIFFICULTY,
    QUESTION_TYPES,
    QUESTION_TYPE_OPTIONS,
    QUESTION_TYPE_LABELS,
    QUESTION_TYPE_SHORT_LABELS,
    MAX_WRITTEN_ANSWER_LENGTH,
} from '../src/features/practice/constants.js';

import {
    generateQuestionsFormSchema,
    submitFormatAttemptSchema,
    writtenAnswerSchema,
} from '../src/features/practice/schemas.js';

import { practiceKeys } from '../src/features/practice/hooks/practiceKeys.js';

console.log('=== Stage F9 Verification Suite: Format-Aware Practice ===');

// 1. Verify Constants
console.log('\n1. Testing practice constants...');
assert.equal(QUESTION_TYPES.MCQ, 'mcq');
assert.equal(QUESTION_TYPES.TRUE_FALSE, 'true_false');
assert.equal(QUESTION_TYPES.SHORT_ANSWER, 'short_answer');
assert.equal(QUESTION_TYPES.LONG_ANSWER, 'long_answer');
assert.equal(QUESTION_TYPE_OPTIONS.length, 4);

assert.equal(QUESTION_TYPE_LABELS[QUESTION_TYPES.MCQ], 'Multiple Choice');
assert.equal(QUESTION_TYPE_LABELS[QUESTION_TYPES.TRUE_FALSE], 'True / False');
assert.equal(QUESTION_TYPE_LABELS[QUESTION_TYPES.SHORT_ANSWER], 'Short Answer');
assert.equal(QUESTION_TYPE_LABELS[QUESTION_TYPES.LONG_ANSWER], 'Long Answer');

assert.equal(QUESTION_TYPE_SHORT_LABELS[QUESTION_TYPES.MCQ], 'MCQ');
assert.equal(QUESTION_TYPE_SHORT_LABELS[QUESTION_TYPES.TRUE_FALSE], 'True/False');
assert.equal(QUESTION_TYPE_SHORT_LABELS[QUESTION_TYPES.SHORT_ANSWER], 'Short Answer');
assert.equal(QUESTION_TYPE_SHORT_LABELS[QUESTION_TYPES.LONG_ANSWER], 'Long Answer');

assert.equal(MAX_WRITTEN_ANSWER_LENGTH, 20_000);
console.log('✔ Constants passed all assertions.');

// 2. Testing Zod Schemas
console.log('\n2. Testing generateQuestionsFormSchema...');
const validUuid1 = '123e4567-e89b-42d3-a456-426614174001';
const validUuid2 = '123e4567-e89b-42d3-a456-426614174002';
const validUuid3 = '123e4567-e89b-42d3-a456-426614174003';

// Verify all 4 types parse
for (const type of Object.values(QUESTION_TYPES)) {
    const validPayload = {
        topic_id: validUuid1,
        document_id: validUuid2,
        question_type: type,
        number_of_questions: 5,
        difficulty: DIFFICULTY.MEDIUM,
    };
    const parsed = generateQuestionsFormSchema.safeParse(validPayload);
    assert.ok(parsed.success, `Failed to parse valid question type: ${type}`);
}

// Invalid question type
const invalidType = generateQuestionsFormSchema.safeParse({
    topic_id: validUuid1,
    document_id: validUuid2,
    question_type: 'fill_in_the_blank',
    number_of_questions: 5,
    difficulty: DIFFICULTY.MEDIUM,
});
assert.equal(invalidType.success, false, 'Should reject invalid question type');

// Question count bounds (1 to 20)
assert.equal(
    generateQuestionsFormSchema.safeParse({
        topic_id: validUuid1,
        document_id: validUuid2,
        question_type: QUESTION_TYPES.MCQ,
        number_of_questions: 0,
        difficulty: DIFFICULTY.MEDIUM,
    }).success,
    false,
    'Should reject 0 questions'
);

assert.equal(
    generateQuestionsFormSchema.safeParse({
        topic_id: validUuid1,
        document_id: validUuid2,
        question_type: QUESTION_TYPES.MCQ,
        number_of_questions: 21,
        difficulty: DIFFICULTY.MEDIUM,
    }).success,
    false,
    'Should reject >20 questions'
);

console.log('✔ generateQuestionsFormSchema passed all assertions.');

// 3. Testing submitFormatAttemptSchema
console.log('\n3. Testing submitFormatAttemptSchema...');

// Objective format (selected_option_id provided, no response_text)
const validObjectiveAttempt = {
    question_id: validUuid1,
    selected_option_id: validUuid2,
    response_time_seconds: 14,
};
assert.ok(submitFormatAttemptSchema.safeParse(validObjectiveAttempt).success);

// Written format (response_text provided, no selected_option_id)
const validWrittenAttempt = {
    question_id: validUuid1,
    response_text: 'Alpha-Beta pruning removes subtrees that cannot influence the final minimax decision.',
    response_time_seconds: 45,
};
assert.ok(submitFormatAttemptSchema.safeParse(validWrittenAttempt).success);

// Mutual exclusion: both provided should fail
const bothProvided = {
    question_id: validUuid1,
    selected_option_id: validUuid2,
    response_text: 'Should not allow both.',
};
assert.equal(submitFormatAttemptSchema.safeParse(bothProvided).success, false);

// Mutual exclusion: neither provided should fail
const neitherProvided = {
    question_id: validUuid1,
};
assert.equal(submitFormatAttemptSchema.safeParse(neitherProvided).success, false);

console.log('✔ submitFormatAttemptSchema passed all assertions.');

// 4. Testing writtenAnswerSchema
console.log('\n4. Testing writtenAnswerSchema...');
assert.equal(writtenAnswerSchema.safeParse({ response_text: '' }).success, false);
assert.equal(writtenAnswerSchema.safeParse({ response_text: '   ' }).success, false);
assert.ok(writtenAnswerSchema.safeParse({ response_text: 'Valid answer.' }).success);
assert.equal(
    writtenAnswerSchema.safeParse({ response_text: 'a'.repeat(20_001) }).success,
    false,
    'Should reject >20,000 characters'
);
console.log('✔ writtenAnswerSchema passed all assertions.');

// 5. Testing practiceKeys factory
console.log('\n5. Testing practiceKeys factory...');
assert.deepEqual(practiceKeys.all, ['practice']);
assert.deepEqual(practiceKeys.course('c-101'), ['practice', 'course', 'c-101']);
assert.deepEqual(practiceKeys.questions('c-101', 't-1'), ['practice', 'course', 'c-101', 'questions', 't-1']);
assert.deepEqual(practiceKeys.session('c-101', 's-99'), ['practice', 'course', 'c-101', 'session', 's-99']);
assert.deepEqual(practiceKeys.report('c-101', 's-99'), ['practice', 'course', 'c-101', 'report', 's-99']);
console.log('✔ practiceKeys factory passed all assertions.');

// 6. Verify practiceService endpoints in source
console.log('\n6. Verifying practiceService source endpoints...');
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const practiceServicePath = path.resolve(__dirname, '../src/features/practice/services/practice.service.js');
const practiceServiceSource = fs.readFileSync(practiceServicePath, 'utf8');

assert.ok(
    practiceServiceSource.includes('generateFormatQuestions(courseId, payload)'),
    'generateFormatQuestions method missing'
);
assert.ok(
    practiceServiceSource.includes('/courses/${courseId}/ai/practice/formats/generate'),
    'format generate endpoint missing'
);
assert.ok(
    practiceServiceSource.includes('startFormatSession(courseId, payload)'),
    'startFormatSession method missing'
);
assert.ok(
    practiceServiceSource.includes('/courses/${courseId}/ai/practice/formats/sessions'),
    'format sessions endpoint missing'
);
assert.ok(
    practiceServiceSource.includes('submitFormatAttempt(courseId, sessionId, payload)'),
    'submitFormatAttempt method missing'
);
assert.ok(
    practiceServiceSource.includes('/courses/${courseId}/ai/practice/formats/sessions/${sessionId}/attempts'),
    'format attempts endpoint missing'
);
assert.ok(
    practiceServiceSource.includes('getSessionReport(courseId, sessionId)'),
    'getSessionReport method missing'
);
assert.ok(
    practiceServiceSource.includes('/courses/${courseId}/ai/practice/sessions/${sessionId}/report'),
    'session report endpoint missing'
);
console.log('✔ practiceService endpoints confirmed in source.');

// 7. Verify Component and Hook files exist
console.log('\n7. Verifying Stage F9 component and hook files exist on disk...');
const filesToCheck = [
    '../src/features/practice/constants.js',
    '../src/features/practice/schemas.js',
    '../src/features/practice/services/practice.service.js',
    '../src/features/practice/hooks/practiceKeys.js',
    '../src/features/practice/hooks/useGenerateFormatQuestions.js',
    '../src/features/practice/hooks/useSubmitFormatAttempt.js',
    '../src/features/practice/hooks/usePracticeSessionState.js',
    '../src/features/practice/components/WrittenAnswerInput.jsx',
    '../src/features/practice/components/ModelAnswerPanel.jsx',
    '../src/features/practice/components/PracticeSetupForm.jsx',
    '../src/features/practice/components/PracticeQuestionCard.jsx',
    '../src/features/practice/components/PracticeQuestionBank.jsx',
    '../src/features/practice/components/PracticeSessionRunner.jsx',
    '../src/features/practice/components/PracticeSessionResults.jsx',
    '../src/features/practice/pages/PracticePage.jsx',
];

for (const rel of filesToCheck) {
    const fullPath = path.resolve(__dirname, rel);
    assert.ok(fs.existsSync(fullPath), `Required file missing: ${rel}`);
}
console.log('✔ All required Stage F9 components, hooks, and services exist on disk.');

console.log('\n======================================================');
console.log('🎉 ALL STAGE F9 VERIFICATION CHECKS PASSED SUCCESSFULLY!');
console.log('======================================================');
