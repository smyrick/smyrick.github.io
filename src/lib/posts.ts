import { getCollection, type CollectionEntry } from 'astro:content';
import { buildPostList } from './publication.ts';

// Use one UTC day for all pages in a build. Development follows the current clock.
const buildTime = import.meta.env.PROD ? new Date() : undefined;

/** Passage, the archive and standalone routes all consume this ordered list. */
export async function getVisiblePosts() {
    return buildPostList(await getCollection('blog'), {
        dev: import.meta.env.DEV,
        now: buildTime ?? new Date(),
    });
}

export function postSlug(post: CollectionEntry<'blog'>) {
    return post.data.path.slice('/blog/'.length);
}
