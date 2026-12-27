// ==UserScript==
// @name         Google AI Studio - Select Chinese instructions
// @namespace    local.aistudio
// @description  Select Chinese once on Playground page load. Create it only if missing.
// @match        https://aistudio.google.com/prompts/*
// @match        https://aistudio.google.com/u/*/prompts/*
// @run-at       document-start
// @sandbox      raw
// @noframes
// @grant        none
// @version      1.3.4
// @updateURL    https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/aistudio_select_chinese_instructions.user.js
// @downloadURL  https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/aistudio_select_chinese_instructions.user.js
// ==/UserScript==

(async () => {
  'use strict';
  const name = 'Chinese';
  const body = 'answer in Chinese in this session. Use English only when necessary, or instructed explicitly';
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const path = location.pathname;
  const saved = /\/prompts\/(?!new_chat(?:\/|$))[^/]+/.test(path);
  const firstTag = tag => document.getElementsByTagName(tag)[0];
  const samePage = () => {
    if (location.pathname !== path) throw new Error('Conversation changed during startup');
  };
  const testing = new URLSearchParams(location.search).get('tmChineseCheck') === '1';
  function report(message) {
    if (!testing) return;
    const out = document.createElement('output');
    out.textContent = 'Preset check ' + innerWidth + 'x' + innerHeight + ' ' + message;
    out.style.cssText = 'position:fixed;left:6px;bottom:5px;background:#132232;color:white;padding:5px;z-index:2147483647;font:12px sans-serif;pointer-events:none';
    document.body.append(out);
    setTimeout(() => out.remove(), 60000);
  }
  const key = 'aistudio_all_system_instructions';

  // In the inspected Playground build, Fi is Angular ApplicationRef.
  // Borrow its injector at the next change detection pass, then restore immediately.
  // Never invoke the render pass ourselves or alter its return value.
  let injector;
  let undo;
  function capture() {
    if (injector || undo) return;
    const proto = window.default_MakerSuite?.Fi?.prototype;
    if (!proto?.whenStable || !proto.bootstrap || !proto.tick ||
        typeof proto.ma !== 'function' || !/this\.ma\(\)/.test(String(proto.tick)) ||
        !Object.getOwnPropertyDescriptor(proto, 'ma')?.writable) return;
    const original = proto.ma;
    function once(...args) {
      undo();
      injector = this.ge;
      return Reflect.apply(original, this, args);
    }
    undo = () => { if (proto.ma === once) proto.ma = original; };
    proto.ma = once;
    window.removeEventListener('load', capture, true);
  }
  function release() {
    window.removeEventListener('load', capture, true);
    undo?.();
    clearTimeout(deadline);
  }
  const deadline = setTimeout(release, 30000);
  window.addEventListener('load', capture, true);
  capture();

  function preset() {
    const raw = localStorage.getItem(key);
    const items = raw === null ? [] : JSON.parse(raw);
    if (!Array.isArray(items) || items.some(v => typeof v?.text !== 'string' ||
        typeof v.title !== 'string')) throw new Error('Unknown preset format, storage left unchanged');
    const existing = items.find(v => v.title === name);
    if (existing) return existing;
    if (items.some(v => v.text === body)) throw new Error('Another preset already uses the same text');
    const entry = {title: name, text: body};
    if (localStorage.getItem(key) !== raw) throw new Error('Preset list changed during startup');
    localStorage.setItem(key, JSON.stringify([...items, entry]));
    return entry;
  }

  function chatState() {
    const api = window.default_MakerSuite;
    if (!injector || injector.destroyed || !api) return;
    // Localized builds can use different Closure export names. Only accept
    // the exact shape of the chat dispatcher's signal write and debounce.
    const match = fn => {
      if (typeof fn !== 'function' || fn.length !== 2) return;
      const src = Function.prototype.toString.call(fn);
      if (src.length > 550 || !src.includes('.systemInstructions.set(b.systemInstructions)')) return;
      return src.match(/var c=a\.([\w$]+)\.([\w$]+)\(\),d=a\.\1\.([\w$]+)\(\);for\(let e=0;e<d\.length;e\+\+\)\{let f=d\[e\];\(c\|\|e===b\.index\)&&f\.systemInstructions\.set\(b\.systemInstructions\)\}yield a\.([\w$]+)\(/);
    };
    let apply = api.mL;
    let parts = match(apply);
    if (!parts) {
      for (const key of Object.keys(api)) {
        const fn = Object.getOwnPropertyDescriptor(api, key)?.value;
        parts = match(fn);
        if (parts) { apply = fn; break; }
      }
    }
    if (!parts) return;
    const maps = Object.values(injector).filter(value => value instanceof Map);
    const [,store,sync,models,recount] = parts;
    const candidates = [];
    for (const records of maps) for (const record of records.values()) {
      const service = record?.value;
      if (!service || !Object.hasOwn(service, recount) || !Object.hasOwn(service, store)) continue;
      const model = service[store];
      if (typeof service[recount] === 'function' && typeof model?.[sync] === 'function' &&
          typeof model[models] === 'function' && !candidates.includes(service)) candidates.push(service);
    }
    if (candidates.length !== 1) {
      report('services ' + candidates.length + ' records ' + maps.map(m => m.size).join(',') + ' ' + parts.slice(1).join('/'));
      return;
    }
    const service = candidates[0];
    report('matched ' + parts.slice(1).join('/') + ' export ' + (apply === api.mL));
    const chats = service[store][models]();
    if (!Array.isArray(chats) || chats.length !== 1) return;
    const signal = chats[0]?.systemInstructions;
    if (typeof signal !== 'function' || typeof signal.set !== 'function' ||
        typeof signal() !== 'string') return;
    return {service, signal, apply};
  }

  const visible = el => el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
  const find = (selector, root = document) => {
    const first = root.querySelector(selector);
    if (!first || visible(first)) return first;
    return [...root.querySelectorAll(selector)].find(visible);
  };
  const button = label => find('button[aria-label="' + label + '"]');
  const card = () => find('button[data-test-system-instructions-card], button.system-instructions-card, button[aria-label="System instructions"]', firstTag('ms-system-instructions-panel') || document);
  const editor = () => firstTag('ms-system-instructions') && find('ms-system-instructions textarea[aria-label="System instructions"]')?.closest('ms-system-instructions');
  const clean = el => el?.textContent.replace(/\s+/g, ' ').trim() || '';
  async function wait(get, what, limit = 8000) {
    const end = Date.now() + limit;
    do {
      samePage();
      const result = get();
      if (result) return result;
      await sleep(limit > 10000 ? 200 : 80);
    } while (Date.now() < end);
    throw new Error('Timed out waiting for ' + what);
  }
  function fill(el, value) {
    if (el.disabled || el.readOnly || el.value || !el.isConnected) throw new Error('Expected an empty editable field');
    el.focus();
    el.value = value;
    el.dispatchEvent(new Event('input', {bubbles: true}));
    el.dispatchEvent(new Event('change', {bubbles: true}));
    el.blur();
  }

  const toggle = () => button('Toggle run settings panel');
  // On reload the settings shell can render before the saved conversation.
  // Check only indexed tag names while the conversation is loading.
  try {
    if (saved) {
      await wait(() => firstTag('ms-chat-turn') && firstTag('ms-prompt-box'),
        'saved conversation', 60000);
    }
    await wait(() => firstTag('ms-prompt-box') || editor() || card() || toggle(), 'Playground', 30000);
    if (!editor()) await sleep(180);
    samePage();
  } finally {
    release();
  }
  if (firstTag('ms-chunk-editor') && !editor()) {
    const state = chatState();
    if (state) {
      const entry = preset();
      if (state.signal() === entry.text) return report('direct already selected');
      // The same dispatcher used by the CHAT preset picker updates the signal
      // and schedules AI Studio's own debounced instruction token recount.
      state.apply(state.service, {index: 0, systemInstructions: entry.text});
      if (state.signal() === entry.text) return report('direct updated');
      throw new Error('Chat did not accept the instruction update');
    }
  }
  report('fallback ' + [!!window.default_MakerSuite, !!injector, !!window.default_MakerSuite?.oL, !!injector?.r8?.get(window.default_MakerSuite?.oL), !!firstTag('ms-chunk-editor')].join('/'));
  // Compatibility path for other builds or an editor already open at startup.
  await wait(() => editor() || card() || toggle(), 'settings');
  const readyCard = card();
  if (!editor() && clean(readyCard?.querySelector('.title')) === name) return;
  let openedSettings = false;
  const openedEditor = !editor();
  let root;
  try {
    if (openedEditor) {
      const target = await wait(() => {
        if (editor()) return editor();
        const current = card();
        if (current && !current.disabled) return current;
        if (!openedSettings && toggle() && !button('Close run settings panel')) {
          openedSettings = true;
          toggle().click();
        }
      }, 'System instructions card');
      if (!editor()) target.click();
    }
    root = await wait(editor, 'instructions editor');
    const picker = await wait(() => find('mat-select[role="combobox"]', root), 'preset picker');
    const title = () => find('input[placeholder="Title"], input[placeholder="标题"], .title-tooltip-wrapper input', root);
    const text = () => find('textarea[aria-label="System instructions"]', root);
    const selected = () => clean(picker.querySelector('.mat-mdc-select-value') || picker);
    const isChinese = () => selected() === name;
    if (!isChinese()) {
      if (picker.getAttribute('aria-expanded') !== 'true') picker.click();
      const list = await wait(() => document.getElementById(picker.getAttribute('aria-controls')), 'preset list');
      const options = () => [...list.querySelectorAll('[role="option"]')];
      await wait(() => options().length, 'preset options');
      // Allow late options to appear before deciding to create anything.
      if (!options().some(o => clean(o) === name)) await sleep(350);
      samePage();
      const existing = options().find(o => clean(o) === name);
      const create = options().find(o => /^\+?\s*Create new instruction$/i.test(clean(o)));
      if (existing?.getAttribute('aria-selected') === 'true') {
        picker.click();
        return;
      }
      if (!existing && !create) throw new Error('Unrecognized preset menu');
      (existing || create).click();
      await wait(() => picker.getAttribute('aria-expanded') === 'false', 'menu to close');
      if (!existing) {
        await wait(() => title() && text() && !title().value && !text().value, 'blank instruction');
        fill(title(), name);
        fill(text(), body);
        await wait(() => isChinese() && text()?.value === body, 'new Chinese preset');
        await sleep(1050); // AI Studio auto-saves locally.
      }
      await wait(isChinese, 'Chinese selection');
    }
  } finally {
    const dialog = root?.closest('mat-dialog-container');
    if (openedEditor && dialog) {
      find('button[data-test-close-button], button[aria-label="Close panel"], button[aria-label="关闭面板"]', dialog)?.click();
      await wait(() => !visible(dialog), 'editor to close');
    }
    if (openedSettings && location.pathname === path) {
      await sleep(240);
      if (location.pathname === path) button('Close run settings panel')?.click();
    }
  }
})().catch(error => console.warn('[AI Studio Chinese]', error.message));
