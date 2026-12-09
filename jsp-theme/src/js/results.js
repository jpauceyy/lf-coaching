import { $, $$, RM } from './util.js';

/** Testimonials carousel (native scroll-snap) with prev/next + counter. */
export function initResults() {
	const slides = $('.lf-slides');
	if (!slides) return;
	const sl = $$(':scope > .lf-slide', slides);
	if (!sl.length) return;
	const top = $('.lf-res-top') || slides.parentElement;
	const ctl = document.createElement('div');
	ctl.className = 'lf-res-ctl';
	ctl.innerHTML = '<span class="lf-lab" aria-live="polite"></span><button class="lf-sq" type="button" data-res="-1" aria-label="Previous testimonial">←</button><button class="lf-sq" type="button" data-res="1" aria-label="Next testimonial">→</button>';
	top.append(ctl);
	const rc = $('.lf-lab', ctl), pad = (n) => String(n).padStart(2, '0');
	const idx = () => Math.round(slides.scrollLeft / (slides.clientWidth || 1));
	const label = () => { rc.textContent = `${pad(idx() + 1)} / ${pad(sl.length)}`; };
	const go = (d) => { const n = (idx() + d + sl.length) % sl.length; slides.scrollTo({ left: n * slides.clientWidth, behavior: RM ? 'auto' : 'smooth' }); };
	$$('[data-res]', ctl).forEach((b) => b.addEventListener('click', () => go(+b.dataset.res)));
	slides.tabIndex = 0; slides.setAttribute('role', 'region'); slides.setAttribute('aria-label', 'Client testimonials');
	slides.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
	slides.addEventListener('scroll', label, { passive: true });
	label();
}
