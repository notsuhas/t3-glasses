import { Switch } from "../../../ui/controls/Switch.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";

interface IToggle {
  label: string;
  detail: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

export function Toggle(props: IToggle) {
  const { label, detail, value, onChange } = props;

  return (
    <Row
      label={label}
      detail={detail}
      end={<Switch label={label} value={value} onChange={onChange} />}
    />
  );
}
