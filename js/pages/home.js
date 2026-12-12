// Home page: header, about, research interests, news and selected publications.
(() => {
    const { esc, icon } = Site;

    async function renderProfile() {
        try {
            const p = await Site.profile;
            document.getElementById('hero-affiliation').textContent = p.affiliation || '';
            document.getElementById('hero-name').textContent = p.credentials ? `${p.name}, ${p.credentials}` : p.name;
            document.getElementById('hero-title').textContent = p.title || '';
            document.getElementById('hero-tagline').innerHTML = (p.tagline || [])
                .map(t => `<span class="chip">${esc(t)}</span>`).join('');
            document.getElementById('hero-actions').innerHTML = `
                ${Site.filled(p.cv) ? `<a class="btn primary" href="${esc(p.cv)}" target="_blank" rel="noopener">${icon('download')}Download CV</a>` : ''}
                ${Site.emailAddress(p.email) ? Site.emailLink('btn', `${icon('email')}Get in touch`) : ''}
                ${Site.socialLinks(p.socialLinks)}`;

            const img = document.getElementById('hero-photo');
            if (p.photo) img.src = p.photo;
            img.alt = `Photo of ${p.name}`;

            // Bio paragraphs may hold simple HTML such as links: it comes from your own file.
            document.getElementById('about').innerHTML = [].concat(p.bio || [])
                .filter(Boolean).map(par => `<p>${par}</p>`).join('');
            document.getElementById('interests').innerHTML = (p.researchInterests || [])
                .map(i => `<span class="chip">${esc(i)}</span>`).join('');
        } catch (error) {
            console.error(error);
            Site.showError(document.getElementById('about'), 'the profile');
        }
    }

    async function renderNews() {
        const list = document.getElementById('news');
        try {
            const { news, show } = await Site.json('data/news.json');
            // "show": false in data/news.json hides the whole News section
            if (show === false) { list.closest('section').hidden = true; return; }
            // News items may hold simple HTML (<strong>, <a>): it comes from your own file.
            list.innerHTML = news.length
                ? news.map(n => `<li><span class="date">${esc(n.date)}</span><span>${n.content}</span></li>`).join('')
                : '<li class="empty">No news yet.</li>';
        } catch (error) {
            console.error(error);
            Site.showError(list, 'news');
        }
    }

    async function renderSelected() {
        const box = document.getElementById('selected');
        try {
            const selected = (await Publications.load()).filter(p => p.selected);
            box.replaceChildren(...selected.map(Publications.render));
            if (!selected.length) document.getElementById('selected-section').hidden = true;
        } catch (error) {
            console.error(error);
            Site.showError(box, 'publications');
        }
    }

    renderProfile();
    renderNews();
    renderSelected();
})();
