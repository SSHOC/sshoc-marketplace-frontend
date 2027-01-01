import { useRouter } from "next/compat/router";

import { defaultLocale, type Locale, type Locales, locales } from "@/config/i18n.config";

export interface UseLocaleResult {
	locale: Locale;
	locales: Locales;
	defaultLocale: Locale;
}

/** The app router does not support the `i18n` option in the next.js config. */
export function useLocale(): UseLocaleResult {
	const router = useRouter();

	return {
		locale: (router?.locale as Locale | undefined) ?? defaultLocale,
		locales: [...locales],
		defaultLocale,
	};
}
