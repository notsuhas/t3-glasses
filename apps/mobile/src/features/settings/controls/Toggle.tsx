import { useSettings } from "../../../state/preferences.ts";
import { Switch } from "../../../ui/controls/Switch.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";

interface IToggle {
  label: string;
  detail: string;
  name: string;
  enabled?: boolean;
}

export function Toggle(props: IToggle) {
  const { label, detail, name, enabled = false } = props;
  const { values, set } = useSettings();

  return (
    <Row
      label={label}
      detail={detail}
      end={
        <Switch
          label={label}
          value={Boolean(values[name] ?? enabled)}
          onChange={(value) => set({ [name]: value })}
        />
      }
    />
  );
}
