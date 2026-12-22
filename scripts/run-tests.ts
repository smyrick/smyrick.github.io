import { globSync } from 'node:fs';
import { run } from 'node:test';
import { spec } from 'node:test/reporters';

const suite = process.argv[2];
// Site and image tests read dist/ and run in separate CI jobs after the build.
const builtSite = /^tests\/(site|images)\.test\.(js|ts)$/;
const files =
    suite === 'unit'
        ? globSync('tests/*.test.{js,ts}')
              .filter((file) => !builtSite.test(file))
              .sort()
        : globSync(`tests/${suite}.test.{js,ts}`);
const results = run({ files, isolation: 'none' });

results.on('test:summary', ({ success, counts }) => {
    if (!success || !counts.tests || counts.skipped || counts.todo) {
        console.error(`Expected a nonempty, fully passing ${suite} suite.`);
        process.exitCode = 1;
    }
});

results.compose(spec).pipe(process.stdout);
