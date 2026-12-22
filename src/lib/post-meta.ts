import type { CollectionEntry } from 'astro:content';

interface PostDetails {
    data: Pick<CollectionEntry<'blog'>['data'], 'type'>;
    body?: string;
}

function readingTime(body = '') {
    const words = body.match(/\S+/g)?.length ?? 0;
    const minutes = Math.max(1, Math.ceil(words / 225));
    return `${minutes} min read`;
}

export function postTypeLabel(post: PostDetails) {
    return post.data.type === 'talk' ? 'Talk' : 'Post';
}

export function postMeta(post: PostDetails) {
    if (post.data.type === 'post') {
        return readingTime(post.body);
    }

    return postTypeLabel(post);
}
