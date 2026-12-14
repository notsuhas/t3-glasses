import { defineRule } from "vite-plus/lint/plugins";

const MISSING = new Map([["toSorted", "[...items].sort(compare)"]]);

export default defineRule({
  meta: {
    type: "problem",
    docs: { description: "Avoid methods the app's Hermes build doesn't ship." },
  },
  create(context) {
    return {
      MemberExpression(node) {
        if (node.property.type !== "Identifier") return;

        const replacement = MISSING.get(node.property.name);

        if (!replacement) return;

        context.report({
          node: node.property,
          message: `Hermes has no ${node.property.name}; use ${replacement}.`,
        });
      },
    };
  },
});
