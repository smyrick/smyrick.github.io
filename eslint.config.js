import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import astro from 'eslint-plugin-astro';
import globals from 'globals';
import publicApi from './scripts/public-api.js';

const codeLines = { skipBlankLines: true, skipComments: true };

// Let existing large files shrink without allowing growth or exempting new files.
const existingSizes = {
    'src/passage/ferries.js': 220,
    'src/passage/script.js': 1651,
    'src/passage/shore.js': 477,
    'src/passage/sky.js': 188,
    'src/passage/sound.js': 309,
    'tests/passage.spec.js': 154,
};

export default defineConfig(
    globalIgnores([
        'dist/',
        '.astro/',
        '.cache/',
        'coverage/',
        'test-results/',
        'playwright-report/',
        'src/passage/suncalc.js',
    ]),
    js.configs.recommended,
    {
        files: ['*.js', 'src/lib/*.js', 'scripts/**/*.js', 'tests/**/*.js'],
        languageOptions: { globals: globals.nodeBuiltin },
    },
    {
        files: ['src/scripts/*.js', 'src/passage/*.js', 'tests/*.spec.js'],
        languageOptions: { globals: globals.browser },
    },
    astro.configs.recommended,
    {
        files: ['tests/passage.spec.js'],
        languageOptions: { globals: { passage: 'readonly' } },
    },
    {
        linterOptions: { noInlineConfig: true },
        plugins: { site: { rules: { 'public-api': publicApi } } },
        rules: {
            'site/public-api': 'error',
            'max-lines': ['error', { max: 150, ...codeLines }],
            'max-lines-per-function': ['error', { max: 40, ...codeLines }],
            'max-params': ['error', 3],
            complexity: ['error', 8],
            'max-depth': ['error', 3],
            'no-nested-ternary': 'error',
        },
    },
    {
        files: ['**/*.astro'],
        rules: { 'max-lines': ['error', { max: 300, ...codeLines }] },
    },
    Object.entries(existingSizes).map(([path, max]) => ({
        files: [path],
        rules: { 'max-lines': ['error', { max, ...codeLines }] },
    })),
    {
        files: ['tests/**/*.js'],
        rules: {
            'no-restricted-syntax': [
                'error',
                {
                    selector:
                        'CallExpression > MemberExpression.callee[property.name=/^(skip|todo|only|fixme)$/]',
                    message: 'Run every test.',
                },
                {
                    selector: 'Property[key.name=/^(skip|todo|only|fixme)$/]',
                    message: 'Do not disable tests via options.',
                },
            ],
        },
    }
);
