// ==UserScript==
// @name         Bilibili header: only 课堂
// @namespace    https://www.bilibili.com/
// @description  Header tweaks: left nav keeps the logo + 首页 and adds a single "课堂" link (https://www.bilibili.com/cheese) with no hover jump; right side hides 大会员, 消息 and 创作中心, and makes 投稿 invisible while keeping its space.
// @match        *://*.bilibili.com/*
// @run-at       document-start
// @grant        none
// @version      1.4.1
// @updateURL    https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/bilibili_banner.user.js
// @downloadURL  https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/bilibili_banner.user.js
// ==/UserScript==

(function () {
  'use strict';

  const MARK = 'tm-cheese-entry';
  const KEEP = 'tm-keep-entry';
  const HIDE = 'tm-hide-entry';
  const SPACER = 'tm-spacer-entry';
  const TEXT = '课堂';
  const URL = 'https://www.bilibili.com/cheese';

  // Keep the logo + 首页 entry, hide every other default entry.
  // CSS (not removal) so Bilibili's Vue code keeps working.
  const css = `
    .left-entry-main > *:not(.${MARK}):not(.${KEEP}) { display: none !important; }
    .left-entry-main > .${MARK} { display: flex !important; }

    /* Right side of the header: hide 大会员, 消息, 创作中心 and 投稿. */
    .right-entry__main > .vip-entry,
    .right-entry__main > .message-entry,
    .right-entry__main > .right-entry__item:has(> a[href*="member.bilibili.com/platform/home"]),
    .right-entry__main > .${HIDE} {
      display: none !important;
    }
    /* 投稿: invisible and unclickable, but keeps its space so the header spacing stays the same. */
    .right-entry__main > .upload-entry,
    .right-entry__main > .right-upload-entry,
    .right-entry__main > .${SPACER} {
      visibility: hidden !important;
      pointer-events: none !important;
    }
    .right-entry__main > .upload-entry *,
    .right-entry__main > .right-upload-entry *,
    .right-entry__main > .${SPACER} * {
      visibility: hidden !important;
    }

    /* No "jump" animation on hover for the header links (logo/首页 and 课堂). */
    .left-entry-main .left-entry__item-trigger,
    .left-entry-main .left-entry__item-trigger *,
    .left-entry-main .left-entry__item-trigger:hover,
    .left-entry-main .left-entry__item-trigger:hover * {
      animation: none !important;
    }
    .left-entry-main .left-entry__item-trigger,
    .left-entry-main .left-entry__item-trigger:hover {
      transform: none !important;
    }
  `;
  function addStyle() {
    if (document.getElementById(MARK + '-style')) return;
    const style = document.createElement('style');
    style.id = MARK + '-style';
    style.textContent = css;
    (document.head || document.documentElement).appendChild(style);
  }

  // The first entry is the bilibili logo + 首页.
  function findHome(container) {
    return container.querySelector(':scope > .left-entry__item');
  }

  // Pick a plain text entry (e.g. 直播) to clone, so we keep the same classes
  // and Vue scoped-style attributes (data-v-xxxx) and therefore the same look.
  function findTemplate(container, home) {
    const items = container.querySelectorAll(':scope > .left-entry__item');
    for (const item of items) {
      if (item === home || item.classList.contains(MARK)) continue;
      const a = item.querySelector('a.left-entry__item-trigger');
      if (a && a.querySelector('.trigger-text') && !a.querySelector('.big-logo')) {
        return item;
      }
    }
    return home; // fallback: clone the home entry (its logo is stripped below)
  }

  function buildEntry(template) {
    const entry = template.cloneNode(true);
    entry.classList.add(MARK);
    entry.classList.remove(KEEP, 'home-page-entry', 'home-page-panel-entry', 'game-download-notify-entry-wrap');
    // Drop popovers / extra children: keep only the link.
    entry.querySelectorAll('.v-popover').forEach((n) => n.remove());

    let a = entry.querySelector('a.left-entry__item-trigger');
    // The link might be wrapped (e.g. game entry); move it to the top level.
    if (a.parentElement !== entry) {
      entry.replaceChildren(a);
    }
    a.href = URL;
    a.target = '_blank';
    a.removeAttribute('title');
    // Keep only the text label inside the link.
    const span = a.querySelector('.trigger-text');
    span.textContent = TEXT;
    a.replaceChildren(span);
    return entry;
  }

  function apply() {
    addStyle();
    document.querySelectorAll('.left-entry-main').forEach((container) => {
      const home = findHome(container);
      if (!home) return; // header not rendered yet; observer will retry
      if (!home.classList.contains(KEEP)) home.classList.add(KEEP);
      const existing = container.querySelector(':scope > .' + MARK);
      if (existing) {
        // Make sure 课堂 stays right after 首页 if the header re-renders.
        if (home.nextElementSibling !== existing) home.after(existing);
        return;
      }
      const template = findTemplate(container, home);
      home.after(buildEntry(template));
    });
    hideRightEntries();
  }

  // Fallback for the right side: hide items by their label, in case the
  // class names / links differ (e.g. logged-out or English header).
  const HIDE_LABELS = ['大会员', '消息', '创作中心', 'Messages', 'Creator Hub'];
  const SPACER_LABELS = ['投稿', 'Upload'];
  function hideRightEntries() {
    document.querySelectorAll('.right-entry__main > .right-entry__item:not(.' + HIDE + '):not(.' + SPACER + ')').forEach((item) => {
      const label = item.querySelector('.trigger-text, .upload-entry__trigger, .right-entry__item-trigger');
      const text = label ? label.textContent.trim() : '';
      if (HIDE_LABELS.includes(text)) item.classList.add(HIDE);
      else if (SPACER_LABELS.includes(text)) item.classList.add(SPACER);
    });
  }

  addStyle();
  // Bilibili renders the header client-side and may re-render it, so keep watching.
  const observer = new MutationObserver(apply);
  const start = () => {
    apply();
    observer.observe(document.documentElement, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
