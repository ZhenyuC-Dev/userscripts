// ==UserScript==
// @name         Gemini Banner Remover
// @match        https://gemini.google.com/*
// @grant        none
// @run-at       document-idle
// @version      1.0.0
// @updateURL    https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/gemini_banner_remover.user.js
// @downloadURL  https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/gemini_banner_remover.user.js
// ==/UserScript==

(function() {
    const removeBanner = () => {
        // 1. 仅定位最新的 model-response 容器
        const responses = document.querySelectorAll('model-response');
        if (responses.length === 0) return;

        const latestResponse = responses[responses.length - 1];

        // 2. 在最新回复中精准查找包含特定文本的 p 标签
        // 使用 CSS 选择器缩小初筛范围，再进行文本校验
        const targets = latestResponse.querySelectorAll('p[data-path-to-node]');
        targets.forEach(p => {
            if (p.textContent.includes('温馨提示：如要解锁')) {
                // 检查父级是否有特定类，防止误删用户输入内容
                const contentContainer = p.closest('.markdown-main-panel');
                if (contentContainer) {
                    p.remove();
                }
            }
        });
    };

    const observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
            // 仅当有新节点加入，且该节点涉及 model-response 或其子结构时触发
            if (mutation.addedNodes.length > 0) {
                removeBanner();
                break;
            }
        }
    });

    // 监听回复区域的父容器（通常是包含所有对话的 scroll-container）
    const mainArea = document.querySelector('main') || document.body;

    observer.observe(mainArea, {
        childList: true,
        subtree: true
    });

    removeBanner();
})();
