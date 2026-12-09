import { $, $$, RM, onScroll } from './util.js';

const NS = 'http://www.w3.org/2000/svg';
const mk = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.append(e); return e; };

/* split text into masked letters for the staggered rise */
let n = 0;
const splitInto = (container, text) => {
	text.split(' ').forEach((w, wi, all) => {
		const wd = document.createElement('span'); wd.className = 'wd'; wd.setAttribute('aria-hidden', 'true');
		[...w].forEach((c) => { const ch = document.createElement('span'); ch.className = 'ch'; ch.textContent = c; ch.style.transitionDelay = (n++ * 28) + 'ms'; wd.append(ch); });
		container.append(wd);
		if (wi < all.length - 1) container.append(' ');
	});
};
const splitLetters = (el) => {
	const full = el.textContent.replace(/\s+/g, ' ').trim();
	const lines = el.innerHTML.split(/<br\s*\/?>/i).map((l) => l.replace(/<[^>]+>/g, '').trim());
	el.textContent = ''; el.setAttribute('aria-label', full);
	if (lines.length === 1) { splitInto(el, lines[0]); return; }
	lines.forEach((l) => { const row = document.createElement('span'); row.style.display = 'block'; splitInto(row, l); el.append(row); });
};

/** Pinned lift scene: scroll scrubs a pictogram clean & jerk, then the plate swells to black and hands over. */
export function initLift() {
	const sec = $('.lf-lift');
	if (!sec) return;
	const pin = $('.lf-lift-pin', sec), txt = $('.lf-lift-txt', sec);
	if (!pin) return;

	/* build the scene (kept out of the editable content) */
	const svg = mk('svg', { 'aria-hidden': 'true' });
	pin.prepend(svg);
	const ground = mk('line', { stroke: 'rgba(10,10,11,.16)', 'stroke-width': 1 }, svg);
	const fig = mk('g', { class: 'lf-lift-fig' }, svg);
	const back = mk('g', { opacity: '.42' }, fig);
	const footB = mk('polyline', {}, back), legB = mk('polyline', {}, back), armB = mk('polyline', {}, back);
	const foot = mk('polyline', {}, fig), leg = mk('polyline', {}, fig), torso = mk('polyline', {}, fig), arm = mk('polyline', {}, fig);
	const head = mk('circle', { fill: '#111113' }, svg);
	const pg = mk('g', {}, svg);
	const plate = mk('circle', { fill: '#0A0A0B' }, pg), ring = mk('circle', { fill: 'none', stroke: '#ECEAE4' }, pg), hub = mk('circle', { fill: '#ECEAE4' }, pg);
	const hud = document.createElement('div');
	hud.className = 'lf-lift-hud'; hud.setAttribute('aria-hidden', 'true');
	hud.innerHTML = '<span class="lf-lab">Phase</span><b>Setup</b><span class="lf-lift-bar"><i></i></span>';
	pin.append(hud);
	const phaseEl = $('b', hud), prog = $('i', hud);

	$$('.lf-split', sec).forEach(splitLetters);
	new IntersectionObserver((es) => es.forEach((e) => sec.classList.toggle('on', e.isIntersecting)), { threshold: 0.25 }).observe(pin);

	/* Realistic clean & jerk. Each key pose places the bar, hips, torso angle and both ankles;
	   knees and elbows are solved by two-bone IK, so the bar runs in a straight line over midfoot
	   and joints bend the way real ones do. Far-side limbs are drawn lighter behind. */
	const L = { shin: 0.26, thigh: 0.26, torso: 0.31, ua: 0.18, fa: 0.19 };
	const K = [
		/* p,   label,          bar,          hip,           torso, neck, ankle F,      ankle B,      elbow */
		[0, 'Setup', [0.07, 0.15], [-0.15, 0.37], 62, 24, [0, 0.035], [-0.02, 0.035], -1],
		[0.06, 'Setup', [0.07, 0.15], [-0.15, 0.37], 62, 24, [0, 0.035], [-0.02, 0.035], -1],
		[0.15, 'First pull', [0.065, 0.3], [-0.17, 0.5], 58, 20, [0, 0.035], [-0.02, 0.035], -1],
		[0.21, 'Second pull', [0.065, 0.45], [-0.09, 0.55], 30, 10, [0, 0.035], [-0.02, 0.035], -1],
		[0.25, 'Extension', [0.06, 0.56], [0.01, 0.61], -12, -4, [0, 0.085], [-0.02, 0.085], -1],
		[0.29, 'Pull under', [0.08, 0.9], [-0.09, 0.43], 9, 0, [0.03, 0.035], [-0.05, 0.035], -1],
		[0.33, 'Catch', [0.075, 0.63], [-0.14, 0.29], 22, -6, [0.04, 0.035], [-0.06, 0.035], 1],
		[0.43, 'Recover', [0.07, 0.91], [-0.02, 0.56], 2, -6, [0.03, 0.035], [-0.05, 0.035], 1],
		[0.48, 'Dip', [0.065, 0.82], [-0.04, 0.47], 3, -6, [0.03, 0.035], [-0.05, 0.035], 1],
		[0.52, 'Drive', [0.05, 1.02], [-0.01, 0.6], 0, 0, [0.03, 0.08], [-0.05, 0.08], 1],
		[0.57, 'Split', [0, 1.12], [-0.03, 0.44], 0, 18, [0.22, 0.035], [-0.3, 0.075], 1],
		[0.63, 'Recover', [0, 1.18], [-0.02, 0.53], 0, 20, [0.1, 0.035], [-0.13, 0.06], 1],
		[0.68, 'Lockout', [-0.01, 1.235], [-0.02, 0.575], 0, 22, [0.02, 0.035], [-0.02, 0.035], 1],
	];
	const smooth = (t) => t * t * (3 - 2 * t);
	const lerp = (a, b, t) => a + (b - a) * t;
	const mix2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
	const pose = (p) => {
		let i = K.length - 1; while (i > 0 && p < K[i][0]) i--;
		const a = K[i], b = K[Math.min(i + 1, K.length - 1)], span = b[0] - a[0], t = span > 0 ? smooth(Math.min(1, (p - a[0]) / span)) : 0;
		return { label: t > 0.5 ? b[1] : a[1], bar: mix2(a[2], b[2], t), hip: mix2(a[3], b[3], t), torso: lerp(a[4], b[4], t), neck: lerp(a[5], b[5], t), aF: mix2(a[6], b[6], t), aB: mix2(a[7], b[7], t), eb: t > 0.5 ? b[8] : a[8] };
	};
	const vec = (deg, len) => { const r = deg * Math.PI / 180; return [Math.sin(r) * len, Math.cos(r) * len]; };
	const ik = (root, tgt, a, b, bend) => {
		const dx = tgt[0] - root[0], dy = tgt[1] - root[1], d = Math.min(Math.hypot(dx, dy), a + b - 1e-4);
		const base = Math.atan2(dx, dy), off = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
		const ang = base + bend * off;
		return [root[0] + Math.sin(ang) * a, root[1] + Math.cos(ang) * a];
	};
	const reach = (root, tgt, len) => { const dx = tgt[0] - root[0], dy = tgt[1] - root[1], d = Math.hypot(dx, dy); return d <= len ? tgt : [root[0] + dx / d * len, root[1] + dy / d * len]; };
	let W = 0, H = 0, U = 0, OX = 0, GY = 0;
	const layout = () => {
		W = pin.clientWidth; H = pin.clientHeight;
		const mob = W < 700;
		U = Math.min(H * (mob ? 0.42 : 0.56), W * (mob ? 0.9 : 0.5)); OX = W * (mob ? 0.52 : 0.66); GY = H * (mob ? 0.95 : 0.93);
		svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
		ground.setAttribute('x1', 0); ground.setAttribute('x2', W); ground.setAttribute('y1', GY); ground.setAttribute('y2', GY);
	};
	const pt = ([x, y]) => `${(OX + x * U).toFixed(1)},${(GY - y * U).toFixed(1)}`;
	const footPts = (a) => [pt([a[0] - 0.035, a[1] - 0.015]), pt([a[0] + 0.12, 0.02])].join(' ');
	const draw = (p) => {
		const q = pose(Math.min(p, 0.7)), label = q.label;
		const hip = q.hip, tv = vec(q.torso, L.torso), sh = [hip[0] + tv[0], hip[1] + tv[1]];
		const hdv = vec(q.torso * 0.6 + q.neck, 0.13), hd = [sh[0] + hdv[0], sh[1] + hdv[1]];
		const hand = reach(sh, q.bar, L.ua + L.fa - 1e-4), elbow = ik(sh, hand, L.ua, L.fa, q.eb);
		const handB = [hand[0] - 0.012, hand[1]], elbowB = ik(sh, handB, L.ua, L.fa, q.eb);
		const kneeF = ik(q.aF, hip, L.shin, L.thigh, 1), kneeB = ik(q.aB, hip, L.shin, L.thigh, 1);
		const sw = (k) => (k * U).toFixed(1);
		footB.setAttribute('points', footPts(q.aB)); footB.setAttribute('stroke-width', sw(0.06));
		legB.setAttribute('points', [pt(q.aB), pt(kneeB), pt(hip)].join(' ')); legB.setAttribute('stroke-width', sw(0.112));
		armB.setAttribute('points', [pt(sh), pt(elbowB), pt(handB)].join(' ')); armB.setAttribute('stroke-width', sw(0.08));
		foot.setAttribute('points', footPts(q.aF)); foot.setAttribute('stroke-width', sw(0.06));
		leg.setAttribute('points', [pt(q.aF), pt(kneeF), pt(hip)].join(' ')); leg.setAttribute('stroke-width', sw(0.115));
		torso.setAttribute('points', [pt(hip), pt(sh)].join(' ')); torso.setAttribute('stroke-width', sw(0.165));
		arm.setAttribute('points', [pt(sh), pt(elbow), pt(hand)].join(' ')); arm.setAttribute('stroke-width', sw(0.085));
		const [hx, hy] = pt(hd).split(',').map(Number);
		head.setAttribute('cx', hx); head.setAttribute('cy', hy); head.setAttribute('r', (0.078 * U).toFixed(1));
		const [cx, cy] = pt(hand).split(',').map(Number), r0 = 0.145 * U;
		const f = p <= 0.72 ? 0 : Math.min(1, (p - 0.72) / 0.22), fe = f * f * f;
		const rFull = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.04;
		const r = lerp(r0, rFull, fe);
		plate.setAttribute('cx', cx); plate.setAttribute('cy', cy); plate.setAttribute('r', r.toFixed(1));
		ring.setAttribute('cx', cx); ring.setAttribute('cy', cy); ring.setAttribute('r', (r * 0.74).toFixed(1)); ring.setAttribute('stroke-width', Math.max(1, r0 * 0.035).toFixed(1));
		hub.setAttribute('cx', cx); hub.setAttribute('cy', cy); hub.setAttribute('r', (r0 * 0.2).toFixed(1));
		const fade = String(Math.max(0, 1 - f * 3)); ring.style.opacity = fade; hub.style.opacity = fade;
		phaseEl.textContent = f > 0.02 ? 'Lift off' : label;
		const vis = String(Math.max(0, 1 - f * 2.4));
		if (txt) txt.style.opacity = vis; hud.style.opacity = vis;
		prog.style.width = Math.min(100, p / 0.7 * 100).toFixed(1) + '%';
	};
	let lp = -1;
	const tick = () => {
		const r = sec.getBoundingClientRect(), span = sec.offsetHeight - pin.offsetHeight;
		const p = RM ? 0.66 : Math.min(1, Math.max(0, -r.top / Math.max(1, span)));
		if (Math.abs(p - lp) > 0.0005) { lp = p; draw(p); }
	};
	onScroll(tick);
	new ResizeObserver(() => { layout(); lp = -1; tick(); }).observe(pin);
	layout(); tick();
}
