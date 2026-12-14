import { defineRule, type ESTree } from "vite-plus/lint/plugins";

type TNode = ESTree.Node;

function isPlatformOs(node: TNode) {
  return (
    node.type === "MemberExpression" &&
    node.object.type === "Identifier" &&
    node.object.name === "Platform" &&
    node.property.type === "Identifier" &&
    node.property.name === "OS"
  );
}

function testsPlatform(node: TNode): boolean {
  if (node.type === "UnaryExpression") return testsPlatform(node.argument);

  if (node.type === "LogicalExpression")
    return testsPlatform(node.left) || testsPlatform(node.right);

  return node.type === "BinaryExpression" && (isPlatformOs(node.left) || isPlatformOs(node.right));
}

export default defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Branch on platform with Platform.select or i18n context, not a Platform.OS ternary.",
    },
  },
  create(context) {
    return {
      ConditionalExpression(node) {
        if (!testsPlatform(node.test)) return;

        context.report({
          node,
          message:
            "Use Platform.select({ ios, android, default }) or t(key, { context: Platform.OS }) instead of a Platform.OS ternary.",
        });
      },
    };
  },
});
