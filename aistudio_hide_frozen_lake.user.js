// ==UserScript==
// @name         Google AI Studio - Hide frozen lake
// @namespace    local.aistudio
// @match        https://aistudio.google.com/*
// @run-at       document-start
// @grant        GM_addStyle
// @version      1.0.1
// @updateURL    https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/aistudio_hide_frozen_lake.user.js
// @downloadURL  https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/aistudio_hide_frozen_lake.user.js
// ==/UserScript==

GM_addStyle(`
    ms-prompt-box ms-frozen-lake-overlay {
        display: none !important;
    }
`);
