import type { Rule, SourceCode } from 'eslint';

type ExportNode = Extract<
    Rule.Node,
    { type: 'ExportNamedDeclaration' | 'ExportDefaultDeclaration' }
>;

function countNames(node: ExportNode, sourceCode: SourceCode) {
    if (node.declaration?.type === 'VariableDeclaration') {
        return sourceCode.getDeclaredVariables(node.declaration).length;
    }

    if (node.type === 'ExportNamedDeclaration' && !node.declaration) {
        return node.specifiers.length;
    }
    return 1;
}

export default {
    meta: { type: 'suggestion', schema: [] },
    create(context) {
        let count = 0;

        function check(
            node:
                | ExportNode
                | Extract<Rule.Node, { type: 'ExportAllDeclaration' }>
        ) {
            if (node.type === 'ExportAllDeclaration') {
                context.report({
                    node,
                    message: 'List public exports explicitly.',
                });
                return;
            }

            count += countNames(node, context.sourceCode);
            if (count > 2) {
                context.report({
                    node,
                    message:
                        'Expose at most two values. Keep helpers private or split by responsibility.',
                });
            }
        }

        return {
            ExportDefaultDeclaration: check,
            ExportNamedDeclaration: check,
            ExportAllDeclaration: check,
        };
    },
} satisfies Rule.RuleModule;
