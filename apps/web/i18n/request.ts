import { getRequestConfig } from 'next-intl/server';
import { cookies, headers } from 'next/headers';

const SUPPORTED_LOCALES = ['es', 'en'];
const DEFAULT_LOCALE = 'es';

function getPreferredLocale(acceptLanguageHeader: string | null): string {
    if (!acceptLanguageHeader) return DEFAULT_LOCALE;

    const languages = acceptLanguageHeader.split(',').map(item => {
        const [lang, qPart] = item.trim().split(';');
        const q = qPart ? parseFloat(qPart.replace('q=', '')) : 1.0;
        return { lang: (lang ?? '').toLowerCase(), q };
    }).sort((a, b) => b.q - a.q);

    for (const { lang } of languages) {
        if (lang.startsWith('en')) return 'en';
        if (lang.startsWith('es')) return 'es';
    }

    return DEFAULT_LOCALE;
}

export default getRequestConfig(async () => {
    const cookieStore = await cookies();
    const cookieLocale = cookieStore.get('NEXT_LOCALE')?.value;

    let locale: string | undefined = undefined;

    if (cookieLocale && SUPPORTED_LOCALES.includes(cookieLocale)) {
        locale = cookieLocale;
    } else {
        const headerStore = await headers();
        locale = getPreferredLocale(headerStore.get('accept-language'));
    }

    if (!locale || !SUPPORTED_LOCALES.includes(locale)) {
        locale = DEFAULT_LOCALE;
    }

    return {
        locale,
        messages: (await import(`../messages/${locale}/common.json`)).default
    };
});