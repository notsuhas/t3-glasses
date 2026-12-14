import type { ReactNode } from "react";

import type { TOption } from "../../../i18n/keys.ts";
import { optionLabel } from "../../../i18n/setup.ts";
import { Chip } from "../../../ui/primitives/Chip.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";

interface IOptions<T extends string> {
  title: string;
  value: T | null;
  onChange: (value: T) => void;
  options: [T & TOption, string, string?][];
  children?: ReactNode;
  note?: string;
}

export function Options<T extends string>(props: IOptions<T>) {
  const { title, value, onChange, options, children, note } = props;

  return (
    <Section title={title} note={note}>
      {options.map(([label, detail, tag]) => (
        <Row
          key={label}
          label={optionLabel(label)}
          detail={detail}
          selected={value === label}
          end={tag && <Chip tone="muted" label={tag} />}
          onPress={() => onChange(label)}
        />
      ))}

      {children}
    </Section>
  );
}
