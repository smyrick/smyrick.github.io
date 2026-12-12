import { getCollection } from 'astro:content';
import { isVisiblePost } from './publication.js';

export async function getVisiblePosts() {
    const context = { dev: import.meta.env.DEV, now: new Date() };
    const posts = await getCollection('blog', ({ data }) =>
        isVisiblePost(data, context)
    );

    return posts.toSorted((a, b) => b.data.date - a.data.date);
}

function readingTime(body = '') {
    const words = body.match(/\S+/g)?.length ?? 0;
    const minutes = Math.max(1, Math.ceil(words / 225));
    return `${minutes} min read`;
}

export function postSlug(post) {
    return post.data.path.replace(/^\/blog\//, '');
}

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

export function postTypeLabel(post) {
    return post.data.type === 'talk' ? 'Talk' : 'Post';
}

export function postMeta(post) {
    if (post.data.type === 'post') {
        return readingTime(post.body);
    }

    return postTypeLabel(post);
}

const dateFormatter = new Intl.DateTimeFormat('en', {
    dateStyle: 'long',
    timeZone: 'UTC',
});

export function formatDate(date) {
    return dateFormatter.format(date);
}
