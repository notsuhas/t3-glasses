import { renderInstructions } from "@repo/core/instructions";

import { Text } from "../../../ui/primitives/Text.tsx";
import { colors } from "../../../ui/theme/tokens.ts";
import { useTemplate } from "./template.ts";

interface IRendered {
  draft?: string;
}

export function Rendered(props: IRendered) {
  const { draft } = props;
  const { variables, source } = useTemplate();

  return (
    <Text kind="reply" selectable>
      {(draft ?? source).split(/(\{\{\s*\w+\s*\}\})/g).map((part, index) => {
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
