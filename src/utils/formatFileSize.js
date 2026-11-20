const BYTES_PER_MB = 1024 * 1024;

/** "1.8 MB". Files under 0.1 MB show "< 0.1 MB" so a tiny file never reads as 0. */
export function formatFileSize(bytes) {
    const value = Number(bytes);
    if (!Number.isFinite(value) || value < 0) return '';
    if (value === 0) return '0 MB';
    const mb = value / BYTES_PER_MB;
    return mb < 0.1 ? '< 0.1 MB' : `${mb.toFixed(1)} MB`;
}
