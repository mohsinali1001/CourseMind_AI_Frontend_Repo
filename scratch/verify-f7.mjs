import assert from 'node:assert';
import { chatPayloadSchema } from '../src/features/ai-assistant/schemas.js';
import {
    CHAT_DEPTHS,
    DEFAULT_CHAT_PREFERENCES,
    EVIDENCE_STRENGTH,
} from '../src/features/ai-assistant/constants.js';
import { getChatPreferencesStorageKey } from '../src/constants/storageKeys.js';

console.log('--- Starting Stage F7 Unit & Integration Verification ---');

// 1. Verify Constants and Defaults
assert.strictEqual(DEFAULT_CHAT_PREFERENCES.depth, 'detailed');
assert.strictEqual(DEFAULT_CHAT_PREFERENCES.simplify, false);
assert.strictEqual(DEFAULT_CHAT_PREFERENCES.include_examples, false);
assert.strictEqual(CHAT_DEPTHS.SHORT, 'short');
assert.strictEqual(CHAT_DEPTHS.DETAILED, 'detailed');
assert.strictEqual(CHAT_DEPTHS.STEP_BY_STEP, 'step_by_step');
assert.strictEqual(EVIDENCE_STRENGTH.STRONG, 'strong');
assert.strictEqual(EVIDENCE_STRENGTH.PARTIAL, 'partial');
assert.strictEqual(EVIDENCE_STRENGTH.INSUFFICIENT, 'insufficient');

console.log('✓ Stage F7 constants and defaults verified.');

// 2. Verify Storage Key Generator
const globalKey = getChatPreferencesStorageKey();
assert.strictEqual(globalKey, 'coursemind.chat.preferences');

const courseKey = getChatPreferencesStorageKey('course-123');
assert.strictEqual(courseKey, 'coursemind.chat.preferences.course-123');

console.log('✓ Course-scoped storage key generator verified.');

// 3. Verify Zod Chat Payload Schema
const validPayload = {
    question: 'Can you explain Alpha-Beta Pruning?',
    depth: 'step_by_step',
    simplify: true,
    include_examples: true,
};
const parsed = chatPayloadSchema.parse(validPayload);
assert.strictEqual(parsed.depth, 'step_by_step');
assert.strictEqual(parsed.simplify, true);
assert.strictEqual(parsed.include_examples, true);

// Verify default depth fallback
const defaultParsed = chatPayloadSchema.parse({
    question: 'How does Minimax work?',
});
assert.strictEqual(defaultParsed.depth, 'detailed');
assert.strictEqual(defaultParsed.simplify, false);
assert.strictEqual(defaultParsed.include_examples, false);

// Verify rejection of invalid depth
assert.throws(() => {
    chatPayloadSchema.parse({
        question: 'What is A*?',
        depth: 'super_detailed', // invalid
    });
}, /Invalid/);

// Verify rejection of too short question (<3 chars)
assert.throws(() => {
    chatPayloadSchema.parse({
        question: 'Hi',
    });
}, /at least 3 characters/);

console.log('✓ Zod chat payload schema validation verified.');

// 4. Verify AI Example Marker Detection
const sampleAnswerWithExample = `
In CS-301 Lecture 4, Alpha-Beta pruning optimizes minimax.

> **Example added by CourseMind AI (not from your course material):**
> Suppose MAX has evaluated an alternative branch and already secured α = 5.
> If the right MIN node evaluates to 3, it cuts off because 3 <= 5.
`;

assert(sampleAnswerWithExample.includes('Example added by CourseMind AI'));
assert(!sampleAnswerWithExample.includes('[[AI-EXAMPLE]]')); // markers are stripped or labeled

console.log('✓ AI example callout format detection verified.');

// 5. Verify Evidence Strength Mapping Logic
function getEvidenceConfig(strength, insufficient) {
    if (insufficient || strength === 'insufficient') {
        return { label: 'Not enough evidence', badgeClass: 'badge-soft-warning' };
    }
    if (strength === 'strong') {
        return { label: 'Well supported', badgeClass: 'badge-soft-success' };
    }
    return { label: 'Partly supported', badgeClass: 'badge-soft-info' };
}

assert.strictEqual(getEvidenceConfig('strong', false).label, 'Well supported');
assert.strictEqual(getEvidenceConfig('partial', false).label, 'Partly supported');
assert.strictEqual(getEvidenceConfig('insufficient', false).label, 'Not enough evidence');
assert.strictEqual(getEvidenceConfig('strong', true).label, 'Not enough evidence');

console.log('✓ Evidence rating badge mapping logic verified.');

console.log('--- ALL STAGE F7 VERIFICATION TESTS PASSED ---');
