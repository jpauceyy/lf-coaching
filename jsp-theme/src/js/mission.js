import { $, $$, RM, loop, onScroll } from './util.js';
import { EX, draw } from './pictos.js';

/*
 * Mission rows are plain paragraphs in the editor (class "lf-mr"). This turns their rich text into the poster layout:
 *   <sub>small lead-in</sub> · <sup>small line above</sup> · <em>red word</em> · {squat} {swing:bone} {run:graph} sticker tokens
 */
const TOKEN = /\{(\w+)(?::(red|bone|graph))?\}/g;
const COLORS = ['red', 'bone', 'graph'];

const span = (cls, html) => { const s = document.createElement('span'); if (cls) s.className = cls; s.innerHTML = html; return s; };
const sticker = (name, color) => {
	const s = document.createElement('span');
	s.className = `lf-stk k-${color}`; s.dataset.ex = name;
	s.innerHTML = '<i><svg></svg></i>';
	return s;
};

const buildRow = (row, idx) => {
	const out = [];
	let nth = idx;
	row.childNodes.forEach((node) => {
		if (node.nodeType === 3) {
			let last = 0, m;
			const t = node.textContent;
			TOKEN.lastIndex = 0;
			while ((m = TOKEN.exec(t))) {
				const before = t.slice(last, m.index).trim();
				if (before) out.push(span('', before));
				if (EX[m[1]]) out.push(sticker(m[1], m[2] || COLORS[nth++ % 3]));
				last = m.index + m[0].length;
			}
			const rest = t.slice(last).trim();
			if (rest) out.push(span('', rest));
		} else if (node.nodeType === 1) {
			const tag = node.tagName;
			if (tag === 'SUB') out.push(span('sm', node.innerHTML));
			else if (tag === 'SUP') out.push(span('sm top', node.innerHTML));
			else if (tag === 'EM' || tag === 'MARK') out.push(span('rd', node.innerHTML));
			else if (tag !== 'BR') out.push(span('', node.innerHTML));
		}
	});
	row.replaceChildren(...out);
};

export function initMission() {
	const rows = $$('.lf-mr');
	if (!rows.length) return;
	const wrap = rows[0].parentElement;
	wrap.setAttribute('aria-hidden', 'true');
	rows.forEach((r, i) => buildRow(r, i));
	const stks = $$('.lf-stk', wrap);

	const slant = () => {
		const vh = innerHeight;
		rows.forEach((r) => {
			const b = r.getBoundingClientRect(), t = Math.min(1, Math.max(0, (b.bottom - vh * 0.55) / (vh * 0.45)));
			const e = RM ? 0 : t * t;
			r.style.transform = e ? `translateX(${(e * 34).toFixed(1)}px) skewX(${(-e * 10).toFixed(2)}deg) scaleY(${(1 - e * 0.06).toFixed(3)})` : '';
		});
		stks.forEach((s, i) => {
			const b = s.getBoundingClientRect(), t = Math.min(1, Math.max(0, (b.bottom - vh * 0.5) / (vh * 0.5)));
			const dir = i % 2 ? -1 : 1;
			s.firstElementChild.style.setProperty('--r', `${(dir * (4 + (RM ? 0 : t * 12))).toFixed(2)}deg`);
			s.firstElementChild.style.setProperty('--s', (1.06 + (RM ? 0 : t * 0.1)).toFixed(3));
		});
	};
	onScroll(slant); addEventListener('resize', slant); slant();

	const live = new Set();
	const sIO = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting ? live.add(e.target) : live.delete(e.target)), { rootMargin: '100px' });
	stks.forEach((s) => { s._ex = EX[s.dataset.ex]; s._svg = $('svg', s); draw(s._svg, s._ex, 0.5); sIO.observe(s); });
	loop((now) => live.forEach((s) => draw(s._svg, s._ex, (now / 1000 / s._ex.dur) % 1)));
}
