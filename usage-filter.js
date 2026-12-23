// ========== USAGE FILTER (Umami Cloud, anonymous page-view counting) ==========
// index.html, privacy.html and 404.html run this file as a plain script (no async, no defer) on
// the line right before the async Umami tag, at the absolute address /usage-filter.js so the 404
// page finds it at any depth. The parser inserts the tracker only after this script has run, so
// filterSitePayload already exists before the tracker can send anything, the first automatic
// page view included. The same pattern runs on Marko (md-he/usage-filter.js).
// The tag itself already drops the query string and the hash (data-exclude-search,
// data-exclude-hash), honours Do Not Track (data-do-not-track) and sends no cookies. This filter
// is the second net: it checks every send again and sends nothing it does not recognise.

// Page views, plus only the named events below. Every event name starts with "site-" and every
// property has a fixed list of values; anything else is refused. The page an event happened on
// comes from the event's own path, so no event carries a page name.
// 15.12.2026 (Ben: "know, for everything I publish, how many used it"). The pages under
// benefits-il.dev/<repo>/ (pages-gallery, benefits-library, agent-names, benefits-toolkit,
// bmad-install-guide, composio-ideas) load this same file from the site root.
//   site-arrive    - the visit came with ?s= or ?utm_source= naming a network from the list; this
//                    file sends it by itself on load. The query string never leaves, only this word.
//   site-download  - a file download button was pressed (which file).
//   site-copy-link - a guide's "copy link" button (a phone visitor sending it to the computer).
//   site-step-done - a guide step was ticked as done (which step number).
//   site-copy      - something was copied: a prompt, a name, a command, an idea (which kind only).
//   site-open      - the page's main way onward was pressed (which kind only).
//   site-join-sent - the course sign-up form was sent. The answers go to Ben, never to Umami.
const SITE_SOURCES = ['instagram', 'tiktok', 'facebook', 'youtube', 'linkedin', 'threads', 'x', 'whatsapp', 'mail'];
const ALLOWED_SITE_EVENTS = {
    'site-arrive': { source: SITE_SOURCES },
    'site-download': { file: ['whatsapp-plugin'] },
    'site-copy-link': {},
    'site-step-done': { step: ['1', '2', '3', '4'] },
    'site-copy': { what: ['prompt', 'name', 'command', 'idea'] },
    'site-open': { what: ['gallery-page', 'library-item', 'marketplace', 'platform'] },
    'site-join-sent': {}
};

// Reads ?s= or ?utm_source= and returns it only when it is one of SITE_SOURCES, otherwise ''.
// Short forms are accepted so links in posts stay short: ig, tt, fb, yt, li.
function readSiteSource() {
    try {
        const params = new URLSearchParams(location.search);
        const raw = String(params.get('s') || params.get('utm_source') || '').toLowerCase().trim();
        const short = { ig: 'instagram', tt: 'tiktok', fb: 'facebook', yt: 'youtube', li: 'linkedin', th: 'threads', wa: 'whatsapp' };
        const source = short[raw] || raw;
        return SITE_SOURCES.includes(source) ? source : '';
    } catch (err) {
        return '';
    }
}

// 23.12.2026: the same counts also go to Ben's own platform (the admin page "Publications"), beside
// Umami. One POST per page view and one per event, as plain text, with no cookie and no identifier;
// only the page's path and host, the network word, the referring site's origin and listed events.
// Only the live site sends, and Do Not Track is honoured. The answer is always an empty 204.
const PLATFORM_HIT = 'https://small-rook-417.eu-west-1.convex.site/pub/hit';
function sendToPlatform(body) {
    try {
        if (location.hostname !== 'benefits-il.dev') return;
        if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
        body.path = location.pathname;
        body.host = location.host;
        const sent = fetch(PLATFORM_HIT, { method: 'POST', keepalive: true, credentials: 'omit', cache: 'no-store',
            referrerPolicy: 'no-referrer', body: JSON.stringify(body) });
        if (sent && sent.catch) sent.catch(() => {});
    } catch (err) { /* counting never breaks the page */ }
}

// Sends one listed event once the async tracker is ready (it waits up to ~10 seconds, then
// gives up quietly). Every send still passes filterSitePayload. The platform gets it at once;
// 'site-arrive' stays with Umami, because the platform takes the network with the page view.
function trackSiteEvent(name, data) {
    if (name !== 'site-arrive' && isAllowedSiteEvent(name, data)) {
        const value = data ? Object.values(data)[0] : undefined;
        sendToPlatform({ events: [value === undefined ? [name] : [name, String(value)]] });
    }
    let tries = 0;
    (function attempt() {
        if (window.umami && typeof window.umami.track === 'function') {
            try { data ? window.umami.track(name, data) : window.umami.track(name); } catch (err) { }
            return;
        }
        if (++tries < 40) setTimeout(attempt, 250);
    })();
}

// True when `name` is a listed event and every property of `data` has a listed value.
function isAllowedSiteEvent(name, data) {
    if (typeof name !== 'string' || !Object.prototype.hasOwnProperty.call(ALLOWED_SITE_EVENTS, name)) return false;
    if (data === undefined || data === null) return true;
    if (typeof data !== 'object') return false;
    const allowed = ALLOWED_SITE_EVENTS[name];
    return Object.keys(data).every((key) =>
        Object.prototype.hasOwnProperty.call(allowed, key) && allowed[key].includes(data[key]));
}

// Named by the Umami tag's data-before-send: the tracker calls it before every send and sends
// nothing when it returns a falsy value. Page views and events both arrive as type 'event'; the
// tracker's other types ('identify', 'performance', 'error') never leave. It must never throw.
function filterSitePayload(type, payload) {
    try {
        if (type !== 'event' || !payload || typeof payload !== 'object') return false;
        // No identifier of any kind: the tag sets none, and a payload that carries one is dropped.
        if (payload.id !== undefined || payload.salt !== undefined) return false;
        if (typeof payload.url !== 'string' || /[?#]/.test(payload.url)) return false;
        // Only the referring site's origin leaves: never its path, query, hash or login.
        // A same-site referrer (the tracker turns it into a bare path) is dropped as well.
        let referrerOrigin = '';
        if (typeof payload.referrer === 'string' && /^https?:\/\//i.test(payload.referrer)) {
            try {
                const referrerUrl = new URL(payload.referrer);
                if (referrerUrl.protocol === 'http:' || referrerUrl.protocol === 'https:') {
                    referrerOrigin = referrerUrl.origin;
                }
            } catch (err) { referrerOrigin = ''; }
        }
        if (referrerOrigin) {
            payload.referrer = referrerOrigin;
        } else {
            delete payload.referrer;
        }
        if (payload.name === undefined) return payload;
        return isAllowedSiteEvent(payload.name, payload.data) ? payload : false;
    } catch (err) {
        return false;
    }
}

// The network a link named is counted on every page that loads this file, once per page load.
(function sendArrival() {
    const source = readSiteSource();
    const view = { view: true };
    if (source) view.source = source;
    try {
        const from = new URL(document.referrer);
        if (/^https?:$/.test(from.protocol) && from.host !== location.host) view.ref = from.origin;
    } catch (err) { /* no referrer */ }
    sendToPlatform(view);
    if (source) trackSiteEvent('site-arrive', { source });
})();
