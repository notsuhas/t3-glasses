import { NumberControl } from "../../../ui/controls/NumberControl.tsx";
import { Row } from "../layout/Row.tsx";

interface IAmount {
  label: string;
  detail?: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  unit?: string;
  format?: (value: number) => string;
  step?: number;
  slider?: boolean;
}

export function Amount(props: IAmount) {
  const { label, detail, value, onChange, ...range } = props;

  return (
    <Row
      label={label}
      detail={detail}
      end={<NumberControl {...range} label={label} value={value} onChange={onChange} />}
    />
  );
}
