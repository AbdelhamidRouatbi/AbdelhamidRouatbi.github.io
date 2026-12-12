// Service page: one panel per section of data/service.json. Empty sections are hidden.
(() => {
    const { esc } = Site;
    const box = document.getElementById('service');

    Site.json('data/service.json').then(({ sections }) => {
        const used = (sections || []).filter(s => (s.entries || []).length);
        box.className = 'timeline';
        box.innerHTML = used.length ? used.map(s => `
            <article class="panel">
                <h2 class="section-title">${esc(s.title)}</h2>
                <div class="timeline">
                    ${s.entries.map(e => `
                        <div class="entry">
                            <div class="when">${esc(e.year)}</div>
                            <div>${(e.items || []).map(i => `<p>${esc(i)}</p>`).join('')}</div>
                        </div>`).join('')}
                </div>
            </article>`).join('') : '<p class="empty">Nothing here yet.</p>';
    }).catch(error => {
        console.error(error);
        Site.showError(box, 'service');
    });
})();
