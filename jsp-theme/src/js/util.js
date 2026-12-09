export const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
/** Shared runtime state (Lenis instance lives here so modules can stop/start it). */
export const state = { lenis: null };
/** Run fn on every animation frame while `isVisible()` is true. */
export const loop = (fn) => {
	if (RM) return;
	const tick = (t) => { fn(t); requestAnimationFrame(tick); };
	requestAnimationFrame(tick);
};
/** rAF-throttled passive scroll listener. */
export const onScroll = (fn) => {
	let ticking = false;
	addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; fn(); }); } }, { passive: true });
};
