// Teaching & Talks page, from data/teaching.json.
(() => {
    const { esc } = Site;
    const title = (text, link) => Site.filled(link)
        ? `<a href="${esc(link)}" target="_blank" rel="noopener">${esc(text)}</a>` : esc(text);

    const course = t => `
        <article class="panel entry">
            <div class="when">${esc(t.term)}</div>
            <div>
                <h3>${title(t.title, t.link)}</h3>
                <div class="where">${esc(t.role)}${t.institution ? `, ${esc(t.institution)}` : ''}</div>
                ${t.description ? `<p class="meta">${esc(t.description)}</p>` : ''}
            </div>
        </article>`;

    const talk = t => `
        <article class="panel entry">
            <div class="when">${esc(t.year)}</div>
            <div>
                <h3>${title(t.title, t.link)}</h3>
                <div class="meta">${esc(t.venue)}</div>
            </div>
        </article>`;

    function fill(id, list, render) {
        const box = document.getElementById(id);
        if (!(list || []).length) { box.closest('section').hidden = true; return; }
        box.className = 'timeline';
        box.innerHTML = list.map(render).join('');
    }

    Site.json('data/teaching.json').then(data => {
        fill('teaching', data.teaching, course);
        // Optional sentence shown under the "Teaching" heading
        if (data.teachingIntro && (data.teaching || []).length) {
            const intro = document.createElement('p');
            intro.className = 'section-intro';
            intro.textContent = data.teachingIntro;
            document.getElementById('teaching').before(intro);
        }
        fill('talks', data.talks, talk);
    }).catch(error => {
        console.error(error);
        Site.showError(document.getElementById('teaching'), 'teaching');
        document.getElementById('talks').innerHTML = '';
    });
})();
