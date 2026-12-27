# Userscripts

Open an install link with Tampermonkey enabled in Brave or Safari. Review the
script and confirm installation. To install manually, paste the link into
**Dashboard → Utilities → Install from URL**.

| Install | What it does |
| --- | --- |
| [Google AI Studio - Hide frozen lake](https://raw.githubusercontent.com/ZhenyuC-Dev/userscripts/main/aistudio_hide_frozen_lake.user.js) | Hide the prompt overlay in Google AI Studio. |
| [Google AI Studio - Select Chinese instructions](https://raw.githubusercontent.com/ZhenyuC-Dev/userscripts/main/aistudio_select_chinese_instructions.user.js) | Select the Chinese system instruction when an AI Studio prompt opens. |
| [B站首页跳转动态](https://raw.githubusercontent.com/ZhenyuC-Dev/userscripts/main/bilibili.user.js) | Redirect the Bilibili homepage to the video feed. |
| [Bilibili header: only 课堂](https://raw.githubusercontent.com/ZhenyuC-Dev/userscripts/main/bilibili_banner.user.js) | Simplify the Bilibili header and add a direct 课堂 link. |
| [Gemini Banner Remover](https://raw.githubusercontent.com/ZhenyuC-Dev/userscripts/main/gemini_banner_remover.user.js) | Remove the banner from the latest Gemini response. |
| [Gemini 自动确认新对话](https://raw.githubusercontent.com/ZhenyuC-Dev/userscripts/main/gemini_confirm_new_chat.user.js) | Confirm Gemini’s new chat dialog automatically. |

## Updates

Each script checks its own raw file on `main`. Enable update checks in
Tampermonkey and use **Check for userscript updates** to check immediately.
The browser pulls new versions. It does not upload local edits or sync
settings, storage, or which scripts are installed.

To release a change, preserve the script name and namespace, increase
`@version`, run `node --check` on the changed file and push to `main`.
Keep the filename and both update URLs in sync.
