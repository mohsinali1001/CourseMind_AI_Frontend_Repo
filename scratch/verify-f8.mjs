import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chatKeys } from '../src/features/ai-assistant/hooks/chatKeys.js';
import { normalizeChatSources, normalizeStoredMessage } from '../src/features/ai-assistant/utils/normalizeChatSources.js';

console.log('=== Stage F8 Verification Suite: Chat History and Resume ===');

// 1. Verify Query Key Factory
console.log('\n1. Testing chatKeys factory...');
assert.deepEqual(chatKeys.all, ['chat']);
assert.deepEqual(chatKeys.course('c-101'), ['chat', 'course', 'c-101']);
assert.deepEqual(chatKeys.sessions('c-101'), ['chat', 'course', 'c-101', 'sessions']);
assert.deepEqual(chatKeys.sessionDetail('c-101', 's-99'), [
    'chat',
    'course',
    'c-101',
    'sessions',
    'detail',
    's-99',
]);
assert.deepEqual(chatKeys.session('c-101', 's-99'), [
    'chat',
    'course',
    'c-101',
    'session',
    's-99',
]);
console.log('✔ chatKeys factory passed all assertions.');

// 2. Testing normalizeChatSources with stored backend records
console.log('\n2. Testing normalizeChatSources...');
const rawStoredSources = [
    {
        document_id: 'doc-alpha',
        page_number: 6,
        source_rank: 1,
        excerpt: 'Alpha-Beta pruning removes irrelevant minimax subtrees.',
    },
    {
        document_id: 'doc-beta',
        page_number: 165,
        source_rank: 2,
        excerpt: 'Search algorithm heuristics and admissible evaluations.',
    },
    {
        document_id: 'doc-unknown',
        page_number: 42,
        source_rank: 3,
        excerpt: 'General lecture overview.',
    },
];

const docMap = {
    'doc-alpha': 'CS301_Syllabus.pdf',
    'doc-beta': 'Russell_Norvig_Part1.pdf',
};

const normalizedSources = normalizeChatSources(rawStoredSources, docMap);

assert.equal(normalizedSources.length, 3);
assert.deepEqual(normalizedSources[0], {
    rank: 1,
    document_id: 'doc-alpha',
    document_title: 'CS301_Syllabus.pdf',
    page_start: 6,
    page_end: 6,
    similarity: null,
    excerpt: 'Alpha-Beta pruning removes irrelevant minimax subtrees.',
});

assert.deepEqual(normalizedSources[1], {
    rank: 2,
    document_id: 'doc-beta',
    document_title: 'Russell_Norvig_Part1.pdf',
    page_start: 165,
    page_end: 165,
    similarity: null,
    excerpt: 'Search algorithm heuristics and admissible evaluations.',
});

// Unknown document falls back to 'Document'
assert.equal(normalizedSources[2].document_title, 'Document');
assert.equal(normalizedSources[2].rank, 3);
assert.equal(normalizedSources[2].page_start, 42);
assert.equal(normalizedSources[2].page_end, 42);

// Handles empty or non-array inputs cleanly
assert.deepEqual(normalizeChatSources(null), []);
assert.deepEqual(normalizeChatSources([]), []);
assert.deepEqual(normalizeChatSources(undefined), []);

// Test resolver function docMap
const funcDocMap = (id) => (id === 'doc-alpha' ? 'Resolved Via Func.pdf' : null);
const resolvedViaFunc = normalizeChatSources([rawStoredSources[0]], funcDocMap);
assert.equal(resolvedViaFunc[0].document_title, 'Resolved Via Func.pdf');
console.log('✔ normalizeChatSources passed all assertions.');

// 3. Testing normalizeStoredMessage for user and assistant messages
console.log('\n3. Testing normalizeStoredMessage...');

// User message
const storedUserMsg = {
    id: 'msg-u1',
    session_id: 'sess-1',
    user_id: 'usr-1',
    role: 'user',
    content: 'Can you explain Alpha-Beta Pruning?',
    created_at: '2026-10-21T10:42:00.000Z',
};

