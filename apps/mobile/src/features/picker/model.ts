export interface ISelection {
  provider: string;
  model: string;
  effort: string;
}

export interface IProvider {
  name: string;
  models: [string, string, string][];
  modes: string[];
}
