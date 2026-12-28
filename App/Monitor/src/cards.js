/**
    * @author EliasDH Team
    * @see https://eliasdh.com
    * @since 28/12/2026
**/

const fs = require('node:fs');
const path = require('node:path');

const USAGE = 'Usage: node src/cards.js [--report status.json] [--out cards]';
const BLOGS_URL = 'https://eliasdh.com/en/blogs';
const FETCH_TIMEOUT_MS = 10000;
const FONT_DIR = path.join(__dirname, '..', '..', 'Frontend', 'src', 'assets', 'fonts');
const FONT_FILES = { 400: 'roboto-latin.woff2', 700: 'roboto-latin-700.woff2' };
const FONT_FAMILY = "'EDH Roboto', Roboto, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
const WIDTH = 880;
const BAR_DAYS = 30;
const BAR_START = 230;
const MAX_BLOGS = 3;
const MAX_TITLE_LENGTH = 80;

const THEMES = {
    dark: { text: '#e6edf3', muted: '#9198a1', line: '#21262d', accent: '#4f94f0', ok: '#3fb950', degraded: '#d29922', down: '#f85149', none: '#30363d' },
    light: { text: '#1f2328', muted: '#59636e', line: '#eaeef2', accent: '#4f94f0', ok: '#1a7f37', degraded: '#9a6700', down: '#cf222e', none: '#d0d7de' }
};

const OVERALL = {
    operational: { color: 'ok', text: 'All systems operational' },
    degraded: { color: 'degraded', text: 'Some services are slower than usual' },
    outage: { color: 'down', text: 'We are working on a disruption' }
};

