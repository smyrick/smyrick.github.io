// Keep extensionless files, tool entry points and framework names explicit.
const specialPaths = new Set([
    '.editorconfig',
    '.github/CODEOWNERS',
    '.github/FUNDING.yml',
    '.gitignore',
    '.nvmrc',
    '.prettierignore',
    '.prettierrc',
    'LICENSE',
    'astro.config.ts',
    'eslint.config.ts',
    'package.json',
    'package-lock.json',
    'public/.well-known/atproto-did',
    'public/CNAME',
    'research/README.md',
    'src/content.config.js',
    'src/content.config.ts',
    'src/pages/blog/[...slug].astro',
    'playwright.config.ts',
    'tsconfig.json',
    'eslint-suppressions.json',
    'public/passage/LICENSE-DM-Sans.txt',
    'public/passage/LICENSE-Fraunces.txt',
    'public/passage/LICENSE-SunCalc.txt',
]);

const conventions = [
    /^[A-Z][A-Z_]*\.md$/,
    /^src\/(components|layouts)\/[A-Z][a-zA-Z0-9]*\.astro$/,
    /^src\/((lib|scripts)\/)?[a-z0-9-]+\.js$/,
    /^src\/((lib|scripts)\/)?[a-z0-9-]+\.ts$/,
    /^src\/pages\/[a-z0-9/-]+\.astro$/,
    /^src\/styles\/[a-z0-9-]+\.css$/,
    /^src\/content\/blog\/[a-z0-9-]+\.md$/,
    /^research\/[a-z0-9/-]+\.md$/,
    /^(public|src\/assets)\/[a-z0-9/-]+\.(jpeg|png|svg|webp|ico)$/,
    /^public\/[a-z0-9-]+\.txt$/,
    /^src\/passage\/[a-z0-9-]+\.(js|css|woff2|webp)$/,
    /^public\/sites\/[a-z0-9/-]+\.(html|glb)$/,
    /^\.github\/workflows\/[a-z0-9-]+\.yml$/,
    /^scripts\/[a-z0-9-]+\.ts$/,
    /^tests\/[a-z0-9-]+\.(test|spec)\.(js|ts)$/,
    /^tests\/helpers\/[a-z0-9-]+\.(js|ts)$/,
];

export function isAllowedPath(path: string) {
    if (specialPaths.has(path)) {
        return true;
    }

    if (/--|\/[.-]|-[/.]/.test(path)) {
        return false;
    }

    return conventions.some((pattern) => pattern.test(path));
}
