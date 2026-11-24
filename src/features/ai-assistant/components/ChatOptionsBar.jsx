import { CHAT_DEPTH_OPTIONS } from '../constants';

/**
 * ChatOptionsBar — tactile preferences toolbar sitting immediately above the message composer.
 *
 * Controls:
 *  1. Answer Depth (Segmented control: Short, Detailed, Step by step)
 *  2. Simplify (Toggle switch)
 *  3. Include examples (Toggle switch)
 *  4. Course-specific saved persistence indicator
 */
export default function ChatOptionsBar({
    preferences,
    onPreferenceChange,
    courseCode = 'this course',
    isSaved = true,
    disabled = false,
}) {
    const { depth, simplify, include_examples: includeExamples } = preferences;

    return (
        <div className="chat-options-bar card border-0 shadow-2xs rounded-3 px-3 py-2 mb-2 bg-white">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                {/* Left: Answer Depth Segmented Control */}
                <div className="d-flex align-items-center gap-2">
                    <span className="text-secondary text-2xs fw-bold text-uppercase" style={{ letterSpacing: '0.04em' }}>
                        Answer Depth:
                    </span>
                    <div
                        className="btn-group p-0.5 rounded-3 bg-light border border-light-subtle shadow-2xs"
                        role="group"
                        aria-label="Answer Depth"
                    >
                        {CHAT_DEPTH_OPTIONS.map((opt) => {
                            const isActive = depth === opt.value;
                            return (
                                <button
                                    key={opt.value}
                                    type="button"
                                    className={`btn btn-sm py-1 px-2.5 text-xs rounded-2 transition-all ${
                                        isActive
                                            ? 'btn-white fw-bold text-primary shadow-2xs'
                                            : 'btn-ghost text-secondary fw-medium hover-text-dark'
                                    }`}
                                    onClick={() => onPreferenceChange('depth', opt.value)}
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

                {/* Center: Semantic Toggles (Simplify & Include Examples) */}
                <div className="d-flex align-items-center gap-3.5 flex-wrap">
                    {/* Simplify Toggle */}
                    <label
                        className="form-check form-switch d-inline-flex align-items-center gap-2 mb-0 cursor-pointer user-select-none"
                        title="Use simpler language and everyday words to explain this topic"
                    >
                        <input
                            type="checkbox"
                            className="form-check-input mt-0 cursor-pointer"
                            checked={Boolean(simplify)}
                            onChange={(e) => onPreferenceChange('simplify', e.target.checked)}
                            disabled={disabled}
                            aria-label="Simplify explanation"
                            role="switch"
                        />
                        <span className={`text-xs ${simplify ? 'fw-bold text-primary' : 'text-secondary'}`}>
                            Simplify
                        </span>
                    </label>

                    {/* Include Examples Toggle */}
                    <label
                        className="form-check form-switch d-inline-flex align-items-center gap-2 mb-0 cursor-pointer user-select-none"
                        title="Request examples in the explanation (AI-written examples will be clearly labelled)"
                    >
                        <input
                            type="checkbox"
                            className="form-check-input mt-0 cursor-pointer"
                            checked={Boolean(includeExamples)}
                            onChange={(e) => onPreferenceChange('include_examples', e.target.checked)}
                            disabled={disabled}
                            aria-label="Include examples in explanation"
                            role="switch"
                        />
                        <span className={`text-xs ${includeExamples ? 'fw-bold text-primary' : 'text-secondary'}`}>
                            Include examples
                        </span>
                    </label>
                </div>

                {/* Right: Preferences saved indicator */}
                {isSaved && (
                    <div
                        className="d-none d-md-inline-flex align-items-center gap-1.5 text-2xs text-muted"
                        title="Preferences saved locally for this course"
                    >
                        <i className="bi bi-check-circle-fill text-success" aria-hidden="true" />
                        <span>Preferences saved for {courseCode}</span>
                    </div>
                )}
            </div>
        </div>
    );
}
