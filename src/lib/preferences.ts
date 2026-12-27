import { isLocale, type Locale } from "./languages";
export const preferenceKey = "awaaz.appearance.v1";
export function readPreferences(value: string | null) {
  if (!value) return;
  try {
    const data = JSON.parse(value);
    if (
      isLocale(data?.locale) &&
      typeof data.roman === "boolean" &&
      typeof data.large === "boolean"
    ) {
      return {
        locale: data.locale as Locale,
        roman: data.roman as boolean,
        large: data.large as boolean,
      };
    }
  } catch {
    return;
  }
}
