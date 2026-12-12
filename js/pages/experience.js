// Experience page: positions and education, both from data/career.json.
(() => {
    const { esc } = Site;
    // Descriptions and details show as plain paragraphs: a string is one paragraph,
    // a list gives one paragraph per item.
    const body = value => [].concat(value || []).filter(Boolean).map(x => `<p>${esc(x)}</p>`).join('');

    const position = e => `
        <article class="panel entry">
            <div class="when">${esc(e.period)}</div>
            <div>
                <h3>${esc(e.position)}</h3>
                <div class="where">${esc(e.organization)}</div>
                ${e.location ? `<div class="meta">${esc(e.location)}</div>` : ''}
                ${body(e.description)}
            </div>
        </article>`;

    const degree = e => `
        <article class="panel entry">
            <div class="when">${esc(e.period)}</div>
            <div>
                <h3>${esc(e.degree)}</h3>
                <div class="where">${esc(e.institution)}</div>
                ${e.location ? `<div class="meta">${esc(e.location)}</div>` : ''}
                ${e.advisors ? `<div class="meta">Supervised by ${esc(e.advisors)}</div>` : ''}
                ${body(e.details)}
            </div>
        </article>`;

    function fill(id, list, render) {
        const box = document.getElementById(id);
        box.className = 'timeline';
        box.innerHTML = (list || []).length ? list.map(render).join('') : '<p class="empty">Nothing here yet.</p>';
    }

    Site.json('data/career.json').then(data => {
        fill('experience', data.experience, position);
        fill('education', data.education, degree);
    }).catch(error => {
        console.error(error);
        Site.showError(document.getElementById('experience'), 'experience');
        document.getElementById('education').innerHTML = '';
    });
})();
