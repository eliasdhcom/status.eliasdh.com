/**
    * @author EliasDH Team
    * @see https://eliasdh.com
    * @since 28/12/2026
**/

const test = require('node:test');
const assert = require('node:assert/strict');
const { parseBlogs, statusCard, blogsCard, THEMES } = require('../src/cards');

const days = Array.from({ length: 90 }, (_, index) => ({ date: `day-${index}`, up: 10, degraded: 0, down: 0 }));

function report(overrides = {}) {
    return {
        overall: 'operational',
        generatedAt: '2026-12-28T10:50:36.731Z',
        services: [
            { id: 'website', status: 'operational', uptime: { days30: 99.95, days90: 99 }, days },
            { id: 'mail', status: 'operational', uptime: { days30: 100, days90: 100 }, days }
        ],
        ...overrides
    };
}

function page(blogPost) {
    return `<script type="application/ld+json">${JSON.stringify({ '@graph': [{ '@type': 'WebPage' }, { '@type': 'Blog', blogPost }] })}</script>`;
}

test('statusCard shows the uptime and 30 days', () => {
    const card = statusCard(report(), THEMES.dark, '');
    assert.match(card, />99\.95%</);
    assert.match(card, />last check 28 Dec, 11:50</);
    assert.match(card, />All systems operational</);
    assert.equal(card.split('height="40"').length - 1, 30);
});

test('statusCard shows a disruption', () => {
    const services = report().services;
    services[1] = { ...services[1], status: 'outage' };
    const card = statusCard(report({ overall: 'outage', services }), THEMES.light, '');
    assert.match(card, />We are working on a disruption</);
});

test('statusCard handles a service without measurements', () => {
    const empty = days.map(day => ({ ...day, up: 0 }));
    const card = statusCard(report({ services: [{ id: 'website', status: 'operational', uptime: { days30: null, days90: null }, days: empty }] }), THEMES.dark, '');
    assert.doesNotMatch(card, /null|NaN|undefined/);
});

test('parseBlogs returns the three newest blogs', () => {
    const blogs = parseBlogs(page([
        { headline: 'Old', datePublished: '2026-01-01' },
        { headline: 'Newest', datePublished: '2026-04-01' },
        { headline: 'Third', datePublished: '2026-02-01' },
        { headline: 'Second', datePublished: '2026-03-01' },
        { headline: 'No date' }
    ]));
    assert.deepEqual(blogs.map(blog => blog.title), ['Newest', 'Second', 'Third']);
});

test('blogsCard escapes titles and falls back without blogs', () => {
    const card = blogsCard([{ title: '<script>alert("x")</script> & more', date: '2026-12-03' }], THEMES.dark, '');
    assert.doesNotMatch(card, /<script/);
    assert.match(card, /&lt;script&gt;/);
    assert.match(card, />3 December 2026</);
    assert.match(blogsCard([], THEMES.dark, ''), /Read our guides on eliasdh\.com/);
});