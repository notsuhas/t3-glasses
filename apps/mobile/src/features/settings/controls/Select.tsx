import type { TOption } from "../../../i18n/keys.ts";
import { Choice } from "../../../ui/controls/Choice.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";

interface ISelect<T extends string> {
  title: string;
  value: T | null;
  onChange: (value: T) => void;
  options: (T & TOption)[];
  note?: string;
  inline?: boolean;
}

export function Select<T extends string>(props: ISelect<T>) {
  const { title, value, onChange, options, note, inline = false } = props;

  const choice = (
    <Choice
      inline={inline}
      label={title}
      options={options}
      value={value ?? ""}
      onChange={(next) => {
        const chosen = options.find((item) => item === next);

        if (chosen) onChange(chosen);
      }}
    />
  );

  if (inline) return <Row label={title} detail={note} end={choice} />;

  return (
    <Section title={title} flat note={note}>
      {choice}
    </Section>
  );
}
