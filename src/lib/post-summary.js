export function postDescription(post) {
    if (post.data.description) {
        return post.data.description;
    }

    return (post.body ?? '')
        .replace(/```[\s\S]*?```/g, '')
        .replace(/[#_*[\]()`>~-]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 160);
}

const dateFormatter = new Intl.DateTimeFormat('en', {
    dateStyle: 'long',
    timeZone: 'UTC',
});

export function formatDate(date) {
    return dateFormatter.format(date);
}
