import { Text } from "../../ui/primitives/Text.tsx";
import { colors } from "../../ui/theme/tokens.ts";

interface IMatch {
  value: string;
  query: string;
  heading?: boolean;
}

export function Match(props: IMatch) {
  const { value, query, heading } = props;
  const index = value.toLowerCase().indexOf(query.toLowerCase());
  const end = index + query.length;

  return (
    <Text kind={heading ? "section" : "body"} style={{ flexShrink: 1 }}>
      {index < 0 || !query ? (
        value
      ) : (
        <>
          {value.slice(0, index)}
          <Text
            kind={heading ? "section" : "body"}
            style={{ backgroundColor: "rgba(255,234,152,.75)" }}
            color={colors.paper}
          >
            {value.slice(index, end)}
          </Text>
          {value.slice(end)}
        </>
      )}
    </Text>
  );
}
