/** 123456789012 -> XXXX XXXX 9012. Only the last 4 digits are ever shown. */
export function maskAadhaar(v?: string | null): string {
    const s = String(v || '').replace(/\D/g, '');
    if (!s) return '';
    const last = s.slice(-4);
    return `${'X'.repeat(Math.max(0, s.length - 4))}${last}`.replace(/(.{4})/g, '$1 ').trim();
}
