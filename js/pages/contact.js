// Contact page: email, location and profile links from data/profile.json.
(() => {
    const { esc, icon } = Site;
    const box = document.getElementById('contact');

    Site.profile.then(p => {
        const links = (p.socialLinks || []).filter(l => Site.filled(l.url));
        box.innerHTML = `
            <div class="panel">
                <ul class="contact-list">
                    ${Site.emailAddress(p.email)
                        ? `<li>${icon('email')}${Site.emailLink('', esc(Site.emailDisplay(p.email)))}</li>`
                        : `<li>${icon('email')}<span class="empty">[Email address goes in data/profile.json]</span></li>`}
                    ${p.location ? `<li>${icon('location')}<span>${esc(p.location)}</span></li>` : ''}
                    ${links.map(l => `<li>${icon(l.platform) || icon('link')}
                        <a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label || l.platform)}</a></li>`).join('')}
                </ul>
            </div>`;
    }).catch(error => {
        console.error(error);
        Site.showError(box, 'contact details');
    });
})();
