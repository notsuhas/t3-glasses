import type { ReactNode } from "react";

import type { TOption } from "../../../i18n/keys.ts";
import { optionLabel } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { Chip } from "../../../ui/primitives/Chip.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";

interface IOptions {
  title: string;
  name: string;
  options: [TOption, string, string?][];
  initial?: TOption;
  children?: ReactNode;
  note?: string;
}

export function Options(props: IOptions) {
  const { title, name, options, initial, children, note } = props;
  const { values, set } = useSettings();
  const selected = values[name] ?? initial ?? options[0]?.[0];

  return (
    <Section title={title} note={note}>
      {options.map(([label, detail, tag]) => (
        <Row
          key={label}
          label={optionLabel(label)}
          detail={detail}
          selected={selected === label}
          end={tag && <Chip tone="muted" label={tag} />}
          onPress={() => set({ [name]: label })}
        />
      ))}

      {children}
    </Section>
  );
}
