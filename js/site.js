// Shared by every page: theme toggle, navigation bar, footer and small helpers.
// Page scripts in js/pages/ use the global `Site` object defined here.
// Needs js/icons.js to be loaded first.

const Site = (() => {
    // Navigation bar, in order. To add a page: copy an existing .html file,
    // give it its own script in js/pages/, and add a line here.
    const NAV = [
        { href: 'index.html',        label: 'Home' },
        { href: 'publications.html', label: 'Publications' },
        { href: 'experience.html',   label: 'Experience' },
        { href: 'teaching.html',     label: 'Teaching & Talks' },
        { href: 'service.html',      label: 'Service' },
        { href: 'awards.html',       label: 'Awards' },
        { href: 'contact.html',      label: 'Contact' }
    ];

    const THEME_KEY = 'theme';     // localStorage key, shared with the snippet in each page's <head>
    const DEFAULT_THEME = 'light';  // used until the visitor picks one

    // ------------------------------------------------------------ helpers
    const esc = value => String(value ?? '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

    function icon(name, extraClass = '') {
        const cls = `icon ${extraClass}`.trim();
        if (ICONS.filled[name]) {
            return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS.filled[name]}</svg>`;
        }
        if (ICONS.outline[name]) {
            return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" style="fill:none" stroke="currentColor"
                stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS.outline[name]}</svg>`;
        }
        return '';
    }

    async function json(path) {
        const response = await fetch(path, { cache: 'no-cache' });
        if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
        return response.json();
    }

    // Every page needs the profile (for the nav and footer), so load it once here.
    const profile = json('data/profile.json');

    function showError(container, what) {
        if (container) container.innerHTML = `<div class="error-box">Could not load ${esc(what)}. Please refresh the page.</div>`;
    }

    // Placeholder values look like "[Your Name]". They still display, so you can
    // see where content is missing, but links built from them are skipped.
    const isPlaceholder = value => typeof value === 'string' && /^\[.*\]$/.test(value.trim());
    const filled = value => Boolean(value) && !isPlaceholder(value);

    // -------------------------------------------------------------- email
    // profile.json stores the address as { "user": "...", "domain": "..." } so it never
    // appears whole in any file or page. The mailto: link is built only on click.
    const emailAddress = email => email && filled(email.user) && filled(email.domain)
        ? `${email.user}@${email.domain}` : '';
    const emailDisplay = email => emailAddress(email)
        ? `${email.user} [at] ${email.domain.replace(/\./g, ' [dot] ')}` : '';
    const emailLink = (className, inner, attrs = '') =>
        `<a class="${className} js-email" href="contact.html" ${attrs}>${inner}</a>`;

    document.addEventListener('click', async event => {
        const link = event.target.closest('.js-email');
        if (!link) return;
        event.preventDefault();
        const address = emailAddress((await profile).email);
        if (address) window.location.href = `mailto:${address}`;
    });

    // Social links with an empty or placeholder url are hidden.
    function socialLinks(links, className = 'icon-btn') {
        return (links || [])
            .filter(link => filled(link.url))
            .map(link => {
                const label = esc(link.label || link.platform);
                return `<a class="${className}" href="${esc(link.url)}" target="_blank" rel="noopener"
                           title="${label}" aria-label="${label}">${icon(link.platform) || icon('link')}</a>`;
            }).join('');
    }

    // -------------------------------------------------------------- theme
    const currentTheme = () => document.documentElement.dataset.theme || DEFAULT_THEME;

    function setTheme(theme) {
        document.documentElement.dataset.theme = theme;
        try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* storage blocked */ }
    }

    // Keep tabs in step, and fix pages restored from the Back/Forward cache.
    function applySavedTheme() {
        let saved = null;
        try { saved = localStorage.getItem(THEME_KEY); } catch (e) { /* storage blocked */ }
        document.documentElement.dataset.theme = saved === 'light' || saved === 'dark' ? saved : DEFAULT_THEME;
    }
    window.addEventListener('pageshow', applySavedTheme);
    window.addEventListener('storage', event => { if (event.key === THEME_KEY) applySavedTheme(); });

    // ---------------------------------------------------------- nav/footer
    function renderNav(p) {
        const nav = document.querySelector('nav.site-nav');
        if (!nav) return;
        const here = window.location.pathname.split('/').pop() || 'index.html';
        nav.innerHTML = `
            <div class="wrap">
                <a class="brand" href="index.html">${esc(p.name || 'Home')}</a>
                <ul class="nav-links" id="nav-links">
                    ${NAV.map(page => `<li><a href="${page.href}"${page.href === here ? ' aria-current="page"' : ''}>${esc(page.label)}</a></li>`).join('')}
                </ul>
                <div class="nav-tools">
                    ${filled(p.cv) ? `<a class="btn sm" href="${esc(p.cv)}" target="_blank" rel="noopener">${icon('download')}CV</a>` : ''}
                    <button class="icon-btn theme-toggle" type="button" aria-label="Switch light or dark theme" title="Switch light or dark theme">
                        ${icon('sun', 'icon-sun')}${icon('moon', 'icon-moon')}
                    </button>
                    <button class="icon-btn menu-btn" type="button" aria-label="Menu" aria-controls="nav-links" aria-expanded="false">${icon('menu')}</button>
                </div>
            </div>`;

        nav.querySelector('.theme-toggle').addEventListener('click',
            () => setTheme(currentTheme() === 'dark' ? 'light' : 'dark'));
        const menu = nav.querySelector('.menu-btn');
        menu.addEventListener('click', () => {
            const open = nav.classList.toggle('open');
            menu.setAttribute('aria-expanded', String(open));
        });
    }

    function renderFooter(p) {
        const footer = document.querySelector('footer.site-footer');
        if (!footer) return;
        footer.innerHTML = `
            <div class="wrap">
                <div>&copy; ${new Date().getFullYear()} ${esc(p.name || '')}</div>
                <div class="social">
                    ${emailAddress(p.email) ? emailLink('icon-btn', icon('email'), 'title="Email" aria-label="Email"') : ''}
                    ${socialLinks(p.socialLinks)}
                </div>
            </div>`;
    }

    // Turn colour transitions on only after the page has been painted with the
    // right theme. requestAnimationFrame waits while the tab is in the background.
    requestAnimationFrame(() => requestAnimationFrame(() =>
        document.documentElement.classList.add('theme-ready')));

    document.addEventListener('DOMContentLoaded', async () => {
        try {
            const p = await profile;
            renderNav(p);
            renderFooter(p);
            // "Page | Your Name" in the browser tab
            const page = document.body.dataset.pageTitle;
            document.title = page ? `${page} | ${p.name}` : `${p.name} | ${p.title || ''}`.replace(/ \| $/, '');
        } catch (error) {
            console.error('Could not load data/profile.json:', error);
            renderNav({});
        }
    });

    return { esc, icon, json, profile, showError, isPlaceholder, filled,
             emailAddress, emailDisplay, emailLink, socialLinks };
})();
