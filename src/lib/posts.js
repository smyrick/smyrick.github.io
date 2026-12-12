import { getCollection } from 'astro:content';
import { isVisiblePost } from './publication.js';

export async function getVisiblePosts() {
    const context = { dev: import.meta.env.DEV, now: new Date() };
    const posts = await getCollection('blog', ({ data }) =>
        isVisiblePost(data, context)
    );

    return posts.toSorted((a, b) => b.data.date - a.data.date);
}

export function postSlug(post) {
    return post.data.path.replace(/^\/blog\//, '');
}
