import React from 'react';

/**
 * Parses inline formatting:
 * - Citation markers like [1], [2] -> interactive buttons
 * - Inline code `code` -> <code>
 * - Bold text **bold** -> <strong>
 *
 * @param {string} text
 * @param {(rank: number) => void} [onCitationClick]
 * @returns {React.ReactNode[]}
 */
export function renderInlineFormattedText(text, onCitationClick) {
    if (!text) return null;

    // Pattern for citations [1], inline code `...`, and bold **...**
    const tokenRegex = /(\[\s*\d+\s*\])|(`[^`]+`)|(\*\*[^*]+\*\*)/g;

    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = tokenRegex.exec(text)) !== null) {
        if (match.index > lastIndex) {
            parts.push(text.slice(lastIndex, match.index));
        }

        const token = match[0];

        if (token.startsWith('[') && token.endsWith(']')) {
            const numStr = token.replace(/\D/g, '');
            const rank = parseInt(numStr, 10);

            if (!Number.isNaN(rank)) {
                parts.push(
                    <button
                        key={`cite-${match.index}-${rank}`}
                        type="button"
                        className="citation-tag badge rounded-pill mx-1"
                        onClick={() => onCitationClick?.(rank)}
                        title={`View source [${rank}]`}
                        aria-label={`Source citation ${rank}`}
                    >
                        [{rank}]
                    </button>
                );
            } else {
                parts.push(token);
            }
        } else if (token.startsWith('`') && token.endsWith('`')) {
            const codeContent = token.slice(1, -1);
            parts.push(
                <code key={`code-${match.index}`} className="chat-inline-code">
                    {codeContent}
                </code>
            );
        } else if (token.startsWith('**') && token.endsWith('**')) {
            const boldContent = token.slice(2, -2);
            parts.push(
                <strong key={`bold-${match.index}`} className="fw-semibold text-dark">
                    {boldContent}
                </strong>
            );
        }

        lastIndex = match.index + token.length;
    }

    if (lastIndex < text.length) {
        parts.push(text.slice(lastIndex));
    }

    return parts;
}

/**
 * Formats multi-line assistant chat messages safely into React elements.
 * Handles paragraphs, lists, fenced code blocks, and AI-generated example callouts.
 *
 * @param {string} content
 * @param {(rank: number) => void} [onCitationClick]
 * @returns {React.ReactNode}
 */
export function formatChatMessage(content, onCitationClick) {
    if (!content) return null;

    // Check for fenced code blocks ``` ... ```
    const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
    const blocks = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
        if (match.index > lastIndex) {
            blocks.push({
                type: 'text',
                content: content.slice(lastIndex, match.index),
            });
        }

        blocks.push({
            type: 'code',
            language: match[1] || 'text',
            code: match[2].trim(),
        });

        lastIndex = match.index + match[0].length;
    }

    if (lastIndex < content.length) {
        blocks.push({
            type: 'text',
            content: content.slice(lastIndex),
        });
    }

    return (
        <div className="chat-message-formatted">
            {blocks.map((block, bIdx) => {
                if (block.type === 'code') {
                    return (
                        <div key={`code-block-${bIdx}`} className="chat-code-wrapper my-2.5">
                            {block.language && block.language !== 'text' && (
                                <div className="chat-code-header text-2xs text-muted px-3 py-1 bg-light border-bottom">
                                    {block.language}
                                </div>
                            )}
                            <pre className="p-3 mb-0 bg-light rounded-2 font-monospace text-xs overflow-x-auto">
                                <code>{block.code}</code>
                            </pre>
                        </div>
                    );
                }

                // Process regular text blocks into paragraphs, lists, and callout blocks
                const paragraphs = block.content.split(/\n\s*\n/);

                return (
                    <React.Fragment key={`text-block-${bIdx}`}>
                        {paragraphs.map((para, pIdx) => {
                            const trimmedPara = para.trim();
                            if (!trimmedPara) return null;

                            const lines = trimmedPara.split('\n').map((l) => l.trim());

                            // 1. Check for AI-Generated Example Callout Card
                            const isAiExample =
                                trimmedPara.includes('Example added by CourseMind AI') ||
                                trimmedPara.includes('[[AI-EXAMPLE]]');

                            if (isAiExample) {
                                const cleanLines = lines
                                    .map((l) =>
                                        l
                                            .replace(/^>\s*/, '')
                                            .replace(/\[\[\/?AI-EXAMPLE\]\]/g, '')
                                            .replace(/\*\*Example added by CourseMind AI.*?\*\*:\s*/g, '')
                                    )
                                    .filter((l) => !l.includes('Example added by CourseMind AI') && l.trim().length > 0);

                                return (
                                    <div
                                        key={`ai-example-${pIdx}`}
                                        className="chat-ai-example-callout my-3 p-3.5 rounded-3 border"
                                        style={{ backgroundColor: '#f8f9fe', borderColor: '#e0e4f6' }}
                                    >
                                        <div className="d-flex align-items-center gap-1.5 fw-bold text-primary text-xs mb-2">
                                            <i className="bi bi-stars" aria-hidden="true" />
                                            <span>Example added by CourseMind AI (not from your course material)</span>
                                        </div>
                                        <div className="text-secondary text-xs" style={{ lineHeight: 1.6 }}>
                                            {cleanLines.map((cLine, cIdx) => (
                                                <p key={`cl-${cIdx}`} className="mb-1.5 last-mb-0">
                                                    {renderInlineFormattedText(cLine, onCitationClick)}
                                                </p>
                                            ))}
                                        </div>
                                    </div>
                                );
                            }

                            // 2. Check if lines form an unordered list
                            const isBulletList = lines.length > 1 && lines.every((l) => /^[-*]\s+/.test(l));
                            if (isBulletList) {
                                return (
                                    <ul key={`ul-${pIdx}`} className="chat-list ps-3 my-2 text-sm">
                                        {lines.map((l, lIdx) => (
                                            <li key={`li-${lIdx}`} className="mb-1">
                                                {renderInlineFormattedText(
                                                    l.replace(/^[-*]\s+/, ''),
                                                    onCitationClick
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                );
                            }

                            // 3. Check if lines form an ordered list
                            const isNumberedList = lines.length > 1 && lines.every((l) => /^\d+\.\s+/.test(l));
                            if (isNumberedList) {
                                return (
                                    <ol key={`ol-${pIdx}`} className="chat-list ps-3 my-2 text-sm">
                                        {lines.map((l, lIdx) => (
                                            <li key={`oli-${lIdx}`} className="mb-1">
                                                {renderInlineFormattedText(
                                                    l.replace(/^\d+\.\s+/, ''),
                                                    onCitationClick
                                                )}
                                            </li>
                                        ))}
                                    </ol>
                                );
                            }

                            // 4. Standard Blockquote (non-example)
                            const isBlockquote = lines.length > 0 && lines.every((l) => /^>\s*/.test(l));
                            if (isBlockquote) {
                                const quoteContent = lines.map((l) => l.replace(/^>\s*/, '')).join(' ');
                                return (
                                    <blockquote
                                        key={`quote-${pIdx}`}
                                        className="border-start border-3 border-primary-subtle ps-3 my-2 text-secondary text-sm fst-italic"
                                    >
                                        {renderInlineFormattedText(quoteContent, onCitationClick)}
                                    </blockquote>
                                );
                            }

                            // 5. Regular paragraph
                            return (
                                <p key={`p-${pIdx}`} className="chat-para mb-2 text-sm leading-relaxed">
                                    {renderInlineFormattedText(trimmedPara, onCitationClick)}
                                </p>
                            );
                        })}
                    </React.Fragment>
                );
            })}
        </div>
    );
}

export default formatChatMessage;
