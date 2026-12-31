/**
    * @author EliasDH Team
    * @see https://eliasdh.com
    * @since 05/11/2026
**/

import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_URL = 'https://status.eliasdh.com';
const DEFAULT_LANGUAGE = 'nl';
const LANGUAGES = ['nl', 'fr', 'en', 'de', 'es'];
const LOCALES = { nl: 'nl_BE', fr: 'fr_BE', en: 'en_GB', de: 'de_DE', es: 'es_ES' };
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const index = join(dist, 'index.html');

if (!existsSync(index)) {
    console.error(`postbuild: ${index} not found, run "ng build" first.`);
    process.exit(1);
}

const pageUrl = lang => (lang === DEFAULT_LANGUAGE ? `${SITE_URL}/` : `${SITE_URL}/${lang}`);
const template = readFileSync(index, 'utf8');

function replaceOnce(html, pattern, value) {
    if (!pattern.test(html)) throw new Error(`postbuild: ${pattern} not found in index.html`);
    return html.replace(pattern, (match, before, after) => `${before}${value}${after}`);
}

function localizedPage(lang) {
    const texts = JSON.parse(readFileSync(new URL(`../src/assets/i18n/${lang}.json`, import.meta.url), 'utf8'));
    const description = texts.SEO.STATUS.DESCRIPTION.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    const links = [...LANGUAGES.map(l => [l, pageUrl(l)]), ['x-default', pageUrl(DEFAULT_LANGUAGE)]]
        .map(([hreflang, href]) => `<link rel="alternate" hreflang="${hreflang}" href="${href}">`)
        .join('');
    let html = replaceOnce(template, /(<html lang=")[^"]*(")/, lang);
    html = replaceOnce(html, /(<meta name="description" content=")[^"]*(")/, description);
    html = replaceOnce(html, /(<meta property="og:description" content=")[^"]*(")/, description);
    html = replaceOnce(html, /(<meta name="twitter:description" content=")[^"]*(")/, description);
    html = replaceOnce(html, /(<meta property="og:url" content=")[^"]*(")/, pageUrl(lang));
    html = replaceOnce(html, /(<meta property="og:locale" content=")[^"]*(")/, LOCALES[lang]);
    return html.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${pageUrl(lang)}">${links}`);
}

writeFileSync(join(dist, '404.html'), template);

for (const lang of LANGUAGES) {
    if (lang === DEFAULT_LANGUAGE) {
        writeFileSync(index, localizedPage(lang));
        continue;
    }
    mkdirSync(join(dist, lang), { recursive: true });
    writeFileSync(join(dist, lang, 'index.html'), localizedPage(lang));
}

mkdirSync(join(dist, DEFAULT_LANGUAGE), { recursive: true });
writeFileSync(join(dist, DEFAULT_LANGUAGE, 'index.html'), `<!DOCTYPE html><html lang="${DEFAULT_LANGUAGE}"><head><meta charset="utf-8"><title>EliasDH - Status</title><link rel="canonical" href="${pageUrl(DEFAULT_LANGUAGE)}"><meta http-equiv="refresh" content="0; url=/"></head><body><a href="/">EliasDH - Status</a></body></html>`);

const alternates = [
    ...LANGUAGES.map(l => `        <xhtml:link rel="alternate" hreflang="${l}" href="${pageUrl(l)}"/>`),
    `        <xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl(DEFAULT_LANGUAGE)}"/>`
].join('\n');

writeFileSync(join(dist, 'sitemap.xml'), [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...LANGUAGES.map(l => `    <url>\n        <loc>${pageUrl(l)}</loc>\n${alternates}\n    </url>`),
    '</urlset>',
    ''
].join('\n'));

writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

console.log(`postbuild: wrote 404.html, ${LANGUAGES.length} language pages, sitemap.xml and robots.txt`);