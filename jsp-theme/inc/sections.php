<?php
/**
 * Home-page sections, built from core blocks.
 *
 * Each function returns serialized block markup. They feed both the individual inserter
 * patterns (patterns/*.php) and the full "Home" page created on theme activation.
 *
 * Editing notes live in README.md. The short version:
 *  - every heading/paragraph/list/button/image is a normal block: just click and edit
 *  - <br> inside a heading = a new line (Shift+Enter); the italic/outline/red word is <em>
 *  - mission rows: <sub> small lead-in, <sup> small line above, <em> red word, {squat} {swing:bone} … stickers
 *
 * @package jsp-theme
 */

defined( 'ABSPATH' ) || exit;

function jsp_section_hero(): string {
	$film = jsp_video( jsp_asset( 'video/hero.mp4' ), jsp_asset( 'img/hero-poster.webp' ) );
	$aside = jsp_group(
		jsp_p( 'LF Coaching is personalised online coaching for weight loss, muscle gain and peak performance, <strong>built around your life, with no excuses and just results.</strong>' )
		. jsp_buttons( array( array( 'text' => 'Apply for coaching', 'url' => '#apply' ) ) ),
		array( 'class' => 'lf-hero-aside' )
	);
	$inner = jsp_group( jsp_group( $film, array( 'class' => 'lf-hero-img' ) )
		. jsp_group( jsp_heading( 1, 'Built for<br>your <em>next</em><br>level.', 'lf-disp lf-h1' ) . $aside, array( 'class' => 'lf-hero-in' ) ),
		array( 'class' => 'lf-hero' ) );
	return jsp_group( $inner, array( 'tag' => 'section', 'anchor' => 'top', 'align' => 'full', 'class' => 'lf-hero-wrap' ) );
}

function jsp_section_lift(): string {
	$txt = jsp_group(
		jsp_p( 'Finally', 'lf-lift-k lf-split' )
		. jsp_heading( 2, 'No fads.<br>No gimmicks.', 'lf-disp lf-split' )
		. jsp_p( 'Just science, hard work and consistency, coached properly.', 'lf-lift-sub' ),
		array( 'class' => 'lf-lift-txt' )
	);
	return jsp_group( jsp_group( $txt, array( 'class' => 'lf-lift-pin' ) ), array( 'tag' => 'section', 'align' => 'full', 'class' => 'lf-lift' ) );
}

function jsp_section_mission(): string {
	$rows = array(
		'<sup>My</sup> Mission?',
		'<sub>I help</sub> Busy people',
		'{squat:red} Lose fat,',
		'Build muscle {swing:bone}',
		'<sub>and</sub> Create',
		'Sustain- {run:graph}',
		'able habits',
		'<sub>through</sub> Person-',
		'{curl:red} alised',
		'Online coach-',
		'<em>ing.</em> {pushup:bone}',
	);
	$out = '';
	foreach ( $rows as $r ) {
		$out .= jsp_p( $r, 'lf-mr' );
	}
	$inner = jsp_heading( 2, 'My mission: I help busy people lose fat, build muscle and create sustainable habits through personalised online coaching.', 'lf-sr' )
		. jsp_group( $out, array( 'class' => 'lf-mis-rows' ) )
		. jsp_p( 'Built on science, hard work and consistency. Not fad diets. Not gimmicks.', 'lf-mis-note lf-rv' );
	return jsp_group( $inner, array( 'tag' => 'section', 'align' => 'full', 'class' => 'lf-mis' ) );
}

/** One package card. $ex picks the pictogram: curl | squat | swing | run | pullup | pushup | rope */
function jsp_package( string $id, string $tone, string $ex, string $name, string $price, string $tagline, array $features, string $url = '#apply' ): string {
	$inner = jsp_heading( 3, $name )
		. jsp_p( '<strong>' . $price . '</strong> / month', 'lf-pr' )
		. jsp_p( $tagline, 'lf-tg' )
		. jsp_list( $features )
		. jsp_buttons( array( array( 'text' => 'Choose ' . $name, 'url' => $url ) ) );
	return jsp_group( $inner, array( 'anchor' => $id, 'class' => "lf-pk {$tone} ex-{$ex}" ) );
}

