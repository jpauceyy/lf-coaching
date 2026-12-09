/* Tiny forward-kinematics pictograms (side view, facing right, ground at y=0).
   Used by the mission stickers, package cards, pillars, benefits scene and splash. */
const L = { th: 0.26, sh: 0.26, to: 0.31, ua: 0.17, fa: 0.17 };
const V = (d, l) => { const r = d * Math.PI / 180; return [Math.sin(r) * l, Math.cos(r) * l]; };
const A = (p, v) => [p[0] + v[0], p[1] + v[1]];
const ik = (root, tgt, a, b, bend) => {
	const dx = tgt[0] - root[0], dy = tgt[1] - root[1], d = Math.min(Math.hypot(dx, dy), a + b - 1e-4);
	const base = Math.atan2(dx, dy), off = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
	const ang = base + bend * off;
	return [root[0] + Math.sin(ang) * a, root[1] + Math.cos(ang) * a];
};
const mix = (a, b, t) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t;
const pose = (a, b, t) => { const o = {}; for (const k in a) o[k] = mix(a[k], b[k], t); return o; };
const ease = (t) => 0.5 - Math.cos(t * Math.PI) / 2;

/* each exercise: two key poses (ping-pong) or a function of phase */
export const EX = {
	squat: { dur: 2.4, ink: '#0A0A0B', a: { hip: [-0.03, 0.55], to: 3, nk: 0, foot: [0.02, 0.035] }, b: { hip: [-0.2, 0.31], to: 40, nk: -10, foot: [0.02, 0.035] }, bar: true },
	swing: { dur: 1.7, ink: '#0A0A0B', a: { hip: [-0.17, 0.47], to: 62, nk: -20, foot: [0.02, 0.035], hand: [-0.06, 0.2] }, b: { hip: [-0.02, 0.55], to: -6, nk: 0, foot: [0.02, 0.035], hand: [0.32, 0.82] }, kb: true },
	curl: { dur: 1.9, ink: '#0A0A0B', a: { hip: [0, 0.55], to: -2, nk: 0, foot: [0.02, 0.035], ua: 164, fa: 168 }, b: { hip: [0, 0.55], to: -6, nk: 0, foot: [0.02, 0.035], ua: 160, fa: 14 }, db: true },
	pushup: { dur: 2, ink: '#0A0A0B', a: { hip: [-0.03, 0.26], to: 64, nk: 18, foot: [-0.5, 0.035], hand: [0.27, 0.035] }, b: { hip: [0, 0.15], to: 79, nk: 6, foot: [-0.5, 0.035], hand: [0.27, 0.035] } },
	run: { dur: 0.9, ink: '#E3261C', fn: true },
	pullup: { dur: 2.4, ink: '#0A0A0B', a: { hip: [-0.03, 0.35], to: -3, nk: 0, foot: [-0.17, 0.03], hand: [0.03, 1] }, b: { hip: [-0.02, 0.58], to: -7, nk: -6, foot: [-0.17, 0.23], hand: [0.03, 1] }, rig: true },
	rope: { dur: 0.62, ink: '#0A0A0B', fn: 'rope' },
};

