// ==UserScript==
// @name         Gemini 自动确认新对话
// @namespace    http://tampermonkey.net/
// @description  自动点击 Gemini 的 "New chat" 确认弹窗 (基于 data-test-id 优化)
// @author       Gemini User
// @match        https://gemini.google.com/*
// @grant        none
// @version      1.1.1
// @updateURL    https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/gemini_confirm_new_chat.user.js
// @downloadURL  https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/gemini_confirm_new_chat.user.js
// ==/UserScript==

(function() {
    'use strict';

    const observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
            // 仅处理新增节点，减少遍历
            for (const node of mutation.addedNodes) {
                if (node.nodeType !== 1) continue;

                // 1. 状态检查：优先匹配按钮本身的 data-test-id
                const confirmBtn = node.querySelector?.('button[data-test-id="confirm-button"]')
                                || (node.getAttribute?.('data-test-id') === 'confirm-button' ? node : null);

                if (confirmBtn) {
                    // 2. 范围确认：检查父级容器或文本特征
                    const dialog = confirmBtn.closest('mat-dialog-container, message-dialog');
                    if (dialog && dialog.textContent.includes('New chat')) {
                        confirmBtn.click();
                        return; // 命中后立即退出本次循环
                    }
                }
            }
        }
    });

    // 状态检查节点
    if (document.body) {
        observer.observe(document.body, { childList: true, subtree: true });
    } else {
        console.error('Document body not found');
    }
})();