function jsp_section_packages(): string {
	$chips = jsp_buttons(
		array(
			array( 'text' => 'A plan to follow', 'url' => '#pick-1' ),
			array( 'text' => 'Training + nutrition', 'url' => '#pick-2' ),
			array( 'text' => 'Direct access', 'url' => '#pick-3' ),
			array( 'text' => 'Daily accountability', 'url' => '#pick-4' ),
		),
		'lf-chips'
	);
	$side = jsp_group(
		jsp_p( 'Choose the level of support you need to reach your goals. Every package is fully online, built around you and billed monthly.' )
		. jsp_p( 'What do you need most?', 'lf-lab' )
		. $chips,
		array( 'class' => 'lf-sec-side lf-rv' )
	);
	$head = jsp_group( jsp_heading( 2, 'Coaching<br>packages', 'lf-disp lf-rv' ) . $side, array( 'class' => 'lf-sec-head' ) );

	$cards = jsp_package( 't-starter', 'k1', 'curl', 'Starter', '£49', 'Perfect for self-starters needing direction.', array( 'Custom workout plan', 'Monthly check-in', 'Form review' ) )
		. jsp_package( 't-pro', 'k2', 'squat', 'Pro', '£99', 'Comprehensive plan for serious results.', array( 'Workout + nutrition plan', 'Weekly check-ins', 'Macro adjustments', 'Priority email support' ) )
		. jsp_package( 't-elite', 'k3', 'swing', 'Elite', '£149', 'High-level coaching and accountability.', array( array( 'html' => 'Everything in Pro', 'class' => 'inc' ), '24/7 WhatsApp support', 'Video call check-ins', 'Supplement protocol' ) )
		. jsp_package( 't-plus', 'k4', 'run', 'Elite Plus', '£199', 'The ultimate 1-on-1 coaching experience.', array( array( 'html' => 'Everything in Elite', 'class' => 'inc' ), 'Daily accountability', 'Custom meal prep guide', 'Mindset coaching' ) );

	$inner = $head
		. jsp_group( $cards, array( 'class' => 'lf-stage' ) )
		. jsp_p( 'Click any card to bring it forward and compare packages.', 'lf-deck-hint' );
	return jsp_group( $inner, array( 'tag' => 'section', 'anchor' => 'coaching', 'align' => 'full', 'class' => 'lf-coach is-style-light lf-section' ) );
}

function jsp_section_benefits(): string {
	$list = jsp_list(
		array(
			'A programme built around your goals, schedule and experience',
			'Nutrition and macros that fit real life',
			'Check-ins that keep you accountable',
			'Form reviews so every rep counts',
			'Direct access to your coach',
			'Habits that last long after the plan ends',
		),
		'lf-ben-list lf-rv',
		true
	);
	$inner = jsp_heading( 2, 'Your<br>benefits', 'lf-disp lf-rv' )
		. $list
		. jsp_group( jsp_p( 'Train anywhere · Coached online', 'lf-lab lf-ben-cap' ), array( 'class' => 'lf-ben-scene' ) );
	return jsp_group( $inner, array( 'tag' => 'section', 'anchor' => 'benefits', 'align' => 'full', 'class' => 'lf-ben is-style-red' ) );
}

function jsp_pillar( string $tone, string $ex, string $label, string $title, string $p1, string $p2 ): string {
	$text  = jsp_group( jsp_p( $label, 'lf-lab' ) . jsp_heading( 3, $title ) . jsp_p( $p1 ) . jsp_p( $p2 ), array( 'class' => 'lf-pl-t' ) );
	$inner = jsp_group( $text, array( 'class' => 'lf-pl-in' ) );
	return jsp_group( $inner, array( 'class' => "lf-pl {$tone} ex-{$ex}" ) );
}

