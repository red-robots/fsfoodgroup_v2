/**
 * Accessibility behaviour for the header and links.
 *
 * Loaded after custom.js (see inc/scripts.php). Plain ES5 + jQuery, no build step.
 *
 * 1. Desktop sub-menus use the disclosure pattern: a toggle button with
 *    aria-expanded next to each parent link. Closed sub-menus are hidden from
 *    screen readers and the tab order by CSS (assets/css/a11y.css).
 *    The mobile MENU buttons keep aria-expanded in sync; focus moves into the
 *    open menu, Tab stays inside it and Esc closes it.
 * 2. Links that open a new tab get "(opens in a new tab)" for screen readers
 *    (templates add it server-side where they can; this covers page templates,
 *    editor content and anything added by plugins) and rel="noopener".
 * 3. Links inside FlexSlider's aria-hidden clone slides are removed from
 *    the tab order.
 */
(function ($) {
	'use strict';

	var NEW_TAB_TEXT = ' (opens in a new tab)';
	var DESKTOP_MQ = '(min-width: 820px)'; // $tabwidth in _variables.scss

	function isEsc(e) { return e.key === 'Escape' || e.key === 'Esc' || e.which === 27; }
	function isTab(e) { return e.key === 'Tab' || e.which === 9; }
	function isSpace(e) { return e.key === ' ' || e.key === 'Spacebar' || e.which === 32; }

	// Visible link text without any screen-reader-only notes we added.
	function linkLabel($a) {
		var $clone = $a.clone();
		$clone.find('.new-tab-note, .sr').remove();
		return $.trim($clone.text()) || $.trim($a.attr('aria-label') || '');
	}

	/* ------------------------------------------------------------------
	 * 2. New-tab notice
	 * ------------------------------------------------------------------ */
	function markNewTabLinks(root) {
		$(root || document).find('a[target="_blank"]').each(function () {
			var $a = $(this);
			var aria = $a.attr('aria-label');
			if (!$a.find('.new-tab-note').length && !/new (tab|window)/i.test(aria || '')) {
				if (aria) {
					// aria-label overrides content, so the note has to go in the label.
					$a.attr('aria-label', aria + NEW_TAB_TEXT);
				} else {
					$a.append('<span class="sr new-tab-note">' + NEW_TAB_TEXT + '</span>');
				}
			}
			var rel = $a.attr('rel') || '';
			if (!/\bnoopener\b/.test(rel)) { $a.attr('rel', $.trim(rel + ' noopener')); }
		});
	}

	/* ------------------------------------------------------------------
	 * 1a. Desktop sub-menus (disclosure buttons)
	 * ------------------------------------------------------------------ */
	function initSubmenus() {
		var $items = $('#primary-menu > li.menu-item-has-children');

		function close($li, returnFocus) {
			$li.removeClass('submenu-open');
			var $btn = $li.children('.submenu-toggle').attr('aria-expanded', 'false');
			if (returnFocus) { $btn.trigger('focus'); }
		}

		$items.each(function (i) {
			var $li = $(this);
			var $link = $li.children('a').first();
			var $sub = $li.children('ul.sub-menu').first();
			if (!$sub.length || $li.children('.submenu-toggle').length) { return; }

			var id = $sub.attr('id') || ('primary-submenu-' + (i + 1));
			$sub.attr('id', id);

			var $btn = $('<button type="button" class="submenu-toggle" aria-expanded="false"></button>')
				.attr('aria-controls', id)
				.append($('<span class="sr"></span>').text(linkLabel($link) + ' submenu'));
			$link.after($btn);

			$btn.on('click', function () {
				var open = !$li.hasClass('submenu-open');
				$items.not($li).each(function () { close($(this), false); });
				$li.toggleClass('submenu-open', open);
				$btn.attr('aria-expanded', open ? 'true' : 'false');
			});

			// Mouse hover also shows the sub-menu (CSS :hover), so the toggle has
			// to say it is expanded whenever the sub-menu is actually showing.
			var syncHover = function () {
				var sub = $li.children('ul')[0];
				var cs = sub && window.getComputedStyle(sub);
				var shown = !!cs && $li.is(':hover') && cs.display !== 'none' && cs.visibility !== 'hidden';
				$btn.attr('aria-expanded', (shown || $li.hasClass('submenu-open')) ? 'true' : 'false');
			};
			$li.on('mouseenter', function () { setTimeout(syncHover, 50); setTimeout(syncHover, 400); });
			$li.on('mouseleave', function () { setTimeout(syncHover, 0); });

			// Esc closes and returns focus to the toggle.
			$li.on('keydown', function (e) {
				if (isEsc(e) && $li.hasClass('submenu-open')) {
					e.preventDefault();
					e.stopPropagation();
					close($li, true);
				}
			});

			// Close when focus leaves the menu item.
			$li.on('focusout', function (e) {
				var next = e.relatedTarget;
				if (next && !$.contains(this, next)) { close($li, false); }
			});
		});

		// Click outside closes any open sub-menu.
		$(document).on('click', function (e) {
			$items.filter('.submenu-open').each(function () {
				if (!$.contains(this, e.target)) { close($(this), false); }
			});
		});
	}

	/* ------------------------------------------------------------------
	 * 1b. Mobile menu (below 820px)
	 * custom.js toggles body.open-mobile-menu and .main-navigation.open when a
	 * .menu-mobile control is clicked; this keeps aria-expanded in sync, moves
	 * focus into the menu, keeps Tab inside it and closes it on Esc.
	 * The closed menu is display:none (style.css), so it is already out of the
	 * tab order and hidden from screen readers.
	 * ------------------------------------------------------------------ */
	function initMobileMenu() {
		var $nav = $('#site-navigation');
		var $toggles = $('.menu-toggle');
		var $close = $nav.find('.closemenubtn');
		var $opener = $();
		if (!$nav.length || !$toggles.length) { return; }

		function isOpen() { return $('body').hasClass('open-mobile-menu'); }
		function sync() { $toggles.attr('aria-expanded', isOpen() ? 'true' : 'false'); }
		function focusables() { return $nav.find('a, button').filter(':visible'); }

		// Runs after custom.js's handler (bound earlier on document).
		$(document).on('click', '.menu-mobile', function () {
			var $clicked = $(this);
			setTimeout(function () {
				sync();
				if (isOpen()) {
					$opener = $clicked;
					var first = $nav.find('#primary-menu a').filter(':visible')[0] || $close[0];
					if (first) { first.focus(); }
				} else if ($opener.length) {
					var $back = $opener.filter(':visible').length ? $opener : $toggles.filter(':visible').first();
					$back.trigger('focus');
					$opener = $();
				}
			}, 0);
		});

		// The close control is an <a role="button">: Space should activate it too.
		$close.on('keydown', function (e) {
			if (isSpace(e)) { e.preventDefault(); $close.trigger('click'); }
		});

		$(document).on('keydown', function (e) {
			if (!isOpen() || !$nav.is(':visible')) { return; }
			if (isEsc(e)) {
				e.preventDefault();
				$close.trigger('click');
				return;
			}
			if (isTab(e)) {
				var $f = focusables();
				var first = $f.first()[0], last = $f.last()[0];
				var active = document.activeElement;
				if (!$.contains($nav[0], active)) {
					e.preventDefault(); if (first) { first.focus(); }
				} else if (e.shiftKey && active === first) {
					e.preventDefault(); last.focus();
				} else if (!e.shiftKey && active === last) {
					e.preventDefault(); first.focus();
				}
			}
		});

		// If the window is widened past the mobile breakpoint while open,
		// leave aria-expanded accurate.
		if (window.matchMedia) {
			var mq = window.matchMedia(DESKTOP_MQ);
			var onChange = function () { sync(); };
			if (mq.addEventListener) { mq.addEventListener('change', onChange); } else if (mq.addListener) { mq.addListener(onChange); }
		}
		sync();
	}

	/* ------------------------------------------------------------------
	 * Name icon-only links that have no text (e.g. the "scroll down" arrows
	 * on the concepts / private dining templates).
	 * ------------------------------------------------------------------ */
	function nameIconLinks() {
		$('a.arrowdown').each(function () {
			var $a = $(this);
			if (!$.trim($a.text()) && !$a.attr('aria-label') && !$a.find('img[alt]').length) {
				$a.attr('aria-label', 'Scroll down');
			}
		});
	}

	/* ------------------------------------------------------------------
	 * FlexSlider (private dining) copies the first and last slides as
	 * li.clone[aria-hidden="true"] for its infinite loop. Their links are
	 * still in the tab order, so keyboard users land on hidden copies.
	 * Take everything focusable inside the clones out of the tab order.
	 * The slider is set up in custom.js (which runs first); it can rebuild
	 * clones, so watch the slide lists too.
	 * ------------------------------------------------------------------ */
	var FOCUSABLE = 'a[href], area[href], button, input, select, textarea, iframe, [tabindex]';

	function unfocusSliderClones() {
		$('.flexslider .slides > li.clone').find(FOCUSABLE).filter(function () {
			return this.getAttribute('tabindex') !== '-1';
		}).attr('tabindex', '-1');
	}

	function watchSliderClones() {
		unfocusSliderClones();
		if (!window.MutationObserver) { return; }
		var pending = false;
		var obs = new MutationObserver(function () {
			if (pending) { return; }
			pending = true;
			setTimeout(function () { pending = false; unfocusSliderClones(); }, 50);
		});
		$('.flexslider .slides').each(function () {
			obs.observe(this, { childList: true });
		});
	}

	$(function () {
		nameIconLinks();
		watchSliderClones();
		markNewTabLinks(document);
		initSubmenus();
		initMobileMenu();
	});

	// Expose for content injected later (e.g. press pagination, embeds).
	window.fsfgMarkNewTabLinks = markNewTabLinks;

	// Press pagination swaps in new articles with .load(); mark those too.
	$(document).ajaxComplete(function () { markNewTabLinks(document); });
})(jQuery);
