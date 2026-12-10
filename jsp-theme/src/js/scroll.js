import Lenis from 'lenis';
import { $, $$, RM, state, onScroll } from './util.js';

/** Smooth, eased scrolling (wheel + anchors). Native on touch; off for reduced motion. */
export function initLenis() {
	if (RM || document.body.classList.contains('wp-admin')) return;
	const lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9, anchors: true });
	state.lenis = lenis;
	const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
	requestAnimationFrame(raf);
	if (document.documentElement.classList.contains('pre')) lenis.stop();
	/* the core Navigation overlay locks <html> scroll: keep Lenis in step */
	new MutationObserver(() => {
		const open = document.documentElement.classList.contains('has-modal-open');
		open ? lenis.stop() : (!document.documentElement.classList.contains('pre') && lenis.start());
	}).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}

/** Header background, scroll-spy, reveal-on-scroll. */
export function initPageChrome() {
	/* header/footer links are stored as full URLs (so they work from inner pages); on the home page make them in-page anchors */
	$$('a[href*="#"]').forEach((a) => {
		try {
			const u = new URL(a.href, location.href);
			if (u.origin === location.origin && u.pathname === location.pathname && u.hash.length > 1) a.setAttribute('href', u.hash);
		} catch (e) { /* malformed href */ }
	});
	const nav = $('.lf-nav');
	const applyEl = $('#apply');

	/* scroll-spy: any header link that points at an on-page section id */
	const spy = $$('.lf-links a[href*="#"]').map((a) => {
		const id = a.hash.slice(1);
		const same = !a.pathname || a.pathname === location.pathname;
		const el = id && same ? document.getElementById(id) : null;
		return el ? [id, el, a] : null;
	}).filter(Boolean);

	const update = () => {
		const vh = innerHeight, y = scrollY;
		nav && nav.classList.toggle('s', y > 40);
		let act = null;
		spy.forEach(([id, el]) => { if (el.getBoundingClientRect().top < vh * 0.4) act = id; });
		if (applyEl && applyEl.getBoundingClientRect().top < vh * 0.4) act = null;
		spy.forEach(([id, , a]) => a.classList.toggle('on', id === act));
	};
	onScroll(update); addEventListener('resize', update); update();

	const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
	$$('.lf-rv').forEach((el) => io.observe(el));

	/* marquee: fill the first half to at least a screen wide, then duplicate it so the -50% loop is seamless */
	$$('.lf-marq-list').forEach((ul) => {
		if (ul.classList.contains('is-loop')) return;
		const base = [...ul.children];
		if (!base.length) return;
		const need = Math.max(ul.parentElement.getBoundingClientRect().width, innerWidth, screen.width || 0);
		const copy = (li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); ul.append(c); };
		let guard = 0;
		while (ul.getBoundingClientRect().width < need && guard++ < 20) base.forEach(copy);
		[...ul.children].forEach(copy);
		ul.classList.add('is-loop');
	});
}
