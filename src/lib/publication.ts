import type { CollectionEntry } from 'astro:content';

type BlogPost = CollectionEntry<'blog'>;

interface PublicationContext {
    dev: boolean;
    now: Date;
}

function utcDay(date: Date) {
    return Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate()
    );
}

/** Preview includes future drafts. Scheduled non-drafts wait for their UTC day. */
export function isVisiblePost(
    { date, draft }: Pick<BlogPost['data'], 'date' | 'draft'>,
    { dev, now }: PublicationContext
) {
    return draft ? dev : utcDay(date) <= utcDay(now);
}

function assertUniquePaths(posts: readonly BlogPost[]) {
    const owners = new Map<string, string>();
    for (const { id, data } of posts) {
        const owner = owners.get(data.path);
        if (owner !== undefined) {
            throw new Error(
                `Duplicate blog path "${data.path}" in "${owner}" and "${id}".`
            );
        }
        owners.set(data.path, id);
    }
}

/** Reserve URLs across the full collection before filtering out unpublished entries. */
export function buildPostList(
    posts: readonly BlogPost[],
    context: PublicationContext
) {
    assertUniquePaths(posts);
    return posts
        .filter(({ data }) => isVisiblePost(data, context))
        .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
