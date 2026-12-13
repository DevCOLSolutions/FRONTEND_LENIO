import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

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

export function proxy(request: NextRequest) {
    const existingLocale = request.cookies.get('NEXT_LOCALE')?.value;

    if (existingLocale && SUPPORTED_LOCALES.includes(existingLocale)) {
        return NextResponse.next();
    }

    const response = NextResponse.next();
    const locale = getPreferredLocale(request.headers.get('accept-language'));
    response.cookies.set('NEXT_LOCALE', locale, { path: '/', sameSite: 'lax' });

    return response;
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|_vercel|favicon\\.ico|sitemap\\.xml|robots\\.txt|mockServiceWorker\\.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|mjs|map|woff2?|ttf|eot|otf|pdf|txt|xml|webmanifest)$).*)',
    ],
};