export const draw = (svg, ex, ph) => {
	const W = 1.9, H = 1.18, x0 = ex === EX.pushup ? -0.82 : -0.95, y0 = -0.06;
	let p, legs = [], arms = [], extra = '';
	if (ex.fn === 'rope') {
		const th = ph * Math.PI * 2, hop = 0.1 * Math.max(0, -Math.cos(th));
		const hip = [0, 0.5 + hop], to = 3, sh = A(hip, V(to, L.to)), hd = A(sh, V(to + 4, 0.13));
		const foot = [0.03, 0.035 + hop], knee = ik(foot, hip, L.sh, L.th, 1); legs.push([foot, knee, hip, 0]);
		const hand = [0.15, hip[1] + 0.02], el = ik(sh, hand, L.ua, L.fa, -1); arms.push([sh, el, hand, 0]);
		const c = [0.06, 0.56 + hop], rr = 0.6, Rp = [c[0] + Math.sin(th) * rr, c[1] + Math.cos(th) * rr];
		const mid = [(hand[0] + Rp[0]) / 2, (hand[1] + Rp[1]) / 2], ctl = [c[0] + (mid[0] - c[0]) * 1.45, c[1] + (mid[1] - c[1]) * 1.45];
		const ct2 = [c[0] + (mid[0] - c[0]) * 1.12 + 0.05, c[1] + (mid[1] - c[1]) * 1.12];
		extra = `<path d="M X${hand[0]} Y${hand[1]} Q X${ctl[0]} Y${ctl[1]} X${Rp[0]} Y${Rp[1]} Q X${ct2[0]} Y${ct2[1]} X${hand[0]} Y${hand[1]}" fill="none" stroke="${ex.ink}" stroke-width=".026"/>`;
		p = { hip, sh, hd };
	} else if (ex.fn) {
		const t = ph * Math.PI * 2, bob = Math.abs(Math.sin(t)) * 0.03;
		const hip = [-0.02, 0.5 + bob], to = 14, sh = A(hip, V(to, L.to)), hd = A(sh, V(to + 6, 0.13));
		[0, Math.PI].forEach((o, i) => {
			const c = t + o, fx = Math.cos(c) * 0.26, fy = 0.035 + Math.max(0, Math.sin(c)) * 0.17;
			const k = ik(hip, [fx, fy], L.th, L.sh, -1); legs.push([[fx, fy], k, hip, i]);
			const u = 180 - Math.cos(c) * 48, el = A(sh, V(u, L.ua)), hd2 = A(el, V(u - 105, L.fa)); arms.push([sh, el, hd2, i]);
		});
		p = { hip, sh, hd };
	} else {
		const k = ease(ph < 0.5 ? ph * 2 : 2 - ph * 2), q = pose(ex.a, ex.b, k);
		const hip = q.hip, sh = A(hip, V(q.to, L.to)), hd = A(sh, V(q.to * 0.7 + q.nk, 0.13));
		const knee = ik(q.foot, hip, L.sh, L.th, 1); legs.push([q.foot, knee, hip, 0]);
		let hand;
		if (ex.bar) { hand = A(sh, V(q.to - 105, 0.09)); const el = ik(sh, hand, L.ua, L.fa, -1); arms.push([sh, el, hand, 0]); extra = `<circle cx="X${hand[0]}" cy="Y${hand[1]}" r=".15" fill="${ex.ink}"/><circle cx="X${hand[0]}" cy="Y${hand[1]}" r=".035" fill="BG"/>`; }
		else if (q.hand) { hand = q.hand; const el = ik(sh, hand, L.ua, L.fa, ex === EX.pushup || ex.rig ? 1 : -1); arms.push([sh, el, hand, 0]); }
		else { const el = A(sh, V(q.ua, L.ua)); hand = A(el, V(q.fa, L.fa)); arms.push([sh, el, hand, 0]); }
		if (ex.plate) extra = `<circle cx="X${hand[0]}" cy="Y${hand[1]}" r=".13" fill="${ex.ink}"/><circle cx="X${hand[0]}" cy="Y${hand[1]}" r=".03" fill="#0A0A0B"/>`;
		if (ex.rig) extra = `<rect x="X-.48" y="Y1.02" width=".96" height=".04" fill="${ex.ink}"/><rect x="X-.5" y="Y1.04" width=".035" height="1.12" fill="${ex.ink}" opacity=".5"/><rect x="X.465" y="Y1.04" width=".035" height="1.12" fill="${ex.ink}" opacity=".5"/>`;
		if (ex.mb) extra = `<circle cx="X${hand[0] + 0.06}" cy="Y${hand[1]}" r=".085" fill="${ex.ink}"/>`;
		if (ex.kb) extra = `<circle cx="X${hand[0]}" cy="Y${hand[1] - 0.085}" r=".075" fill="${ex.ink}"/>`;
		if (ex.db) extra = `<circle cx="X${hand[0]}" cy="Y${hand[1]}" r=".062" fill="${ex.ink}"/><circle cx="X${hand[0]}" cy="Y${hand[1]}" r=".02" fill="BG"/>`;
		p = { hip, sh, hd };
	}
	const X = (v) => (v - x0).toFixed(3), Y = (v) => (H + y0 - v).toFixed(3), P = (pts) => pts.map((q) => `${X(q[0])},${Y(q[1])}`).join(' ');
	const bg = getComputedStyle(svg.parentElement).backgroundColor;
	let s = '';
	legs.sort((a, b) => a[3] - b[3]).forEach(([f, k, h, i]) => {
		const op = legs.length > 1 && i === 1 ? ' opacity=".55"' : '';
		s += `<polyline class="fig" stroke="${ex.ink}" stroke-width=".11"${op} points="${P([[f[0] + 0.1, f[1] - 0.005], [f[0] - 0.03, f[1] - 0.005]])} ${P([f])}"/><polyline class="fig" stroke="${ex.ink}" stroke-width=".11"${op} points="${P([f, k, h])}"/>`;
	});
	s += `<polyline class="fig" stroke="${ex.ink}" stroke-width=".16" points="${P([p.hip, p.sh])}"/>`;
	s += `<circle cx="${X(p.hd[0])}" cy="${Y(p.hd[1])}" r=".075" fill="${ex.ink}"/>`;
	arms.forEach(([a, e, h, i]) => { const op = arms.length > 1 && i === 1 ? ' opacity=".55"' : ''; s += `<polyline class="fig" stroke="${ex.ink}" stroke-width=".08"${op} points="${P([a, e, h])}"/>`; });
	s += extra.replace(/X(-?[\d.e-]+)/g, (m, v) => X(+v)).replace(/Y(-?[\d.e-]+)/g, (m, v) => Y(+v)).replace('BG', bg);
	if (!ex.noGround) s += `<line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="${ex.ink}" stroke-opacity=".18" stroke-width=".008"/>`;
	svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
	svg.innerHTML = s;
};
