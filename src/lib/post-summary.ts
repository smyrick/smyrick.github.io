interface SummaryInput {
    data: { description?: string; title?: string };
    body?: string;
}

export function postDescription(post: SummaryInput) {
    if (post.data.description) {
        return post.data.description;
    }

    // Strip common Markdown syntax without rendering every entry in the archive.
    const excerpt = (post.body ?? '')
        .replace(/```[\s\S]*?```/g, '')
        .replace(/[#_*[\]()`>~-]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 160);
    return excerpt || post.data.title || '';
}

const dateFormatter = new Intl.DateTimeFormat('en', {
    dateStyle: 'long',
    timeZone: 'UTC',
});

export function formatDate(date: Date) {
    return dateFormatter.format(date);
}
