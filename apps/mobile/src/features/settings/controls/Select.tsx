import type { TOption } from "../../../i18n/keys.ts";
import { useSettings } from "../../../state/preferences.ts";
import { Choice } from "../../../ui/controls/Choice.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";

interface ISelect {
  title: string;
  name: string;
  options: TOption[];
  initial?: TOption;
  note?: string;
  inline?: boolean;
}

export function Select(props: ISelect) {
  const { title, name, options, initial, note, inline = false } = props;
  const { values, set } = useSettings();

  const choice = (
    <Choice
      inline={inline}
      label={title}
      options={options}
      value={String(values[name] ?? initial ?? options[0])}
      onChange={(value) => set({ [name]: value })}
    />
  );

  if (inline) return <Row label={title} detail={note} end={choice} />;

  return (
    <Section title={title} flat note={note}>
      {choice}
    </Section>
  );
}
