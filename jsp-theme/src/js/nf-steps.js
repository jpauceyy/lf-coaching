/**
 * Step-by-step flow for the Ninja Forms application form (multi-step is a paid Ninja Forms add-on).
 * Ninja Forms renders its fields with JavaScript, so this waits for them, then splits the fields into three
 * steps, adds a progress header and Next / Back buttons, and checks the required fields of each step before moving on.
 * Submission, spam checks, e-mail and storage are all still done by Ninja Forms.
 */
const STEPS = [
	{ name: 'About you', keys: ['name', 'email', 'age', 'gender'] },
	{ name: 'Your goals', keys: ['goal', 'current', 'target', 'experience', 'injuries'] },
	{ name: 'Package', keys: ['package', 'submit'] },
];
const REQUIRED = ['name', 'email', 'goal', 'package'];
const MSG = { name: 'Please enter your name.', email: 'Please enter a valid email address.', goal: 'Please choose a goal.', package: 'Please choose a package.' };

const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

function keyOf(field) {
	const c = field.querySelector('.nf-field-container');
	const t = c && c.getAttribute('data-testid');
	return t ? t.replace(/^nf-field-/, '') : '';
}

function build(wrap) {
	if (wrap.dataset.lfSteps) return;
	const fields = [...wrap.querySelectorAll(':scope > nf-field')];
	if (fields.length < 8) return; /* not rendered yet */
	wrap.dataset.lfSteps = '1';

	const byKey = {};
	fields.forEach((f) => { byKey[keyOf(f)] = f; });
	const stepOf = (f) => Math.max(0, STEPS.findIndex((s) => s.keys.includes(keyOf(f))));

	const head = el('div', 'lf-stp-h', '<span class="lf-lab" aria-live="polite"></span><span class="lf-pbar" aria-hidden="true"><i></i></span>');
	const label = head.querySelector('.lf-lab');
	const bar = head.querySelector('i');
	wrap.parentNode.insertBefore(head, wrap);

	const nav = el('div', 'lf-nav-st');
	const back = el('button', 'lf-btn lf-btn-g', '<span aria-hidden="true">←</span> Back');
	const next = el('button', 'lf-btn lf-btn-p', 'Next <span aria-hidden="true">→</span>');
	back.type = next.type = 'button';
	nav.append(back, next);
	wrap.after(nav);

	let cur = 0;

	const clearErr = (f) => { const c = f.querySelector('.nf-field-container'); if (c) c.classList.remove('lf-bad'); const m = f.querySelector('.lf-step-err'); if (m) m.remove(); };
	const showErr = (f, text) => {
		clearErr(f);
		const c = f.querySelector('.nf-field-container');
		if (!c) return;
		c.classList.add('lf-bad');
		c.append(el('div', 'lf-step-err', text));
	};
	const valueOk = (f, key) => {
		const radios = f.querySelectorAll('input[type=radio]');
		if (radios.length) return [...radios].some((r) => r.checked);
		const i = f.querySelector('input,textarea,select');
		const v = i ? i.value.trim() : '';
		if (key === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
		return v !== '';
	};
	const validate = (n) => {
		let first = null;
		STEPS[n].keys.filter((k) => REQUIRED.includes(k)).forEach((k) => {
			const f = byKey[k];
			if (!f) return;
			if (valueOk(f, k)) { clearErr(f); } else { showErr(f, MSG[k]); first = first || f; }
		});
		if (first) { const i = first.querySelector('input,textarea,select'); if (i) i.focus({ preventScroll: true }); }
		return !first;
	};

	const go = (n, scroll) => {
		cur = n;
		fields.forEach((f) => { f.hidden = stepOf(f) !== n; });
		label.textContent = `Step ${n + 1} of ${STEPS.length} · ${STEPS[n].name}`;
		bar.style.width = ((n + 1) / STEPS.length * 100) + '%';
		back.hidden = n === 0;
		next.hidden = n === STEPS.length - 1;
		nav.style.justifyContent = n === 0 ? 'flex-end' : 'space-between';
		nav.hidden = n === STEPS.length - 1 && true; /* last step: Ninja Forms' own submit button is shown, Back sits beside it */
		const sub = byKey.submit && byKey.submit.querySelector('.nf-field-element');
		let b2 = sub && sub.querySelector('.lf-step-back');
		if (sub && n === STEPS.length - 1 && !b2) {
			b2 = el('button', 'lf-btn lf-btn-g lf-step-back', '<span aria-hidden="true">←</span> Back');
			b2.type = 'button';
			b2.addEventListener('click', () => go(STEPS.length - 2, true));
			sub.prepend(b2);
		}
		if (scroll) wrap.closest('.lf-apply-form, .lf-nf').scrollIntoView({ behavior: 'smooth', block: 'start' });
	};

	next.addEventListener('click', () => { if (validate(cur)) go(cur + 1, true); });
	back.addEventListener('click', () => go(cur - 1, true));
	wrap.addEventListener('input', (e) => { const f = e.target.closest('nf-field'); if (f) clearErr(f); });
	wrap.addEventListener('change', (e) => { const f = e.target.closest('nf-field'); if (f) clearErr(f); });
	/* Enter inside a step moves on instead of submitting early */
	wrap.addEventListener('keydown', (e) => {
		if (e.key === 'Enter' && cur < STEPS.length - 1 && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); next.click(); }
	});
	go(0, false);
}

export function initNfSteps() {
	const root = document.querySelector('.lf-nf-wrap');
	if (!root) return;
	const tryBuild = () => { const wrap = root.querySelector('nf-fields-wrap'); if (wrap) build(wrap); };
	new MutationObserver(tryBuild).observe(root, { childList: true, subtree: true });
	tryBuild();
}
