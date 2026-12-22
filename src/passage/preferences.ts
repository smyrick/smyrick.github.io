type Setting = 'sky' | 'music' | 'trip';

// Browsers can block both reading and writing storage in private sessions.
export function readSetting(key: Setting) {
    try {
        return localStorage.getItem('passage.' + key);
    } catch {
        return null;
    }
}

export function remember(key: Setting, value: string) {
    try {
        localStorage.setItem('passage.' + key, value);
    } catch {
        // Keep the active choice in memory for this visit.
    }
}
