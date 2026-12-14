// ==UserScript==
// @name         Google Calendar Colour Blocks
// @namespace    https://github.com/robinlysne13/gcal-colour-blocks
// @version      1.1.0
// @description  In Month view, shows events with a start time as solid colour blocks, like all-day events.
// @match        https://calendar.google.com/*
// @run-at       document-idle
// @grant        none
// @license      MIT
// @homepageURL  https://github.com/robinlysne13/gcal-colour-blocks
// @downloadURL  https://raw.githubusercontent.com/robinlysne13/gcal-colour-blocks/main/colour-blocks.user.js
// @updateURL    https://raw.githubusercontent.com/robinlysne13/gcal-colour-blocks/main/colour-blocks.user.js
// ==/UserScript==

// This one file is both the Chrome extension's script and the userscript.
// It only changes how the page looks: it reads each event's colour from the
// page and paints the event with it. No network requests, no data stored.

(() => {
  'use strict';

  // Don't run twice if both the extension and the userscript are installed.
  const root = document.documentElement;
  if (root.hasAttribute('data-gcb-running')) return;
  root.setAttribute('data-gcb-running', '');

  const BLOCK = 'data-gcb';         // on an event we turned into a block
  const DOT = 'data-gcb-dot';       // on the coloured dot we hide
  const LIGHT_TEXT = '#ffffff';
  const DARK_TEXT = '#1f1f1f';
  const BRIGHTNESS_CUTOFF = 128;    // above this, a colour counts as light

  // Events on these calendars always get white text, whatever their colour.
  // Use each calendar's name as it shows in Google Calendar's sidebar.
  const WHITE_TEXT_CALENDARS = ['Mosa Studio'];

  const STYLE = `
    [${BLOCK}] [role="button"] {
      background-color: var(--gcb-bg) !important;
      padding-right: 8px !important;
    }
    [${BLOCK}] [role="button"],
    [${BLOCK}] [role="button"] * {
      color: var(--gcb-text) !important;
    }
    [${BLOCK}] [role="button"]:hover {
      filter: brightness(0.92);
    }
    [${DOT}] {
      display: none !important;
    }
  `;

  function addStyle() {
    if (document.getElementById('gcal-colour-blocks')) return;
    const style = document.createElement('style');
    style.id = 'gcal-colour-blocks';
    style.textContent = STYLE;
    (document.head || root).appendChild(style);
  }

  // Month view is the only view where timed events are dots.
  // Events in a "+ more" pop-up have no view around them: go by the main view.
  function inMonthView(chip) {
    const view = chip.closest('[data-period-type]');
    if (view) return view.getAttribute('data-period-type') === 'month';
    return !!document.querySelector('[role="main"][data-period-type="month"]');
  }

  // The dot is the empty element that carries the event colour as its border.
  function findDot(button) {
    for (const el of button.querySelectorAll('[style*="border-color"]')) {
      if (!el.textContent.trim()) return el;
    }
    return null;
  }

  // The dot sits in a small wrapper (with spacing): hide the whole wrapper.
  function dotWrapper(button, dot) {
    let el = dot;
    while (el.parentElement && el.parentElement !== button) el = el.parentElement;
    return el;
  }

  function textColourFor(colour) {
    const parts = colour.match(/[\d.]+/g);
    if (!parts || parts.length < 3) return LIGHT_TEXT;
    const [r, g, b] = parts.map(Number);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > BRIGHTNESS_CUTOFF ? DARK_TEXT : LIGHT_TEXT;
  }

  // Each event carries hidden text for screen readers, such as
  // "12:30pm to 3pm, Title, Calendar: Mosa Studio, No location, ...".
  function alwaysWhite(chip) {
    const text = chip.textContent;
    return WHITE_TEXT_CALENDARS.some((name) => text.includes(`Calendar: ${name},`));
  }

  function setIfChanged(chip, name, value) {
    if (chip.style.getPropertyValue(name) !== value) chip.style.setProperty(name, value);
  }

  function undo(chip) {
    if (!chip.hasAttribute(BLOCK)) return;
    chip.removeAttribute(BLOCK);
    chip.style.removeProperty('--gcb-bg');
    chip.style.removeProperty('--gcb-text');
    for (const el of chip.querySelectorAll(`[${DOT}]`)) el.removeAttribute(DOT);
  }

  function paint(chip) {
    const button = chip.querySelector('[role="button"]');
    // All-day events already have a background colour: leave them alone.
    if (!button || button.style.backgroundColor || !inMonthView(chip)) return undo(chip);
    const dot = findDot(button);
    if (!dot) return undo(chip);

    const colour = chip.style.borderColor || dot.style.borderColor;
    if (!colour) return undo(chip);

    setIfChanged(chip, '--gcb-bg', colour);
    setIfChanged(chip, '--gcb-text', alwaysWhite(chip) ? LIGHT_TEXT : textColourFor(colour));
    if (!chip.hasAttribute(BLOCK)) chip.setAttribute(BLOCK, '');
    const wrapper = dotWrapper(button, dot);
    if (!wrapper.hasAttribute(DOT)) wrapper.setAttribute(DOT, '');
  }

  function paintAll() {
    addStyle();
    for (const chip of document.querySelectorAll('[data-eventchip]')) paint(chip);
  }

  // Google redraws events when you change month, add or edit an event, or
  // switch view: repaint after each change, at most once per frame.
  let queued = false;
  function queuePaint() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      paintAll();
    });
  }

  new MutationObserver(queuePaint).observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['style', 'data-period-type'],
  });
  paintAll();
})();
