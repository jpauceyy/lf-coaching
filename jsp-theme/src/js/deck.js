import { $, $$, RM, loop } from './util.js';
import { EX, draw } from './pictos.js';

/** Packages as a fanned deck: tabs of price order left→right; click, arrows, chips and swipe switch the front card. */
export function initDeck() {
	const stage = $('.lf-stage');
	if (!stage) return;
	const cards = $$(':scope > .lf-pk', stage);
	if (cards.length < 2) return;
	const chips = $$('.lf-chips a');
	let cur = Math.min(1, cards.length - 1);

	/* per-card chrome: name + "01 / 04" strip and the pictogram well */
	cards.forEach((c, i) => {
		const h3 = $('h3', c);
		const top = document.createElement('div'); top.className = 'lf-pk-top'; top.setAttribute('aria-hidden', 'true');
		top.innerHTML = `<b>${h3 ? h3.textContent : ''}</b><span>${String(i + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}</span>`;
		const ic = document.createElement('div'); ic.className = 'lf-pk-ic'; ic.setAttribute('aria-hidden', 'true'); ic.innerHTML = '<svg></svg>';
		c.prepend(top, ic);
		const name = ([...c.classList].find((k) => k.startsWith('ex-')) || '').slice(3);
		const ink = getComputedStyle(c).getPropertyValue('--pac').trim() || '#E3261C';
		c._ex = Object.assign({}, EX[name] || EX.curl, { ink });
		c._svg = $('svg', ic);
		draw(c._svg, c._ex, 0.3);
	});

	/* mobile prev/next + counter */
	const ctl = document.createElement('div');
	ctl.className = 'lf-deck-ctl';
	ctl.innerHTML = '<button class="lf-sq" type="button" data-deck="-1" aria-label="Previous package">←</button><span class="lf-lab" aria-live="polite"></span><button class="lf-sq" type="button" data-deck="1" aria-label="Next package">→</button>';
	stage.after(ctl);
	const count = $('.lf-lab', ctl);

	const fan = (nudge = 0) => {
		/* desktop: the fan stays centred; the chosen card opens a wider gap either side. mobile: chosen card centred, others peek out */
		const w = cards[0].offsetWidth, mob = innerWidth < 700, n = cards.length;
		const base = w * 0.5 * (1 + nudge), push = w * 0.24;
		const xs = cards.map((c, i) => (i - (n - 1) / 2) * base + Math.sign(i - cur) * push);
		const mid = (Math.min(...xs) + Math.max(...xs)) / 2;
		cards.forEach((c, i) => {
			const d = i - cur, on = d === 0, ad = Math.abs(d);
			/* mobile: strictly one card per slide — neighbours wait fully off-screen and fade out */
			const x = mob ? d * innerWidth : xs[i] - mid;
			const rot = mob ? 0 : on ? 0 : d * 6.5 * (1 + nudge);
			const y = mob ? 0 : on ? -6 : 20 + ad * 16;
			const sc = mob ? 1 : on ? 1 : 0.94 - (ad - 1) * 0.02;
			c.style.opacity = mob && !on ? '0' : '';
			c.style.pointerEvents = mob && !on ? 'none' : '';
			c.style.transform = `translate(${x.toFixed(1)}px, calc(${y}px + var(--lift, 0px))) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
			c.style.zIndex = 20 - ad;
			c.classList.toggle('on', on);
			$$('a,button', c).forEach((a) => { a.tabIndex = on ? 0 : -1; });
			c.setAttribute('aria-hidden', on ? 'false' : 'true');
		});
		chips.forEach((ch, i) => ch.setAttribute('aria-pressed', ch.classList.contains('was') && i === cur ? 'true' : 'false'));
		count.textContent = `${cur + 1} of ${cards.length}`;
	};
	const go = (i) => { cur = (i + cards.length) % cards.length; fan(); };

	cards.forEach((c, i) => c.addEventListener('click', (e) => { if (i !== cur) { e.preventDefault(); e.stopPropagation(); go(i); } }, true));
	$$('[data-deck]', ctl).forEach((b) => b.addEventListener('click', () => go(cur + +b.dataset.deck)));
	chips.forEach((ch, i) => {
		ch.setAttribute('role', 'button'); ch.setAttribute('aria-pressed', 'false');
		ch.addEventListener('click', (e) => { e.preventDefault(); chips.forEach((x) => x.classList.remove('was')); ch.classList.add('was'); go(i); });
	});
	stage.tabIndex = 0; stage.setAttribute('role', 'group'); stage.setAttribute('aria-label', 'Coaching packages');
	stage.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); });
	/* swipe */
	let sx = null, sy = 0;
	stage.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
	stage.addEventListener('pointerup', (e) => { if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1)); });
	/* links elsewhere on the page that point at a tier */
	$$('a[href*="#t-"]').forEach((a) => a.addEventListener('click', () => { const i = cards.findIndex((c) => c.id && c.id === a.hash.slice(1)); if (i > -1) go(i); }));
	/* first-view nudge: the fan opens a little wider then settles, so the stack reads as a set */
	new IntersectionObserver((es, io) => es.forEach((e) => { if (e.isIntersecting && !RM) { io.disconnect(); fan(0.35); setTimeout(() => fan(), 650); } }), { threshold: 0.45 }).observe(stage);
	addEventListener('resize', () => fan());
	fan();

	/* only the front card animates, and only while on screen */
	let vis = false;
	new IntersectionObserver((es) => es.forEach((e) => { vis = e.isIntersecting; })).observe(stage);
	loop((t) => { if (vis) { const c = cards[cur]; draw(c._svg, c._ex, (t / 1000 / c._ex.dur) % 1); } });
}
