// ==UserScript==
// @name         B站首页跳转动态
// @namespace    https://greasyfork.org/zh-CN/users/810690-twinsdestiny
// @description  访问B站首页时自动跳转到动态视频页
// @author       TwinsDestiny
// @match        *://*.bilibili.com/*
// @require      https://cdn.jsdelivr.net/npm/arrive@2.4.1/minified/arrive.min.js
// @icon         data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==
// @grant        none
// @run-at       document-start
// @version      1.1.1
// @updateURL    https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/bilibili.user.js
// @downloadURL  https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/bilibili.user.js
// ==/UserScript==

(function () {
    'use strict';

    const targetUrl = 'https://t.bilibili.com/?tab=video';

    // 仅在主页 (bilibili.com/ 或 www.bilibili.com/) 时触发，避免死循环
    const isHomePage = /^(www\.)?bilibili\.com$/.test(location.hostname) && (location.pathname === '/' || location.pathname === '');

    if (isHomePage) {
        document.arrive('body', { onceOnly: true, existing: true }, function () {
            // 使用 replace 进行跳转，避免浏览器后退键卡死
            window.location.replace(targetUrl);
        });
    }
})();
