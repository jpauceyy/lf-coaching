import { $, $$, RM, state } from './util.js';

/** BMI calculator. */
export function initBmi() {
	const root = $('.lf-bmi');
	if (!root) return;
	const bh = $('[data-bmi=height]', root), bw = $('[data-bmi=weight]', root);
	const val = $('[data-bmi=value]', root), cat = $('[data-bmi=category]', root), mark = $('[data-bmi=marker]', root);
	const calc = () => {
		const h = parseFloat(bh.value) / 100, w = parseFloat(bw.value);
		if (!(h > 1 && h < 2.6 && w > 25 && w < 350)) { val.textContent = '00.0'; val.style.color = '#4A4A50'; cat.textContent = 'Enter height and weight'; mark.style.left = '0%'; return; }
		const v = w / (h * h);
		cat.textContent = v < 18.5 ? 'Underweight' : v < 25 ? 'Healthy weight' : v < 30 ? 'Overweight' : 'Obese';
		val.textContent = v.toFixed(1); val.style.color = '';
		mark.style.left = Math.min(100, Math.max(0, (v - 15) / 25 * 100)) + '%';
	};
	[bh, bw].forEach((i) => i.addEventListener('input', calc));
}

/** Multi-step application form → REST endpoint. */
export function initApplication() {
	const root = $('.lf-app');
	if (!root) return;
	const form = $('form', root), done = $('.lf-done', root), section = root.closest('.lf-apply') || root;
	const sts = $$('.lf-st', form), names = (root.dataset.steps || 'About you|Your goals|Package').split('|');
	const stepLab = $('[data-step-label]', root), pbar = $('[data-pbar]', root), head = $('.lf-stp-h', root), formErr = $('[data-form-error]', root);
	const setErr = (el, msg) => { const f = el.closest('.lf-f'); f.classList.toggle('bad', !!msg); const e = f.querySelector(':scope > .lf-err'); if (e) e.textContent = msg || ''; };
	const check = (n) => {
		if (n === 1) {
			const nm = form.elements.name, em = form.elements.email;
			const a = !!nm.value.trim(), b = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value.trim());
			setErr(nm, a ? '' : 'Please add your name.'); setErr(em, b ? '' : 'Please add a valid email address.'); return a && b;
		}
		if (n === 2) { const g = form.querySelector('[name=goal]:checked'); setErr(form.querySelector('[name=goal]'), g ? '' : 'Choose your primary goal.'); return !!g; }
		const k = form.querySelector('[name=pkg]:checked'); setErr(form.querySelector('[name=pkg]'), k ? '' : 'Choose a package.'); return !!k;
	};
	let cur = 1;
	const go = (n) => {
		if (n > cur && !check(cur)) { form.querySelector('.lf-st:not([hidden]) .bad input, .lf-st:not([hidden]) .bad select')?.focus(); return; }
		cur = n; sts.forEach((s) => { s.hidden = +s.dataset.st !== n; });
		stepLab.textContent = `Step ${n} of ${sts.length} · ${names[n - 1] || ''}`; pbar.style.width = (n / sts.length * 100) + '%';
		const top = head.getBoundingClientRect().top; if (top < 80) scrollBy({ top: top - 100, behavior: RM ? 'auto' : 'smooth' });
		sts[n - 1].querySelector('input,select,textarea')?.focus({ preventScroll: true });
	};
	$$('[data-go]', form).forEach((b) => b.addEventListener('click', () => go(+b.dataset.go)));
	form.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && cur < sts.length) { e.preventDefault(); go(cur + 1); } });

	/* choosing a package card pre-selects it in the form (matched on the card's heading) */
	$$('.lf-pk .wp-block-button__link').forEach((a) => a.addEventListener('click', () => {
		const card = a.closest('.lf-pk'), name = (card?.querySelector('h3')?.textContent || '').trim().toLowerCase();
		const r = $$('[name=pkg]', form).find((x) => x.dataset.name === name);
		if (r) r.checked = true;
	}));

	const first = (v) => (v || '').trim().split(/\s+/)[0];
	form.addEventListener('submit', async (e) => {
		e.preventDefault();
		if (!check(3)) return;
		const btn = form.querySelector('[type=submit]');
		btn.disabled = true; formErr.textContent = '';
		const data = Object.fromEntries(new FormData(form).entries());
		data.t = Math.round(performance.now()); /* time on page: the server rejects instant bot posts */
		try {
			const res = await fetch(root.dataset.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
			const json = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(json.message || 'Something went wrong. Please try again.');
			$('[data-done-h]', root).textContent = (root.dataset.thanks || 'Thanks, {name}.').replace('{name}', first(data.name));
			$('[data-done-p]', root).textContent = `${data.goal} · ${data.pkg}. ${root.dataset.success || ''}`.trim();
			form.hidden = true; head.hidden = true; done.classList.add('show'); section.classList.add('sent');
			if (state.lenis) state.lenis.scrollTo(section, { offset: 0 }); else section.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
			done.focus({ preventScroll: true });
		} catch (err) {
			formErr.textContent = err.message;
		} finally { btn.disabled = false; }
	});
	$('[data-again]', root).addEventListener('click', () => { done.classList.remove('show'); section.classList.remove('sent'); form.reset(); form.hidden = false; head.hidden = false; go(1); });
}
