import { globSync } from 'node:fs';
import { run } from 'node:test';
import { spec } from 'node:test/reporters';

const suite = process.argv[2];
const builtSite = ['tests/site.test.js', 'tests/images.test.js'];
const files =
    suite === 'unit'
        ? globSync('tests/*.test.js')
              .filter((file) => !builtSite.includes(file))
              .sort()
        : [`tests/${suite}.test.js`];
const results = run({ files, isolation: 'none' });

results.on('test:summary', ({ success, counts }) => {
    if (!success || !counts.tests || counts.skipped || counts.todo) {
        console.error(`Expected a nonempty, fully passing ${suite} suite.`);
        process.exitCode = 1;
    }
});

results.compose(spec).pipe(process.stdout);