const normUser = normalizeStoredMessage(storedUserMsg, docMap);
assert.equal(normUser.id, 'msg-u1');
assert.equal(normUser.role, 'user');
assert.equal(normUser.content, 'Can you explain Alpha-Beta Pruning?');
assert.equal(normUser.timestamp, '2026-10-21T10:42:00.000Z');

// Assistant message with sources
const storedAsstMsg = {
    id: 'msg-a1',
    session_id: 'sess-1',
    user_id: 'usr-1',
    role: 'assistant',
    content: 'In CS-301 Lecture 4, adversarial search is framed through minimax trees...',
    model_name: 'gemini-2.0-flash',
    insufficient_evidence: false,
    depth_mode: 'detailed',
    evidence_strength: 'strong',
    created_at: '2026-10-21T10:42:05.000Z',
    sources: rawStoredSources.slice(0, 2),
};

const normAsst = normalizeStoredMessage(storedAsstMsg, docMap);
assert.equal(normAsst.id, 'msg-a1');
assert.equal(normAsst.role, 'assistant');
assert.equal(normAsst.depth, 'detailed');
assert.equal(normAsst.evidence_strength, 'strong');
assert.equal(normAsst.insufficient_evidence, false);
assert.equal(normAsst.contains_ai_examples, false);
assert.equal(normAsst.sources.length, 2);
assert.equal(normAsst.sources[0].document_title, 'CS301_Syllabus.pdf');

// Assistant message with insufficient evidence
const storedInsufficientMsg = {
    id: 'msg-a2',
    session_id: 'sess-1',
    user_id: 'usr-1',
    role: 'assistant',
    content: 'Not enough course material to answer.',
    insufficient_evidence: true,
    evidence_strength: null,
    sources: [],
};

const normInsufficient = normalizeStoredMessage(storedInsufficientMsg, docMap);
assert.equal(normInsufficient.insufficient_evidence, true);
assert.equal(normInsufficient.evidence_strength, 'insufficient');
assert.deepEqual(normInsufficient.sources, []);
console.log('✔ normalizeStoredMessage passed all assertions.');

// 4. Verify chatService source file contains endpoints
console.log('\n4. Verifying chatService endpoints in source...');
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const chatServicePath = path.resolve(__dirname, '../src/features/ai-assistant/services/chat.service.js');
const chatServiceSource = fs.readFileSync(chatServicePath, 'utf8');

assert.ok(chatServiceSource.includes('async listSessions(courseId)'), 'chatService.listSessions missing');
assert.ok(chatServiceSource.includes('/courses/${courseId}/ai/chat/sessions'), 'sessions endpoint missing');
assert.ok(chatServiceSource.includes('async getSession(courseId, sessionId)'), 'chatService.getSession missing');
assert.ok(chatServiceSource.includes('/courses/${courseId}/ai/chat/sessions/${sessionId}'), 'session detail endpoint missing');
console.log('✔ chatService endpoints confirmed in source.');

// 5. Verify Component and Hook files exist
console.log('\n5. Verifying component and hook files exist...');
const filesToCheck = [
    '../src/features/ai-assistant/hooks/useChatSessions.js',
    '../src/features/ai-assistant/hooks/useChatSessionDetail.js',
    '../src/features/ai-assistant/components/ChatSessionItem.jsx',
    '../src/features/ai-assistant/components/ChatSessionList.jsx',
];

for (const rel of filesToCheck) {
    const fullPath = path.resolve(__dirname, rel);
    assert.ok(fs.existsSync(fullPath), `File missing: ${rel}`);
}
console.log('✔ All required Stage F8 components and hooks exist on disk.');

console.log('\n======================================================');
console.log('🎉 ALL STAGE F8 VERIFICATION CHECKS PASSED SUCCESSFULLY!');
console.log('======================================================');
