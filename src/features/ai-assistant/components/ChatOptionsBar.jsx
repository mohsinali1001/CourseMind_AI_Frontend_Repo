import { useEffect, useRef, useState } from 'react';
import { CHAT_DEPTH_OPTIONS } from '../constants';

/**
 * ChatOptionsBar - Compact top toolbar inside the unified bottom composer dock.
 * Controls: Answer Depth (Short, Detailed, Step by step), Simplify, and Include examples.
 * Displays a brief inline checkmark when preferences change instead of a permanent extra text row.
 */
export default function ChatOptionsBar({
    preferences,
    onPreferenceChange,
    disabled = false,
}) {
    const { depth, simplify, include_examples: includeExamples } = preferences;
    const [justSaved, setJustSaved] = useState(false);
    const timerRef = useRef(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    const handleChange = (key, val) => {
        onPreferenceChange(key, val);
        setJustSaved(true);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setJustSaved(false), 1500);
    };

    return (
        <div className="chat-options-strip">
            {/* Left: Answer Depth Segmented Control */}
            <div className="d-flex align-items-center gap-2 flex-wrap">
                <span
                    className="fw-semibold"
                    style={{ fontSize: '12px', color: '#626a80' }}
                >
                    Depth:
                </span>
                <div
                    className="chat-depth-track"
                    role="group"
                    aria-label="Answer Depth"
                >
                    {CHAT_DEPTH_OPTIONS.map((opt) => {
                        const isActive = depth === opt.value;
                        return (
                            <button
                                key={opt.value}
                                type="button"
                                className={`chat-depth-btn ${isActive ? 'is-active' : ''}`}
                                onClick={() => handleChange('depth', opt.value)}
                                disabled={disabled}
                                title={opt.description}
                                aria-pressed={isActive}
                            >
                                {opt.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Right: Pill Switch Toggles & Brief Saved Checkmark */}
            <div className="d-flex align-items-center gap-2 flex-wrap">
                <label
                    className="chat-toggle-pill"
                    title="Use simpler language and everyday words to explain this topic"
                >
                    <input
                        type="checkbox"
                        className="form-check-input chat-switch-input"
                        checked={Boolean(simplify)}
                        onChange={(e) => handleChange('simplify', e.target.checked)}
                        disabled={disabled}
                        aria-label="Simplify explanation"
                        role="switch"
                    />
                    <span className={`chat-toggle-label ${simplify ? 'is-active' : ''}`}>
                        Simplify
                    </span>
                </label>

                <label
                    className="chat-toggle-pill"
                    title="Request examples in the explanation (AI-written examples will be clearly labelled)"
                >
                    <input
                        type="checkbox"
                        className="form-check-input chat-switch-input"
                        checked={Boolean(includeExamples)}
                        onChange={(e) => handleChange('include_examples', e.target.checked)}
                        disabled={disabled}
                        aria-label="Include examples in explanation"
                        role="switch"
                    />
                    <span className={`chat-toggle-label ${includeExamples ? 'is-active' : ''}`}>
                        Include examples
                    </span>
                </label>

                {justSaved && (
                    <span
                        className="text-success d-inline-flex align-items-center"
                        title="Preferences saved"
                        aria-label="Preferences saved"
                    >
                        <i className="bi bi-check-circle-fill" style={{ fontSize: '13px' }} aria-hidden="true" />
                    </span>
                )}
            </div>
        </div>
    );
}