function jsp_section_method(): string {
	$copy = jsp_group(
		jsp_p( 'With over a decade in the fitness industry, I\'ve seen every fad diet and gimmick. I don\'t just give you a plan. I teach you how to train, how to eat and how to keep your results for life.' )
		. jsp_buttons( array( array( 'text' => 'Apply for coaching', 'url' => '#apply' ) ) ),
		array( 'class' => 'lf-phil-copy lf-rv' )
	);
	$pillars = jsp_pillar( 'c1', 'pullup', '01 · Train', 'How to train', 'Custom programming built around your goals, schedule and experience, with form review so every rep counts.', 'Every session sets out exactly what to do and why, so you train with confidence instead of guessing. As you get stronger, the plan moves with you, wherever you train.' )
		. jsp_pillar( 'c2', 'eat', '02 · Eat', 'How to eat', 'Nutrition plans and macro adjustments from Pro upwards, built around real life, not a fad diet.', 'Your targets are adjusted as your progress changes, so you learn how to eat for your goals in a way you can actually keep up. Elite Plus adds a custom meal prep guide.' )
		. jsp_pillar( 'c3', 'rope', '03 · Maintain', 'How to keep it', 'Check-ins and accountability that turn the plan into habits that last long after it ends.', 'From monthly check-ins on Starter to daily accountability on Elite Plus, the support is there to keep you consistent, and to teach you how to keep your results for life.' );
	$inner = jsp_heading( 2, 'Science.<br>Hard work.<br><em>Consistency.</em>', 'lf-disp lf-rv' )
		. $copy
		. jsp_group( $pillars, array( 'class' => 'lf-pillars' ) );
	return jsp_group( $inner, array( 'tag' => 'section', 'anchor' => 'method', 'align' => 'full', 'class' => 'lf-phil is-style-light lf-section' ) );
}

function jsp_step( string $n, string $title, string $text ): string {
	return jsp_group( jsp_p( $n, 'lf-sn' ) . jsp_heading( 3, $title ) . jsp_p( $text ), array( 'class' => 'lf-step' ) );
}

function jsp_section_process(): string {
	$top   = jsp_group( jsp_heading( 2, 'How it<br>works', 'lf-disp lf-rv' ) . jsp_p( 'Four stages, from first form to finished result. You\'ll always know what happens next.', 'lf-rv' ), array( 'class' => 'lf-proc-top' ) );
	$steps = jsp_step( '01', 'Apply', 'Fill out the detailed application form below.' )
		. jsp_step( '02', 'Consult', 'We discuss your goals and your training history.' )
		. jsp_step( '03', 'Custom plan', 'You receive a programme tailored to you.' )
		. jsp_step( '04', 'Transform', 'Execute, check in and see the results.' );
	return jsp_group( $top . jsp_group( $steps, array( 'class' => 'lf-steps' ) ), array( 'tag' => 'section', 'align' => 'full', 'class' => 'lf-proc lf-section' ) );
}

function jsp_slide( string $label, string $big, string $foot, string $quote, string $who, bool $small = false ): string {
	$metric = jsp_group(
		jsp_p( $label, 'lf-lab' ) . jsp_p( $big, 'lf-metric-n' . ( $small ? ' is-small' : '' ) ) . jsp_p( $foot, 'lf-lab' ),
		array( 'class' => 'lf-metric' )
	);
	return jsp_group( $metric . jsp_quote( $quote, $who ), array( 'class' => 'lf-slide' ) );
}

function jsp_section_results(): string {
	$slides = jsp_slide( 'Fat loss', '14<sub>kg</sub>', 'Lost in 4 months', '“I lost 14kg in 4 months and gained confidence I never knew I had. The accountability was exactly what I needed.”', 'Sarah M.' )
		. jsp_slide( 'Recomposition', '+5<sub>kg</sub>', 'Lean muscle, while dropping fat', '“Added 5kg of lean muscle while dropping body fat. The programming is elite and the check-ins keep you on track.”', 'James T.' )
		. jsp_slide( 'Lifestyle', 'Time<br>found', 'Training around a busy schedule', '“As a busy mom, I thought I didn\'t have time. This coaching showed me how to fit fitness into my crazy schedule.”', 'Emma R.', true );
	$inner = jsp_group( jsp_heading( 2, 'Real<br>results', 'lf-disp lf-rv' ), array( 'class' => 'lf-res-top' ) )
		. jsp_group( $slides, array( 'class' => 'lf-slides' ) )
		. jsp_p( 'Testimonials as published on lukefenners.com', 'lf-lab lf-src' );
	return jsp_group( $inner, array( 'tag' => 'section', 'anchor' => 'results', 'align' => 'full', 'class' => 'lf-res is-style-graphite lf-section' ) );
}

