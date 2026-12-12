// Reads data/publications.bib and renders publication cards.
// Used by publications.html and by "Selected publications" on the home page.
// Contains a small BibTeX reader, so no outside library is needed. It understands
// what Google Scholar, DBLP and DOI pages export; @string and @preamble are skipped.

const Publications = (() => {
    const FILE = 'data/publications.bib';
    const { esc } = Site;

    // Filter buttons appear in this order. A category not listed here (set with
    // category = {...} in the .bib file) still gets a button, after these.
    const CATEGORY_LABELS = {
        journal: 'Journal',
        conference: 'Conference',
        workshop: 'Workshop',
        preprint: 'Preprint',
        thesis: 'Thesis',
        other: 'Other'
    };

    const CATEGORY_BY_TYPE = {
        article: 'journal',
        inproceedings: 'conference', conference: 'conference', incollection: 'conference',
        phdthesis: 'thesis', mastersthesis: 'thesis', thesis: 'thesis',
        misc: 'preprint', unpublished: 'preprint', techreport: 'preprint', online: 'preprint'
    };

    const categoryLabel = c => CATEGORY_LABELS[c] || c.charAt(0).toUpperCase() + c.slice(1);

    // ------------------------------------------------------- BibTeX reader
    function parseBibtex(text) {
        // Drop % comment lines first, so an "@" inside a comment is never read as an entry.
        text = text.split(/\r?\n/).filter(line => !/^\s*%/.test(line)).join('\n');
        const entries = [];
        let i = 0;

        while ((i = text.indexOf('@', i)) !== -1) {
            const head = /^@\s*(\w+)\s*([{(])/.exec(text.slice(i));
            if (!head) { i++; continue; }
            const type = head[1].toLowerCase();
            const close = head[2] === '{' ? '}' : ')';
            let pos = i + head[0].length;
            const end = findClosing(text, pos - 1, head[2], close);
            const body = text.slice(pos, end);
            i = end + 1;
            if (['comment', 'string', 'preamble'].includes(type)) continue;

            const comma = body.indexOf(',');
            if (comma === -1) continue;
            entries.push({ type, key: body.slice(0, comma).trim(), fields: parseFields(body.slice(comma + 1)) });
        }
        return entries;
    }

    function findClosing(text, openPos, open, close) {
        let depth = 0;
        for (let k = openPos; k < text.length; k++) {
            if (text[k] === '\\') { k++; continue; }
            if (text[k] === open || (open === '(' && text[k] === '{')) depth++;
            else if (text[k] === close || (open === '(' && text[k] === '}')) { if (--depth === 0) return k; }
        }
        return text.length;
    }

    function parseFields(body) {
        const fields = {};
        let k = 0;
        while (k < body.length) {
            const m = /^[\s,]*([\w-]+)\s*=\s*/.exec(body.slice(k));
            if (!m) break;
            const name = m[1].toLowerCase();
            k += m[0].length;
            let value = '';
            // A value may be {braced}, "quoted" or a bare word/number, joined with #
            for (;;) {
                const c = body[k];
                if (c === '{') {
                    const end = findClosing(body, k, '{', '}');
                    value += body.slice(k + 1, end); k = end + 1;
                } else if (c === '"') {
                    let depth = 0, j = k + 1;
                    for (; j < body.length; j++) {
                        if (body[j] === '\\') { j++; continue; }
                        if (body[j] === '{') depth++;
                        else if (body[j] === '}') depth--;
                        else if (body[j] === '"' && depth === 0) break;
                    }
                    value += body.slice(k + 1, j); k = j + 1;
                } else {
                    const bare = /^[^,#}\s]+/.exec(body.slice(k));
                    if (bare) { value += bare[0]; k += bare[0].length; }
                }
                const hash = /^\s*#\s*/.exec(body.slice(k));
                if (!hash) break;
                k += hash[0].length;
            }
            fields[name] = value.replace(/\s+/g, ' ').trim();
        }
        return fields;
    }

    // -------------------------------------------------- LaTeX -> HTML text
    const ACCENTS = { "'": '́', '`': '̀', '^': '̂', '"': '̈', '~': '̃',
                      '=': '̄', '.': '̇', c: '̧', u: '̆', v: '̌', H: '̋', k: '̨' };
    const SYMBOLS = { '\\ss': 'ß', '\\o': 'ø', '\\O': 'Ø', '\\ae': 'æ', '\\AE': 'Æ', '\\aa': 'å', '\\AA': 'Å',
                      '\\l': 'ł', '\\L': 'Ł', '\\i': 'ı', '\\oe': 'œ', '\\OE': 'Œ' };

    // Returns safe HTML: everything is escaped, then only \emph, \textit, \textbf,
    // ^{...} and _{...} become <i>, <b>, <sup>, <sub>, and \href{https://...}{text}
    // becomes a link.
    function latexToHtml(value) {
        // Set links aside first, so the clean-up below cannot alter their addresses.
        const links = [];
        value = String(value || '').replace(/\\href\{(https?:\/\/[^{}\s]+)\}\{([^{}]*)\}/g, (_, url, text) => {
            links.push([url, text]);
            return `\u0000${links.length - 1}\u0000`;
        });
        // Accented letters first, while quotes are still raw: {\'e}, \"{o}, \c c ...
        let s = String(value || '')
            .replace(/\{?\\([`'^"~=.])\s*\{?\\?([a-zA-Z])\}?\}?/g,
                (_, accent, letter) => (letter + ACCENTS[accent]).normalize('NFC'))
            .replace(/\{?\\([cuvHk])(?:\s+|\{)\\?([a-zA-Z])\}?\}?/g,
                (_, accent, letter) => (letter + ACCENTS[accent]).normalize('NFC'))
            .replace(/\\(ss|o|O|ae|AE|aa|AA|l|L|i|oe|OE)(?![a-zA-Z])\s*/g, m => SYMBOLS[m.trim()] || m);
        s = esc(s);
        for (let n = 0; n < 3; n++) { // a few passes for nesting such as \textbf{\emph{...}}
            s = s.replace(/\\(?:emph|textit)\{([^{}]*)\}/g, '<i>$1</i>')
                 .replace(/\\textbf\{([^{}]*)\}/g, '<b>$1</b>')
                 .replace(/\\textsc\{([^{}]*)\}/g, '$1')
                 .replace(/\^\{([^{}]*)\}/g, '<sup>$1</sup>')
                 .replace(/_\{([^{}]*)\}/g, '<sub>$1</sub>');
        }
        return s.replace(/\\&amp;/g, '&amp;').replace(/\\([%$#_])/g, '$1')
                .replace(/---/g, '—').replace(/--/g, '–').replace(/~/g, ' ')
                .replace(/\\url\{([^{}]*)\}/g, '$1')
                .replace(/[{}]/g, '').replace(/\\[a-zA-Z]+\s*/g, '').trim()
                .replace(/\u0000(\d+)\u0000/g, (_, n) =>
                    `<a href="${esc(links[n][0])}" target="_blank" rel="noopener">${esc(links[n][1])}</a>`);
    }
    const plain = value => latexToHtml(value).replace(/<[^>]+>/g, '');

    // -------------------------------------------------------------- authors
    function splitTopLevel(text, separator) {
        const parts = []; let depth = 0, start = 0;
        for (let k = 0; k < text.length; k++) {
            if (text[k] === '{') depth++;
            else if (text[k] === '}') depth--;
            else if (depth === 0 && text.slice(k, k + separator.length).toLowerCase() === separator) {
                parts.push(text.slice(start, k)); start = k + separator.length; k = start - 1;
            }
        }
        parts.push(text.slice(start));
        return parts.map(p => p.trim()).filter(Boolean);
    }

    // "Doe, Jane" or "Jane Doe" -> { first: "Jane", last: "Doe" }
    function parseName(raw) {
        const star = raw.includes('*');
        const name = raw.replace(/\*/g, '');
        const parts = splitTopLevel(name, ',');
        if (parts.length >= 2) return { last: plain(parts[0]), first: plain(parts[parts.length - 1]), star };
        const words = splitTopLevel(name, ' ');
        // keep lowercase particles ("van", "de") with the last name
        let split = words.length - 1;
        while (split > 1 && /^[a-z]/.test(words[split - 1])) split--;
        return { first: plain(words.slice(0, split).join(' ')), last: plain(words.slice(split).join(' ')), star };
    }

    // "Jean-Paul Marie" -> "J.-P. M."
    const initials = first => first.split(/\s+/).filter(Boolean)
        .map(word => word.split('-').map(part => {
            const letter = part.match(/\p{L}/u);  // first letter, skipping "[" or "."
            return letter ? letter[0].toUpperCase() + '.' : '';
        }).filter(Boolean).join('-'))
        .join(' ');

    // Your own name is shown in bold. Set "publicationName" in data/profile.json
    // to your last name exactly as written in the .bib file.
    function formatAuthors(authorField, ownNames) {
        const own = ownNames.map(n => n.toLowerCase());
        const names = splitTopLevel(authorField || '', ' and ');
        const etAl = names.length > 1 && names[names.length - 1].toLowerCase() === 'others';
        if (etAl) names.pop();
        const out = names.map(raw => {
            const n = parseName(raw);
            const shown = esc(`${n.first ? initials(n.first) + ' ' : ''}${n.last}${n.star ? '*' : ''}`);
            return own.includes(n.last.toLowerCase()) ? `<strong>${shown}</strong>` : shown;
        });
        if (etAl) return `${out.join(', ')}, et al.`;
        if (out.length <= 2) return out.join(' and ');
        return `${out.slice(0, -1).join(', ')}, and ${out[out.length - 1]}`;
    }

    // --------------------------------------------------------- entry -> pub
    function toPublication(entry, ownNames) {
        const f = entry.fields;
        const isArxiv = /arxiv/i.test(f.journal || f.howpublished || f.archiveprefix || f.eprinttype || '');
        const thesis = entry.type.endsWith('thesis')
            ? [f.type || (entry.type === 'phdthesis' ? 'Ph.D. thesis' : "Master's thesis"), f.school].filter(Boolean).join(', ')
            : '';
        return {
            id: entry.key.replace(/[^\w-]/g, '-'),
            category: (f.category || (isArxiv && 'preprint') || CATEGORY_BY_TYPE[entry.type] || 'other').toLowerCase(),
            title: latexToHtml(f.title),
            authors: formatAuthors(f.author, ownNames),
            venue: latexToHtml(f.venue || f.journal || f.booktitle || thesis || f.howpublished || f.publisher || f.institution),
            year: (f.year || (f.date || '').slice(0, 4)).trim(),
            note: latexToHtml(f.note),
            status: latexToHtml(f.status),
            award: latexToHtml(f.award),
            abstract: latexToHtml(f.abstract),
            selected: /^(true|yes|1)$/i.test(f.selected || ''),
            doi: (f.doi || '').replace(/^https?:\/\/(dx\.)?doi\.org\//, ''),
            pdf: f.pdf, code: f.code, slides: f.slides, video: f.video, url: f.url
        };
    }

    async function load() {
        const [text, profile] = await Promise.all([
            fetch(FILE, { cache: 'no-cache' }).then(r => {
                if (!r.ok) throw new Error(`${FILE}: HTTP ${r.status}`);
                return r.text();
            }),
            Site.profile
        ]);
        const own = [].concat(profile.publicationName || []).filter(Boolean);
        return parseBibtex(text).map(entry => toPublication(entry, own));
    }

    // -------------------------------------------------------------- render
    const linkBtn = (href, iconName, label) => Site.filled(href)
        ? `<a class="btn sm" href="${esc(href)}" target="_blank" rel="noopener">${Site.icon(iconName)}${label}</a>` : '';

    function render(pub) {
        const el = document.createElement('article');
        el.className = 'panel pub';
        el.dataset.category = pub.category;
        el.id = pub.id;
        el.innerHTML = `
            <div class="tags">
                <span class="tag">${esc(categoryLabel(pub.category))}</span>
                ${pub.status ? `<span class="tag status">${pub.status}</span>` : ''}
                ${pub.award ? `<span class="tag award">${Site.icon('award')}${pub.award}</span>` : ''}
            </div>
            <h3>${pub.title}</h3>
            <div class="authors">${pub.authors}</div>
            <div class="venue">${pub.venue}${pub.year ? `, ${esc(pub.year)}` : ''}${pub.note ? ` <span class="note">· ${pub.note}</span>` : ''}</div>
            <div class="links">
                ${linkBtn(pub.pdf, 'pdf', 'PDF')}
                ${linkBtn(pub.doi && `https://doi.org/${pub.doi}`, 'external', 'DOI')}
                ${linkBtn(pub.url, 'link', 'Link')}
                ${linkBtn(pub.code, 'code', 'Code')}
                ${linkBtn(pub.slides, 'slides', 'Slides')}
                ${linkBtn(pub.video, 'video', 'Video')}
            </div>
            ${pub.abstract ? `<details><summary>Abstract</summary><p>${pub.abstract}</p></details>` : ''}`;
        const links = el.querySelector('.links');
        if (!links.textContent.trim() && !links.children.length) links.remove();
        return el;
    }

    return { load, render, categoryLabel, CATEGORY_LABELS, parseBibtex, latexToHtml };
})();
