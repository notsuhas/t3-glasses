import type { english } from "./english.ts";

type TEnglish = typeof english;

type TKey<T> = T extends `${infer Root}_one` | `${infer Root}_other` ? Root : T;

type TTranslationKey = {
  [Domain in keyof TEnglish]: `${Domain}.${TKey<keyof TEnglish[Domain] & string>}`;
}[keyof TEnglish];

export type TOption = keyof TEnglish["options"];

export type TTranslate = (key: TTranslationKey, params?: Record<string, unknown>) => string;
