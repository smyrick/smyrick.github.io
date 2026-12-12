function utcDay(date) {
    return Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate()
    );
}

export function isVisiblePost({ date, draft }, { dev, now }) {
    return draft ? dev : utcDay(date) <= utcDay(now);
}
