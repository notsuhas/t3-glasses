import { useSettings } from "../../../state/preferences.ts";
import { NumberControl } from "../../../ui/controls/NumberControl.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";

interface IAmount {
  label: string;
  detail?: string;
  initial: number;
  name: string;
  min: number;
  max: number;
  unit?: string;
  step?: number;
  slider?: boolean;
}

export function Amount(props: IAmount) {
  const { label, detail, initial, name, ...range } = props;
  const { values, set } = useSettings();

  return (
    <Row
      label={label}
      detail={detail}
      end={
        <NumberControl
          {...range}
          label={label}
          value={Number(values[name] ?? initial)}
          onChange={(value) => set({ [name]: value })}
        />
      }
    />
  );
}
