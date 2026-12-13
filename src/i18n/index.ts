import { fr, type Dictionary } from "./dictionaries/fr";
import { ar } from "./dictionaries/ar";
import { defaultLocale, type Locale } from "./config";

const dictionaries: Record<Locale, Dictionary> = { fr, ar };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries[defaultLocale];
}

export function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = vars[key];
    return value === undefined || value === null ? match : String(value);
  });
}

export type Translator = (key: string, vars?: Record<string, string | number>) => string;

function readPath(source: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, segment) => {
    if (acc && typeof acc === "object" && segment in acc) {
      return (acc as Record<string, unknown>)[segment];
    }
    return undefined;
  }, source);
}

export function createT(locale: Locale): Translator {
  const dictionary = getDictionary(locale);
  return (key, vars) => {
    const value = readPath(dictionary, key);
    if (typeof value === "string") return interpolate(value, vars);
    const fallback = readPath(fr, key);
    if (typeof fallback === "string") return interpolate(fallback, vars);
    return key;
  };
}

export { dictionaries };
