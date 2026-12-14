import { renderInstructions, type TInstructionVariables } from "@repo/core/instructions";

import { Text } from "../../../ui/primitives/Text.tsx";
import { colors } from "../../../ui/theme/tokens.ts";

interface IRendered {
  draft: string;
  variables: TInstructionVariables;
}

export function Rendered(props: IRendered) {
  const { draft, variables } = props;

  return (
    <Text kind="reply" selectable>
      {draft.split(/(\{\{[^{}]*\}\})/gu).map((part, index) => {
        if (!part.startsWith("{{")) return part;

        const key = part.slice(2, -2).trim();
        const known = Object.hasOwn(variables, key);

        return (
          <Text key={index} kind="reply" color={known ? colors.blue : colors.red}>
            {known ? renderInstructions(part, variables) : part}
          </Text>
        );
      })}
    </Text>
  );
}
