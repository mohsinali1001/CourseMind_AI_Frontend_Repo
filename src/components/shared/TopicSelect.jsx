import { useId, useMemo } from 'react';
import { buildTopicOptions } from '@/utils/topicTree';

const INDENT = '\u00A0\u00A0\u00A0';

/**
 * Select box for choosing one syllabus topic. Presentational: the page loads the
 * topics (Stage 3 hook) and passes them in, so this works in every stage that
 * needs a topic (insights, practice, quiz duel, study plan).
 *
 * `onChange` receives the topic id, or '' when the empty option is chosen.
 */
export default function TopicSelect({
    topics = [],
    value = '',
    onChange,
    label,
    placeholder = 'All topics',
    allowEmpty = true,
    excludeIds = [],
    isLoading = false,
    error = null,
    disabled = false,
    size,
    className = '',
    id,
}) {
    const autoId = useId();
    const selectId = id || `topic-select-${autoId}`;

    const options = useMemo(() => {
        const excluded = new Set(excludeIds);
        return buildTopicOptions(topics).filter((option) => !excluded.has(option.id));
    }, [topics, excludeIds]);

    const isEmpty = !isLoading && !error && options.length === 0;
    const placeholderText = isLoading
        ? 'Loading topics...'
        : error
        ? 'Could not load topics'
        : isEmpty
        ? 'No topics yet'
        : placeholder;

    return (
        <div className={`topic-select ${className}`.trim()}>
            {label && (
                <label htmlFor={selectId} className="form-label label-sm mb-1">
                    {label}
                </label>
            )}

            <select
                id={selectId}
                className={`form-select ${size ? `form-select-${size}` : ''}`.trim()}
                value={value || ''}
                onChange={(event) => onChange?.(event.target.value)}
                disabled={disabled || isLoading || Boolean(error) || isEmpty}
                aria-label={label ? undefined : 'Select topic'}
            >
                {(allowEmpty || !value) && <option value="">{placeholderText}</option>}

                {options.map((option) => (
                    <option key={option.id} value={option.id}>
                        {INDENT.repeat(option.depth)}
                        {option.depth > 0 ? '\u21B3 ' : ''}
                        {option.title}
                    </option>
                ))}
            </select>
        </div>
    );
}
