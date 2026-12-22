/** Shared by the Passage homepage, archive, and social previews. */
export const site = {
    name: 'Shane Myrick',
    description: 'Personal site and writing from Shane Myrick.',
    role: 'Software developer, engineering leader, and fitness coach.',
    projects: [
        {
            title: 'Upstairs Closet',
            href: 'https://sites.shanemyrick.com/upstairs-closet',
            summary: 'Bedroom built-ins, vanity and narrow walk-in',
        },
    ],
    social: [
        { label: 'GitHub', icon: 'github', href: 'https://github.com/smyrick' },
        {
            label: 'LinkedIn',
            icon: 'linkedin',
            href: 'https://www.linkedin.com/in/shanemyrick/',
        },
        { label: 'Email', icon: 'mail', copy: 'mail@shanemyrick.com' },
    ],
} as const;
