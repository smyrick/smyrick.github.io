import { z } from 'astro/zod';

export const blogSchema = z
    .object({
        title: z.string(),
        description: z.string().optional(),
        // YAML can supply a Date or a string. Coercing a blank (null) date
        // directly would publish the entry as January 1, 1970.
        date: z.date().or(z.string().pipe(z.coerce.date())),
        draft: z.boolean().default(false),
        path: z.string().regex(/^\/blog\/[a-z0-9-]+$/),
        type: z.enum(['post', 'talk']).default('post'),
        videoUrl: z.url().optional(),
        embedUrl: z.url().optional(),
        event: z.string().optional(),
        source: z.string().optional(),
    })
    .superRefine((data, ctx) => {
        if (data.type !== 'talk') {
            return;
        }

        for (const field of ['videoUrl', 'embedUrl'] as const) {
            if (!data[field]) {
                ctx.addIssue({
                    code: 'custom',
                    message: `Talk entries require ${field}`,
                    path: [field],
                });
            }
        }
    });