function jsp_section_about(): string {
	$portrait = jsp_group( jsp_image( jsp_asset( 'img/coach.webp' ), 'Portrait of coach Luke Fenners in the gym', 'Luke Fenners · Coach, LF Coaching' ), array( 'class' => 'lf-portrait lf-rv' ) );
	$copy     = jsp_group(
		jsp_p( 'Meet your coach', 'lf-lab' )
		. jsp_heading( 2, 'A decade in.<br>No gimmicks.', 'lf-disp' )
		. jsp_p( '“I help busy people lose fat, build muscle and create sustainable habits through personalised online coaching.”', 'lf-lead' )
		. jsp_p( 'With over a decade in the fitness industry, I\'ve seen every fad diet and gimmick. My philosophy is built on science, hard work and consistency.' )
		. jsp_p( 'I don\'t just give you a plan; I teach you how to train, how to eat, and how to maintain your results for life.' )
		. jsp_buttons(
			array(
				array( 'text' => 'Work with me', 'url' => '#apply' ),
				array( 'text' => 'Instagram @lukefenners', 'url' => 'https://www.instagram.com/lukefenners', 'style' => 'ghost', 'blank' => true ),
			)
		),
		array( 'class' => 'lf-about-c lf-rv' )
	);
	return jsp_group( $portrait . $copy, array( 'tag' => 'section', 'anchor' => 'about', 'align' => 'full', 'class' => 'lf-about lf-section' ) );
}

function jsp_section_apply(): string {
	$left = jsp_group(
		jsp_heading( 2, 'Apply for<br>coaching', 'lf-disp lf-rv' )
		. jsp_p( 'Fill out the form to see if we\'re a good fit. Serious enquiries only. Get a quick baseline first if you like.', 'lf-apply-intro lf-rv' )
		. "<!-- wp:jsp/bmi-calculator /-->\n"
	);
	$right = jsp_group( "<!-- wp:jsp/application-form /-->\n", array( 'class' => 'lf-apply-form lf-rv' ) );
	return jsp_group( $left . $right, array( 'tag' => 'section', 'anchor' => 'apply', 'align' => 'full', 'class' => 'lf-apply lf-section' ) );
}

function jsp_section_final(): string {
	$row = jsp_group(
		jsp_p( 'Applications are reviewed personally. Tell me where you are and where you want to be.' )
		. jsp_buttons(
			array(
				array( 'text' => 'Apply for coaching', 'url' => '#apply' ),
				array( 'text' => 'View packages', 'url' => '#coaching', 'style' => 'ghost' ),
			)
		),
		array( 'class' => 'lf-final-row lf-rv' )
	);
	$in   = jsp_group( jsp_heading( 2, 'Ready to<br><em>transform?</em>', 'lf-disp lf-rv' ) . $row, array( 'class' => 'lf-final-in' ) );
	$marq = jsp_group( jsp_list( array( 'Weight loss', 'Muscle gain', 'Strength', 'Performance', 'Nutrition', 'Accountability' ), 'lf-marq-list' ), array( 'class' => 'lf-marq' ) );
	return jsp_group( $in . $marq, array( 'tag' => 'section', 'align' => 'full', 'class' => 'lf-final' ) );
}

