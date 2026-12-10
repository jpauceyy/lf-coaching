import { initButtons } from './buttons.js';
import { initLenis, initPageChrome } from './scroll.js';
import { initHero } from './hero.js';
import { initLift } from './lift.js';
import { initMission } from './mission.js';
import { initDeck } from './deck.js';
import { initBenefitsScene, initPillars, initProcess } from './scenes.js';
import { initResults } from './results.js';
import { initBmi, initApplication } from './apply.js';
import { initSplash } from './splash.js';
import { initNfSteps } from './nf-steps.js';

/* one failing module must never take the rest of the page down */
const safe = (fn) => { try { fn(); } catch (e) { console.error('[jsp-theme]', fn.name, e); } };

const boot = () => {
	[initLenis, initButtons, initPageChrome, initHero, initLift, initMission, initDeck, initBenefitsScene, initPillars, initProcess, initResults, initBmi, initApplication, initNfSteps, initSplash].forEach(safe);
};
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', boot) : boot();
