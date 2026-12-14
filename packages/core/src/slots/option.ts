export interface IOptionInfo {
  id: string;
  label: string;
  latency: "instant" | "fast" | "slow";
  data: "device" | "home" | "cloud";
  cost: "free" | "subscription" | "key";
  offline: boolean;
  notes?: string;
}