/** Header (logo, nav, CTA). */
function jsp_section_header(): string {
	$brand = jsp_group(
		jsp_html( '<a class="lf-logo-link" href="' . jsp_home() . '" aria-label="LF Coaching, home">' . jsp_logo_svg() . '</a>' )
		. jsp_group(
			jsp_p( '<a href="' . jsp_home() . '">Luke Fenners</a>', 'lf-brand-name' ) . jsp_p( 'Online coaching', 'lf-brand-sub' ),
			array( 'class' => 'lf-brand-text' )
		),
		array( 'class' => 'lf-brand' )
	);
	$links = array(
		array( 'Coaching', '#coaching' ),
		array( 'Method', '#method' ),
		array( 'Results', '#results' ),
		array( 'About', '#about' ),
	);
	$nav = '';
	foreach ( $links as $l ) {
		$nav .= '<!-- wp:navigation-link' . jsp_attrs( array( 'label' => $l[0], 'type' => '', 'url' => jsp_home( $l[1] ), 'kind' => 'custom', 'isTopLevelLink' => true ) ) . " /-->\n";
	}
	$nav_block = '<!-- wp:navigation' . jsp_attrs(
		array(
			'overlayMenu'            => 'mobile',
			'overlayBackgroundColor' => 'ink',
			'overlayTextColor'       => 'bone',
			'className'              => 'lf-links',
			'layout'                 => array( 'type' => 'flex', 'setCascadingProperties' => true ),
		)
	) . " -->\n{$nav}<!-- /wp:navigation -->\n";
	$cta = jsp_buttons( array( array( 'text' => 'Apply now', 'url' => jsp_home( '#apply' ) ) ), 'lf-nav-cta' );
	return jsp_group( jsp_group( $brand . $nav_block . $cta, array( 'class' => 'lf-nav-in' ) ), array( 'class' => 'lf-nav' ) );
}

/** Footer + sticky mobile CTA bar. */
function jsp_section_footer(): string {
	$link_list = static function ( array $links ): string {
		$items = array();
		foreach ( $links as $l ) {
			$items[] = '<a href="' . esc_url( $l[1] ) . '"' . ( ! empty( $l[2] ) ? ' target="_blank" rel="noreferrer noopener"' : '' ) . '>' . $l[0] . '</a>';
		}
		return jsp_list( $items );
	};
	$brand = jsp_group(
		jsp_html( '<a class="lf-brand" href="' . jsp_home() . '">' . jsp_logo_svg() . '<span class="lf-brand-text"><span class="lf-brand-name">Luke Fenners</span><span class="lf-brand-sub" style="display:block">LF Coaching</span></span></a>' )
		. jsp_p( 'Online coaching for weight loss, muscle gain and peak performance.', 'lf-ft-about' )
	);
	$cols = $brand
		. jsp_group( jsp_heading( 3, 'Coaching' ) . $link_list( array( array( 'Starter', jsp_home( '#t-starter' ) ), array( 'Pro', jsp_home( '#t-pro' ) ), array( 'Elite', jsp_home( '#t-elite' ) ), array( 'Elite Plus', jsp_home( '#t-plus' ) ) ) ) )
		. jsp_group( jsp_heading( 3, 'Explore' ) . $link_list( array( array( 'Method', jsp_home( '#method' ) ), array( 'Results', jsp_home( '#results' ) ), array( 'About', jsp_home( '#about' ) ), array( 'Apply', jsp_home( '#apply' ) ) ) ) )
		. jsp_group( jsp_heading( 3, 'Follow' ) . $link_list( array( array( 'Instagram', 'https://www.instagram.com/lukefenners', true ), array( '@lukefenners', 'https://www.instagram.com/lukefenners', true ) ) ) );
	$bottom = jsp_group(
		jsp_p( '© ' . gmdate( 'Y' ) . ' LF Coaching. All rights reserved.', 'lf-lab' )
		. jsp_p( '<a href="https://jpsauce.co.uk" target="_blank" rel="noreferrer noopener">Built by <strong>JPStudio</strong></a>', 'lf-lab' ),
		array( 'class' => 'lf-fb' )
	);
	$footer = jsp_group( jsp_group( $cols, array( 'class' => 'lf-ft' ) ) . $bottom, array( 'class' => 'lf-footer' ) );
	$mcta   = jsp_group(
		jsp_group( jsp_p( 'Coaching from', 'lf-lab' ) . jsp_p( '£49 / month', 'lf-mcta-price' ) )
		. jsp_buttons( array( array( 'text' => 'Apply now', 'url' => jsp_home( '#apply' ) ) ) ),
		array( 'class' => 'lf-mcta' )
	);
	return $footer . $mcta;
}

/** The whole home page, in order. */
function jsp_home_content(): string {
	return jsp_section_hero() . jsp_section_lift() . jsp_section_mission() . jsp_section_packages() . jsp_section_benefits()
		. jsp_section_method() . jsp_section_process() . jsp_section_results() . jsp_section_about() . jsp_section_apply() . jsp_section_final();
}
