// Publications page: filter buttons and entries grouped by year.
(() => {
    const { esc } = Site;
    const list = document.getElementById('publications');
    const filters = document.getElementById('filters');

    function draw(pubs, category) {
        const shown = category === 'all' ? pubs : pubs.filter(p => p.category === category);
        const years = [...new Set(shown.map(p => p.year || 'Undated'))]
            .sort((a, b) => (parseInt(b) || 0) - (parseInt(a) || 0));
        list.replaceChildren(...years.map(year => {
            const group = document.createElement('section');
            group.className = 'year-group';
            group.innerHTML = `<h2>${esc(year)}</h2><div class="pubs"></div>`;
            group.querySelector('.pubs').append(...shown.filter(p => (p.year || 'Undated') === year).map(Publications.render));
            return group;
        }));
        if (!shown.length) list.innerHTML = '<p class="empty">No publications yet.</p>';
    }

    (async () => {
        try {
            const pubs = await Publications.load();
            const known = Object.keys(Publications.CATEGORY_LABELS);
            const present = [...new Set(pubs.map(p => p.category))]
                .sort((a, b) => (known.indexOf(a) + 1 || 99) - (known.indexOf(b) + 1 || 99));
            const count = c => c === 'all' ? pubs.length : pubs.filter(p => p.category === c).length;

            document.getElementById('pub-intro').textContent =
                `${pubs.length} publication${pubs.length === 1 ? '' : 's'}.`;
            filters.innerHTML = ['all', ...present].map(c => `
                <button class="btn sm" type="button" data-category="${esc(c)}" aria-pressed="${c === 'all'}">
                    ${c === 'all' ? 'All' : esc(Publications.categoryLabel(c))} (${count(c)})
                </button>`).join('');
            if (present.length < 2) filters.hidden = true;

            filters.addEventListener('click', event => {
                const button = event.target.closest('button');
                if (!button) return;
                filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
                draw(pubs, button.dataset.category);
            });
            draw(pubs, 'all');
        } catch (error) {
            console.error(error);
            Site.showError(list, 'publications');
        }
    })();
})();
