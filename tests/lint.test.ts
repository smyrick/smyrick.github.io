import assert from 'node:assert/strict';
import test from 'node:test';
import { ESLint } from 'eslint';

const eslint = new ESLint();

async function violations(code: string, filePath = 'src/lib/sample.ts') {
    const [result] = await eslint.lintText(code, { filePath });
    return result.messages.map((message) => message.ruleId);
}

test('two public values and private helpers may coexist', async () => {
    const code = `
        function helper(a, b) { return a + b; }
        export const join = helper;
        export default function label() { return join('a', 'b'); }
    `;
    assert.deepEqual(await violations(code), []);
});

test('the export limit covers grouped declarations, aliases and defaults', async () => {
    for (const code of [
        'export const a = 1, b = 2, c = 3;',
        'export const { a, b, c } = source;',
        'export { a, b as other, c } from "./other";',
        'export function a() {} export function b() {} export default 3;',
        'export * from "./other";',
    ]) {
        assert.ok((await violations(code)).includes('site/public-api'), code);
    }
});

test('inline suppression cannot hide an oversized function', async () => {
    const body = 'value++;\n'.repeat(41);
    const code = `/* eslint-disable */\nexport function run(value) {\n${body}}`;
    assert.ok((await violations(code)).includes('max-lines-per-function'));
});

test('module and template size checks run on the real file types', async () => {
    const module = 'run();\n'.repeat(151);
    const template = '<p>Line</p>\n'.repeat(301);
    assert.ok((await violations(module)).includes('max-lines'));
    const rules = await violations(template, 'src/pages/sample.astro');
    assert.ok(rules.includes('max-lines'));
});

test('Passage entry points follow the same 150-line limit as other modules', async () => {
    const code = 'run();\n'.repeat(151);
    for (const name of ['script', 'ferries', 'sky', 'shore', 'sound']) {
        const path = 'src/passage/' + name + '.ts';
        assert.ok((await violations(code, path)).includes('max-lines'), path);
    }
});

test('Astro client scripts are linted', async () => {
    const code = '<script>\nconst neverUsed = 1;\n</script>';
    const rules = await violations(code, 'src/components/Sample.astro');
    assert.ok(rules.includes('no-unused-vars'));
});

test('focused tests fail lint even if Node would ignore only', async () => {
    const rules = await violations(
        "import test from 'node:test'; test.only('one', () => {});",
        'tests/sample.test.ts'
    );
    assert.ok(rules.includes('no-restricted-syntax'));
});

test('TypeScript enforces ES modules and limits on exports and test options', async () => {
    const path = 'src/lib/sample.ts';
    const imports = await violations(
        "const data = require('./posts'); module.exports = data;",
        path
    );
    assert.ok(imports.includes('@typescript-eslint/no-require-imports'));
    assert.ok(imports.includes('no-restricted-globals'));
    const values = await violations(
        'export const a: number = 1, b = 2, c = 3;',
        path
    );
    assert.ok(values.includes('site/public-api'));
    const tests = await violations(
        "import test from 'node:test'; test.skip('one', () => {});",
        'tests/sample.test.ts'
    );
    assert.ok(tests.includes('no-restricted-syntax'));
});