function escapeXml(value) {
    return String(value).replace(/[\u0000-\u001f]+/g, ' ').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function shorten(value) {
    const text = String(value).trim();
    return text.length > MAX_TITLE_LENGTH ? `${text.slice(0, MAX_TITLE_LENGTH - 1).trimEnd()}\u2026` : text;
}

function formatDate(date) {
    return new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Brussels', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(date));
}

function formatDateTime(date) {
    return new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Brussels', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(date));
}

function dayColor(day) {
    const total = day.up + day.degraded + day.down;
    if (total === 0) return 'none';
    if (day.down / total >= 0.01) return 'down';
    if (day.down > 0 || day.degraded / total >= 0.02) return 'degraded';
    return 'ok';
}

function fontFaces() {
    return Object.entries(FONT_FILES).map(([weight, file]) => {
        const data = fs.readFileSync(path.join(FONT_DIR, file)).toString('base64');
        return `@font-face{font-family:'EDH Roboto';font-weight:${weight};src:url(data:font/woff2;base64,${data}) format('woff2')}`;
    }).join('');
}

function text(x, y, size, fill, value, options = {}) {
    const { weight = 400, anchor = 'start' } = options;
    return `<text x="${x}" y="${y}" font-family="${FONT_FAMILY}" font-weight="${weight}" font-size="${size}" text-anchor="${anchor}" fill="${fill}">${escapeXml(value)}</text>`;
}

function heading(theme, title) {
    return [
        text(0, 30, 24, theme.text, title, { weight: 700 }),
        `<rect x="0" y="44" width="36" height="3" rx="1.5" fill="${theme.accent}"/>`
    ];
}

function svg(height, title, description, fonts, body) {
    return [
        `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${height}" viewBox="0 0 ${WIDTH} ${height}" role="img" aria-labelledby="title desc">`,
        `<title id="title">${escapeXml(title)}</title>`,
        `<desc id="desc">${escapeXml(description)}</desc>`,
        `<style>${fonts}</style>`,
        ...body,
        '</svg>'
    ].join('\n');
}

function statusCard(report, theme, fonts) {
    const website = report.services.find(service => service.id === 'website') ?? report.services[0];
    const overall = OVERALL[report.overall] ?? OVERALL.outage;
    const uptime = website.uptime.days30 === null ? '\u2013' : `${website.uptime.days30}%`;
    const days = website.days.slice(-BAR_DAYS);
    const slot = (WIDTH - BAR_START + 6) / days.length;
    const bars = days.map((day, index) => `<rect x="${(BAR_START + index * slot).toFixed(2)}" y="72" width="${(slot - 6).toFixed(2)}" height="40" rx="2.5" fill="${theme[dayColor(day)]}"/>`);
    const description = `${overall.text}. ${uptime} uptime of eliasdh.com over the last ${BAR_DAYS} days.`;

    return svg(150, 'Status', description, fonts, [
        ...heading(theme, 'Status'),
        `<circle cx="${WIDTH - 6}" cy="24" r="6" fill="${theme[overall.color]}"/>`,
        text(WIDTH - 22, 30, 17, theme.text, overall.text, { anchor: 'end' }),
        text(0, 106, 40, theme.text, uptime, { weight: 700 }),
        text(0, 136, 15, theme.muted, `uptime, last ${BAR_DAYS} days`),
        ...bars,
        text(BAR_START, 136, 15, theme.muted, `${BAR_DAYS} days ago`),
        text(WIDTH, 136, 15, theme.muted, `last check ${formatDateTime(report.generatedAt)}`, { anchor: 'end' })
    ]);
}

function blogsCard(blogs, theme, fonts) {
    const rows = blogs.length > 0
        ? blogs.map(blog => ({ title: shorten(blog.title), date: formatDate(blog.date) }))
        : [{ title: 'Read our guides on eliasdh.com', date: '' }];
    const body = rows.flatMap((row, index) => {
        const y = 90 + index * 46;
        return [
            ...(index > 0 ? [`<line x1="0" y1="${y - 24}" x2="${WIDTH}" y2="${y - 24}" stroke="${theme.line}"/>`] : []),
            `<circle cx="5" cy="${y - 5}" r="3.5" fill="${theme.accent}"/>`,
            text(20, y, 17, theme.text, row.title),
            ...(row.date ? [text(WIDTH, y, 15, theme.muted, row.date, { anchor: 'end' })] : [])
        ];
    });
    const description = `Newest blogs: ${rows.map(row => row.title).join('; ')}`;
    return svg(70 + rows.length * 46, 'From our blog', description, fonts, [...heading(theme, 'From our blog'), ...body]);
}

function parseBlogs(html) {
    const blogs = [];
    for (const [, json] of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
        const data = JSON.parse(json);
        for (const item of [data].flat().flatMap(entry => entry['@graph'] ?? entry)) {
            if (item['@type'] !== 'Blog') continue;
            for (const post of item.blogPost ?? []) {
                if (post.headline && !Number.isNaN(Date.parse(post.datePublished))) blogs.push({ title: post.headline, date: post.datePublished });
            }
        }
    }
    return blogs.sort((a, b) => b.date.localeCompare(a.date)).slice(0, MAX_BLOGS);
}

async function loadBlogs() {
    try {
        const response = await fetch(BLOGS_URL, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return parseBlogs(await response.text());
    } catch (error) {
        console.warn(`Could not read the blogs: ${error.message}`);
        return [];
    }
}

function parseArgs(argv) {
    const args = { report: 'status.json', out: 'cards' };
    for (let i = 0; i < argv.length; i++) {
        if (['--report', '--out'].includes(argv[i]) && argv[i + 1]) args[argv[i].slice(2)] = argv[++i];
        else throw new Error(`Unknown or incomplete argument "${argv[i]}". ${USAGE}`);
    }
    return args;
}

async function main(argv = process.argv.slice(2)) {
    const args = parseArgs(argv);
    const report = JSON.parse(fs.readFileSync(args.report, 'utf8'));
    const blogs = await loadBlogs();
    const fonts = fontFaces();
    fs.mkdirSync(args.out, { recursive: true });
    for (const [name, theme] of Object.entries(THEMES)) {
        fs.writeFileSync(path.join(args.out, `status-${name}.svg`), statusCard(report, theme, fonts));
        fs.writeFileSync(path.join(args.out, `blogs-${name}.svg`), blogsCard(blogs, theme, fonts));
    }
    console.log(`Wrote the status and blogs cards (${blogs.length} blogs) to ${args.out}.`);
}

if (require.main === module) {
    main().catch(error => {
        console.error(error.message);
        process.exit(1);
    });
}

module.exports = { main, parseArgs, parseBlogs, statusCard, blogsCard, THEMES };