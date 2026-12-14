import { defineRule, type ESTree } from "vite-plus/lint/plugins";

type TNode = ESTree.Node;

function isIdentifier(node: TNode, name: string) {
  return node.type === "Identifier" && node.name === name;
}

function isPlatformOs(node: TNode) {
  return (
    node.type === "MemberExpression" &&
    isIdentifier(node.object, "Platform") &&
    isIdentifier(node.property, "OS")
  );
}

function operands(node: TNode): TNode[] {
  if (node.type === "UnaryExpression") return [node.argument];
  if (node.type === "LogicalExpression") return [node.left, node.right];

  return [];
}

function testsPlatform(node: TNode): boolean {
  if (node.type === "BinaryExpression") return isPlatformOs(node.left) || isPlatformOs(node.right);

  return operands(node).some(testsPlatform);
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
