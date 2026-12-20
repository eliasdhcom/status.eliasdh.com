/**
    * @author EliasDH Team
    * @see https://eliasdh.com
    * @since 19/11/2026
**/

import { Language, mainSiteUrl } from '../../seo/site.config';

export type ServiceSlug = 'web' | 'mail' | 'domains' | 'webapps' | 'pwa' | 'mobile' | 'api' | 'mcp' | 'qr' | 'network';
export type ServiceGroup = 'presence' | 'build' | 'infra';

export interface ServiceDef {
    slug: ServiceSlug;
    key: string;
    group: ServiceGroup;
    icon: string[];
}

export const SERVICES: ServiceDef[] = [
    {
        slug: 'web',
        key: 'WEB',
        group: 'presence',
        icon: ['M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', 'M8 21h8', 'M12 17v4']
    },
    {
        slug: 'mail',
        key: 'MAIL',
        group: 'presence',
        icon: ['M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z', 'm22 7-10 6L2 7']
    },
    {
        slug: 'domains',
        key: 'DOMAINS',
        group: 'presence',
        icon: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', 'M2 12h20', 'M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z']
    },
    {
        slug: 'qr',
        key: 'QR',
        group: 'presence',
        icon: ['M4 3h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z', 'M16 3h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z', 'M4 15h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1z', 'M21 16h-3a2 2 0 0 0-2 2v3', 'M21 21v.01', 'M12 7v3a2 2 0 0 1-2 2H7', 'M3 12h.01', 'M12 3h.01', 'M12 16v.01', 'M16 12h1', 'M21 12v.01', 'M12 21v-1']
    },
    {
        slug: 'webapps',
        key: 'WEBAPPS',
        group: 'build',
        icon: ['M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z', 'M3 9h18', 'M9 21V9']
    },
    {
        slug: 'pwa',
        key: 'PWA',
        group: 'build',
        icon: ['M12 3v12', 'm7 10 5 5 5-5', 'M5 21h14']
    },
    {
        slug: 'mobile',
        key: 'MOBILE',
        group: 'build',
        icon: ['M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z', 'M11 18h2']
    },
    {
        slug: 'api',
        key: 'API',
        group: 'build',
        icon: ['m8 6-6 6 6 6', 'm16 6 6 6-6 6', 'm14 4-4 16']
    },
    {
        slug: 'mcp',
        key: 'MCP',
        group: 'build',
        icon: ['M12 8V4H8', 'M6 8h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z', 'M2 14h2', 'M20 14h2', 'M15 13v2', 'M9 13v2']
    },
    {
        slug: 'network',
        key: 'NETWORK',
        group: 'infra',
        icon: ['M16 16h6v6h-6z', 'M2 16h6v6H2z', 'M9 2h6v6H9z', 'M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3', 'M12 12V8']
    }
];

export const SERVICE_GROUPS: { id: ServiceGroup; labelKey: string }[] = [
    { id: 'presence', labelKey: 'SERVICES.GROUP_PRESENCE' },
    { id: 'build', labelKey: 'SERVICES.GROUP_BUILD' },
    { id: 'infra', labelKey: 'SERVICES.GROUP_INFRA' }
];

export function servicePath(slug: ServiceSlug): string {
    return `/services/${slug}`;
}

export function serviceUrl(slug: ServiceSlug, lang: Language): string {
    return mainSiteUrl(servicePath(slug), lang);
}

export function serviceBySlug(slug: string | null | undefined): ServiceDef | undefined {
    return SERVICES.find(service => service.slug === slug);
}