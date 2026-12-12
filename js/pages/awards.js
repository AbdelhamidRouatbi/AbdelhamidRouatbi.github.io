// Awards page, from data/awards.json (shown in the order of the file).
(() => {
    const { esc, icon } = Site;
    const box = document.getElementById('awards');

    Site.json('data/awards.json').then(({ awards }) => {
        box.className = 'cards';
        box.innerHTML = (awards || []).length ? awards.map(a => `
            <article class="panel card">
                <h3>${esc(a.name)}</h3>
                <div class="meta">${[a.organization, a.year].filter(Boolean).map(esc).join(' · ')}</div>
                ${a.amount ? `<div class="amount">${icon('award')} ${esc(a.amount)}</div>` : ''}
                ${a.description ? `<p class="meta">${esc(a.description)}</p>` : ''}
            </article>`).join('') : '<p class="empty">Nothing here yet.</p>';
    }).catch(error => {
        console.error(error);
        Site.showError(box, 'awards');
    });
})();
