import { $, $$, RM, loop } from './util.js';
import { EX, draw } from './pictos.js';

const NS = 'http://www.w3.org/2000/svg';

/** Benefits: two athletes rallying a medicine ball, staged in depth like a tennis rally. */
export function initBenefitsScene() {
	const host = $('.lf-ben-scene');
	if (!host) return;
	const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('aria-hidden', 'true'); host.prepend(svg);
	const ink = '#0A0A0B', VBW = 1.9, VBH = 1.18;
	const base = { dur: 1, ink, noGround: true,
		a: { hip: [-0.02, 0.53], to: 8, nk: 0, foot: [0.02, 0.035], hand: [0.36, 0.74] },
		b: { hip: [-0.09, 0.46], to: 15, nk: -4, foot: [0.02, 0.035], hand: [0.15, 0.7] } };
	const withBall = Object.assign({}, base, { mb: true });
	const kToPh = (k) => Math.acos(1 - 2 * Math.min(1, Math.max(0, k))) / (2 * Math.PI);
	const sm = (t) => t * t * (3 - 2 * t), seg = (x, a, b) => sm(Math.min(1, Math.max(0, (x - a) / (b - a))));
	/* k for one athlete over the cycle: 0 = arms extended, 1 = ball at chest. Catch at 0, throw at .3 */
	const kAt = (f) => f < 0.1 ? seg(f, 0, 0.1) : f < 0.2 ? 1 : f < 0.3 ? 1 - seg(f, 0.2, 0.3) : f < 0.45 ? seg(f, 0.3, 0.45) * 0.35 : f < 0.85 ? 0.35 : f < 0.98 ? 0.35 - seg(f, 0.85, 0.98) * 0.35 : 0;
	const mk = () => { const g = document.createElementNS(NS, 'g'), el = document.createElementNS(NS, 'svg'); el.setAttribute('overflow', 'visible'); g.append(el); svg.append(g); return { g, el }; };
	const shadows = document.createElementNS(NS, 'g'); svg.append(shadows);
	const A = mk(), B = mk(), ball = document.createElementNS(NS, 'circle'); ball.setAttribute('fill', ink); svg.append(ball);
	let W = 0, H = 0;
	const box = (o, h, cx, ground, flip) => {
		const w = h * VBW / VBH, top = ground - h * (1.12 / VBH);
		Object.assign(o, { h, w, cx, top, s: h / VBH, flip });
		o.el.setAttribute('x', (cx - w / 2).toFixed(1)); o.el.setAttribute('y', top.toFixed(1)); o.el.setAttribute('width', w.toFixed(1)); o.el.setAttribute('height', h.toFixed(1));
		o.g.setAttribute('transform', flip ? `translate(${(2 * cx).toFixed(1)},0) scale(-1,1)` : '');
	};
	const toPx = (o, u, v) => [o.cx + (o.flip ? -u : u) * o.s, o.top + (1.12 - v) * o.s];
	const layout = () => {
		W = svg.clientWidth; H = svg.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
		const mob = W < 700;
		box(A, H * (mob ? 0.74 : 1.02), W * (mob ? 0.26 : 0.27), H * (mob ? 1.04 : 1.08), false);
		box(B, H * (mob ? 0.22 : 0.32), W * (mob ? 0.8 : 0.74), H * (mob ? 0.4 : 0.52), true);
		shadows.innerHTML = `<ellipse cx="${B.cx - B.w * 0.01}" cy="${H * (mob ? 0.4 : 0.52) + B.h * 0.02}" rx="${B.w * 0.16}" ry="${B.h * 0.03}" fill="${ink}" fill-opacity=".2"/>`;
	};
	const REL = [0.36 + 0.06, 0.745];
	const frame = (t) => {
		const f = RM ? 0.15 : (t / 1000 / 2.4) % 1, fb = (f + 0.5) % 1;
		const holdA = f < 0.3, holdB = fb < 0.3;
		draw(A.el, holdA ? withBall : base, kToPh(kAt(f)));
		draw(B.el, holdB ? withBall : base, kToPh(kAt(fb)));
		if (holdA || holdB) { ball.setAttribute('r', 0); return; }
		const toB = f < 0.5, q = toB ? (f - 0.3) / 0.2 : (f - 0.8) / 0.2, from = toB ? A : B, to = toB ? B : A;
		const p0 = toPx(from, ...REL), p1 = toPx(to, ...REL), x = p0[0] + (p1[0] - p0[0]) * q;
		const arc = Math.sin(q * Math.PI) * H * 0.09, y = p0[1] + (p1[1] - p0[1]) * q - arc;
		const r = (0.085 * from.s) + (0.085 * to.s - 0.085 * from.s) * q;
		ball.setAttribute('cx', x.toFixed(1)); ball.setAttribute('cy', y.toFixed(1)); ball.setAttribute('r', r.toFixed(1));
	};
	let vis = false;
	new IntersectionObserver((es) => es.forEach((e) => { vis = e.isIntersecting; }), { rootMargin: '80px' }).observe(svg);
	new ResizeObserver(() => { layout(); frame(performance.now()); }).observe(svg);
	layout(); frame(0);
	loop((t) => { if (vis) frame(t); });
}

