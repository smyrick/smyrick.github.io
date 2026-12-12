const email = 'mail@shanemyrick.com';

export const site = {
    name: 'Shane Myrick',
    title: 'Shane Myrick',
    description: 'Personal site and writing from Shane Myrick.',
    email,
    location: 'Seattle, WA',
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
        { label: 'Email', icon: 'mail', copy: email },
    ],
};
