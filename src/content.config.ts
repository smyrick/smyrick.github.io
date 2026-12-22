import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { blogSchema } from './lib/blog-schema.ts';

const blog = defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
    // Astro resolves relative asset paths here. The base schema also runs in Node tests.
    schema: ({ image }) =>
        blogSchema.safeExtend({
            featuredImage: image().optional(),
        }),
});

export const collections = { blog };
