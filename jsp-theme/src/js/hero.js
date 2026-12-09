import { $, RM, onScroll } from './util.js';

const CUE = '<span class="db"><svg viewBox="0 0 58 22"><rect x="0" y="6" width="5" height="10" fill="#ECEAE4"/><rect x="6" y="1" width="7" height="20" fill="#C91E16"/><rect x="13" y="9" width="32" height="4" fill="#ECEAE4"/><rect x="45" y="1" width="7" height="20" fill="#C91E16"/><rect x="53" y="6" width="5" height="10" fill="#ECEAE4"/></svg></span><span class="lf-lab">Scroll</span>';

/** Wrap each <br>-separated line of a heading so it can rise in from a mask. */
const splitLines = (h) => {
	const lines = h.innerHTML.split(/<br\s*\/?>/i);
	h.innerHTML = lines.map((l) => `<span class="ln"><span>${l.trim()}</span></span>`).join('');
};

/** Scroll scrubs the film; copy appears once you start scrolling. */
export function initHero() {
	const wrap = $('.lf-hero-wrap');
	if (!wrap) return;
	const hero = $('.lf-hero', wrap), vid = $('video', hero), h1 = $('.lf-h1', hero);
	if (h1) splitLines(h1);
	if (!hero.querySelector('.lf-cue')) { const c = document.createElement('span'); c.className = 'lf-cue'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = CUE; hero.append(c); }

	if (!vid) { /* editor swapped the film for a still: no scrub, show copy straight away */
		wrap.style.height = 'auto'; hero.style.position = 'relative'; hero.classList.add('go'); return;
	}
	vid.removeAttribute('controls'); vid.muted = true; vid.defaultMuted = true; vid.playsInline = true; vid.preload = 'auto'; vid.tabIndex = -1;
	vid.setAttribute('aria-hidden', 'true');

	let dur = 0, target = 0, cur = 0, raf = 0;
	const ready = () => { dur = vid.duration || 0; };
	vid.addEventListener('loadedmetadata', ready); if (vid.readyState >= 1) ready();
	/* iOS only decodes after a user-initiated play: prime once on first touch */
	addEventListener('touchstart', () => { const p = vid.play(); if (p) p.then(() => vid.pause()).catch(() => {}); }, { once: true, passive: true });
	const step = () => {
		raf = 0;
		if (!dur) return;
		cur += (target - cur) * 0.32;
		if (Math.abs(target - cur) < 0.002) cur = target;
		if (Math.abs(vid.currentTime - cur) > 0.01) { try { vid.currentTime = cur; } catch (e) { /* seek not ready */ } }
		if (cur !== target) raf = requestAnimationFrame(step);
	};
	const onHero = () => {
		const r = wrap.getBoundingClientRect(), span = wrap.offsetHeight - innerHeight;
		const p = Math.min(1, Math.max(0, -r.top / Math.max(1, span)));
		hero.classList.toggle('go', RM || scrollY > 8);
		if (RM) return;
		target = p * Math.max(0, dur - 0.05);
		if (!raf) raf = requestAnimationFrame(step);
	};
	onScroll(onHero); vid.addEventListener('loadedmetadata', onHero); addEventListener('resize', onHero);
	if (RM) vid.addEventListener('loadeddata', () => { try { vid.currentTime = Math.min(2, (vid.duration || 2) * 0.2); } catch (e) { /* noop */ } });
	onHero();

	/* pointer drift (desktop) */
	const hImg = $('.lf-hero-img', hero);
	if (!RM && hImg && matchMedia('(pointer:fine)').matches) {
		hero.addEventListener('pointermove', (e) => {
			const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
			hImg.style.transform = `translate3d(${(-x * 18).toFixed(1)}px,${(-y * 12).toFixed(1)}px,0)`;
		});
	}
}
