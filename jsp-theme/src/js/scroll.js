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

/** Header background, scroll-spy, sticky mobile CTA, reveal-on-scroll. */
export function initPageChrome() {
	/* header/footer links are stored as full URLs (so they work from inner pages); on the home page make them in-page anchors */
	$$('a[href*="#"]').forEach((a) => {
		try {
			const u = new URL(a.href, location.href);
			if (u.origin === location.origin && u.pathname === location.pathname && u.hash.length > 1) a.setAttribute('href', u.hash);
		} catch (e) { /* malformed href */ }
	});
	const nav = $('.lf-nav');
	const heroWrap = $('.lf-hero-wrap');
	const applyEl = $('#apply');
	const footEl = $('.lf-footer') || $('footer');
	const mcta = $('.lf-mcta');
	if (mcta && !applyEl) mcta.remove();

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
		if (mcta && applyEl) {
			const ar = applyEl.getBoundingClientRect();
			const past = heroWrap ? y > heroWrap.offsetHeight - vh * 0.6 : y > vh * 0.6;
			mcta.classList.toggle('show', past && !(ar.top < vh && ar.bottom > 0) && (!footEl || footEl.getBoundingClientRect().top > vh));
		}
	};
	onScroll(update); addEventListener('resize', update); update();

	const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
	$$('.lf-rv').forEach((el) => io.observe(el));

	/* marquee: duplicate the list so the -50% loop is seamless */
	$$('.lf-marq-list').forEach((ul) => {
		if (ul.classList.contains('is-loop')) return;
		[...ul.children].forEach((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); ul.append(c); });
		/* make sure each half is at least a screen wide */
		ul.classList.add('is-loop');
	});
}
