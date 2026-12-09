import { $$, RM } from './util.js';

const ARR = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 8h11.5M9 3.5 13.5 8 9 12.5"/></svg>';
const DIAG = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3.5 12.5 12 4M5.5 3.5H12.5v7"/></svg>';
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%*+/';

const scramble = (el) => {
	if (RM) return;
	const txt = el.dataset.t || (el.dataset.t = el.textContent);
	cancelAnimationFrame(el._r);
	const t0 = performance.now(), d = 32 * txt.length + 160;
	const step = (now) => {
		const p = Math.min(1, (now - t0) / d), k = Math.floor(p * txt.length);
		let out = '';
		for (let i = 0; i < txt.length; i++) out += (i < k || txt[i] === ' ') ? txt[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
		el.textContent = out;
		if (p < 1) el._r = requestAnimationFrame(step); else el.textContent = txt;
	};
	el._r = requestAnimationFrame(step);
};

/** Upgrade every core/button link (except the Outline style) into the label + arrow-square CTA. */
export function initButtons() {
	$$('.wp-block-buttons:not(.lf-chips) .wp-block-button:not(.is-style-outline) > .wp-block-button__link:not(.lf-enh)').forEach((b) => {
		const text = b.textContent.replace(/\s+/g, ' ').trim();
		if (!text) return;
		if (!b.hasAttribute('aria-label')) b.setAttribute('aria-label', text);
		const cl = document.createElement('span'), ct = document.createElement('span');
		cl.className = 'cl'; ct.className = 'ct'; ct.setAttribute('aria-hidden', 'true'); ct.textContent = text; cl.append(ct);
		b.replaceChildren(cl);
		b.insertAdjacentHTML('beforeend', `<span class="cs" aria-hidden="true"><i>${ARR}</i></span><span class="cx" aria-hidden="true"><i>${DIAG}</i></span>`);
		b.classList.add('lf-enh');
		const go = () => scramble(ct);
		b.addEventListener('pointerenter', go); b.addEventListener('focus', go);
	});
}
