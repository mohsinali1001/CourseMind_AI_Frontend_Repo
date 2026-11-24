/**
 * Normalizes stored message sources from the backend chat history format
 * to the live chat response shape expected by ChatSourceCard and ChatSourceList.
 *
 * Stored backend source shape:
 *   { document_id, page_number, source_rank, excerpt }
 *
 * Live chat source shape:
 *   { rank, document_id, document_title, page_start, page_end, similarity, excerpt }
 *
 * @param {Array<object>} sources - Raw source records from stored message
 * @param {Record<string, string> | ((docId: string) => string)} [docMap] - Document title lookup map or resolver function
 * @returns {Array<object>} Normalized source objects matching live chat shape
 */
export function normalizeChatSources(sources = [], docMap = {}) {
    if (!Array.isArray(sources)) return [];

    return sources.map((source, index) => {
        const documentId = source.document_id;
        let documentTitle = 'Document';

        if (typeof docMap === 'function') {
            documentTitle = docMap(documentId) || source.document_title || 'Document';
        } else if (docMap && typeof docMap === 'object') {
            documentTitle = docMap[documentId] || source.document_title || 'Document';
        } else if (source.document_title) {
            documentTitle = source.document_title;
        }

        const pageNum = source.page_number ?? source.page_start ?? null;

        return {
            rank: source.source_rank ?? source.rank ?? index + 1,
            document_id: documentId,
            document_title: documentTitle,
            page_start: pageNum,
            page_end: source.page_end ?? pageNum,
            similarity: source.similarity ?? null,
            excerpt: source.excerpt || '',
        };
    });
}

/**
 * Normalizes a stored message from GET /courses/:id/ai/chat/sessions/:sessionId
 * into the internal message representation used by useChatSession and ChatMessageList.
 *
 * @param {object} storedMsg - Stored message from backend
 * @param {Record<string, string> | ((docId: string) => string)} [docMap] - Document title lookup map or resolver
 * @returns {object} Normalized message object
 */
export function normalizeStoredMessage(storedMsg, docMap = {}) {
    if (!storedMsg) return null;

    if (storedMsg.role === 'user') {
        return {
            id: storedMsg.id,
            role: 'user',
            content: storedMsg.content,
            timestamp: storedMsg.created_at || new Date().toISOString(),
        };
    }

    const hasInsufficientEvidence = Boolean(storedMsg.insufficient_evidence);
    const evidenceStrength =
        storedMsg.evidence_strength ||
        (hasInsufficientEvidence ? 'insufficient' : 'strong');

    return {
        id: storedMsg.id,
        role: 'assistant',
        content: storedMsg.content,
        timestamp: storedMsg.created_at || new Date().toISOString(),
        depth: storedMsg.depth_mode || 'detailed',
        simplified: false,
        include_examples: false,
        evidence_strength: evidenceStrength,
        insufficient_evidence: hasInsufficientEvidence,
        contains_ai_examples: false,
        ai_examples: [],
        sources: normalizeChatSources(storedMsg.sources || [], docMap),
        rating: null,
    };
}

export default normalizeChatSources;
