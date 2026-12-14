const APP_NAME = "{{appName}}";

const DEFAULT_DELAY_SECONDS = 120;

const MIN_DELAY_SECONDS = 60;

const MAX_DELAY_SECONDS = 3600;

interface IKeepAliveText {
  title: string;
  body: string;
  channelName: string;
}

export interface IKeepAliveOptions extends IKeepAliveText {
  delaySeconds?: number;
}

export interface IKeepAlivePlan extends IKeepAliveText {
  delaySeconds: number;
  refreshSeconds: number;
}

function clamp(value: number) {
  return Math.min(MAX_DELAY_SECONDS, Math.max(MIN_DELAY_SECONDS, Math.round(value)));
}

function fill(template: string, appName: string, field: string) {
  const text = template.replaceAll(APP_NAME, appName).trim();

  if (text === "") throw new Error(`Keep-alive ${field} is empty.`);

  return text;
}

// Refreshing at half the delay keeps the alert from firing while native code still runs.
export function planKeepAlive(options: IKeepAliveOptions, appName: string): IKeepAlivePlan {
  const delaySeconds = clamp(options.delaySeconds ?? DEFAULT_DELAY_SECONDS);

  return {
    title: fill(options.title, appName, "title"),
    body: fill(options.body, appName, "body"),
    channelName: fill(options.channelName, appName, "channelName"),
    delaySeconds,
    refreshSeconds: Math.floor(delaySeconds / 2),
  };
}
