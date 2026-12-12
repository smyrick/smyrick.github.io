import { execFileSync } from 'node:child_process';
import { isAllowedPath } from './file-policy.js';

const files = execFileSync(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }
);

for (const path of files.split('\0').filter(Boolean)) {
    if (!isAllowedPath(path)) {
        console.error(
            `${JSON.stringify(path)}: unexpected name, location or file type. ` +
                'See CONTRIBUTING.md. Get human approval before adding a new type.'
        );
        process.exitCode = 1;
    }
}