/** Method: stacking pillar cards, each with a looping pictogram. */
export function initPillars() {
	const pls = $$('.lf-pl');
	if (!pls.length) return;
	const figs = [];
	pls.forEach((pl) => {
		const inner = $('.lf-pl-in', pl) || pl;
		const name = ([...pl.classList].find((k) => k.startsWith('ex-')) || '').slice(3);
		const ic = document.createElement('div'); ic.className = 'lf-pl-ic'; ic.setAttribute('aria-hidden', 'true');
		const svg = document.createElementNS(NS, 'svg'); ic.append(svg); inner.append(ic);
		if (name === 'eat') {
			svg.setAttribute('viewBox', '0 0 190 118');
			svg.innerHTML = `<g fill="#0A0A0B"><rect x="22" y="22" width="9" height="72"/><rect x="16" y="14" width="4" height="26"/><rect x="24.5" y="14" width="4" height="26"/><rect x="33" y="14" width="4" height="26"/><rect x="16" y="36" width="21" height="8"/>
				<circle cx="95" cy="62" r="40"/><circle cx="95" cy="62" r="27" fill="#C91E16"/><circle cx="95" cy="62" r="20" fill="#0A0A0B"/>
				<polygon points="158,14 168,14 168,94 159,94 159,56 152,52"/></g>
				<g fill="none" stroke="#fff" stroke-width="4" class="steam"><path d="M86 20c-6-6 6-10 0-16"/><path d="M98 22c-6-6 6-10 0-16"/><path d="M110 20c-6-6 6-10 0-16"/></g>
				<style>.steam path{animation:steam 2.4s ease-in-out infinite;opacity:0}.steam path:nth-child(2){animation-delay:.4s}.steam path:nth-child(3){animation-delay:.8s}@keyframes steam{0%{opacity:0;transform:translateY(8px)}40%{opacity:.9}100%{opacity:0;transform:translateY(-10px)}}@media (prefers-reduced-motion:reduce){.steam path{animation:none;opacity:.8}}</style>`;
		} else {
			const ink = getComputedStyle(pl).getPropertyValue('--pic').trim() || '#0A0A0B';
			const f = { svg, ex: Object.assign({}, EX[name] || EX.pullup, { ink, noGround: true }) };
			draw(svg, f.ex, 0.3); figs.push(f);
		}
	});
	let vis = false;
	new IntersectionObserver((es) => es.forEach((e) => { vis = e.isIntersecting; })).observe(pls[0].parentElement);
	loop((t) => { if (vis) figs.forEach((f) => draw(f.svg, f.ex, (t / 1000 / f.ex.dur) % 1)); });

	/* as the next card covers this one, shrink and dim it slightly */
	const stack = () => pls.forEach((p, i) => {
		const nx = pls[i + 1], inn = p.firstElementChild;
		if (!nx || RM) { inn.style.transform = ''; inn.style.filter = ''; return; }
		const r = p.getBoundingClientRect(), n = nx.getBoundingClientRect(), k = Math.min(1, Math.max(0, (r.bottom - n.top) / r.height));
		inn.style.transform = `scale(${(1 - k * 0.05).toFixed(4)})`; inn.style.filter = `brightness(${(1 - k * 0.25).toFixed(3)})`;
	});
	let tk = false;
	addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(() => { tk = false; stack(); }); } }, { passive: true });
	stack();
}

/** How it works: rail fills and steps light up as the list scrolls into view. */
export function initProcess() {
	const steps = $('.lf-steps');
	if (!steps) return;
	const rail = document.createElement('div'); rail.className = 'lf-rail'; rail.setAttribute('aria-hidden', 'true'); rail.innerHTML = '<i></i>';
	steps.before(rail);
	const fill = $('i', rail), lis = $$(':scope > .lf-step', steps);
	const update = () => {
		const vh = innerHeight, sr = steps.getBoundingClientRect();
		const sp = RM ? 1 : Math.min(1, Math.max(0, (vh * 0.8 - sr.top) / (vh * 0.55)));
		fill.style.width = (sp * 100) + '%';
		lis.forEach((li, i) => li.classList.toggle('on', sp >= i / lis.length + 0.04));
	};
	addEventListener('scroll', () => requestAnimationFrame(update), { passive: true }); addEventListener('resize', update); update();
}
