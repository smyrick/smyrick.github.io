function countNames(node, sourceCode) {
    if (node.declaration?.type === 'VariableDeclaration') {
        return sourceCode.getDeclaredVariables(node.declaration).length;
    }

    if (node.declaration) {
        return 1;
    }

    return node.specifiers.length;
}

export default {
    meta: { type: 'suggestion', schema: [] },
    create(context) {
        let count = 0;

        function check(node) {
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
};
