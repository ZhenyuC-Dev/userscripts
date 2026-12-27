# Userscripts

[Download all standalone scripts](https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/userscripts.zip)

In Tampermonkey, open **Dashboard → Utilities → Import from file**, choose
`userscripts.zip`, review the list and import. Keep the ZIP compressed.
Each script has its own switch, permissions, site matches and update URL.
The archive contains no browser settings or script storage.

## Individual downloads

| Install | What it does |
| --- | --- |
| [Google AI Studio - Hide frozen lake](https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/aistudio_hide_frozen_lake.user.js) | Hide the prompt overlay in Google AI Studio. |
| [Google AI Studio - Select Chinese instructions](https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/aistudio_select_chinese_instructions.user.js) | Select the Chinese system instruction when an AI Studio prompt opens. |
| [B站首页跳转动态](https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/bilibili.user.js) | Redirect the Bilibili homepage to the video feed. |
| [Bilibili header: only 课堂](https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/bilibili_banner.user.js) | Simplify the Bilibili header and add a direct 课堂 link. |
| [Gemini Banner Remover](https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/gemini_banner_remover.user.js) | Remove the banner from the latest Gemini response. |
| [Gemini 自动确认新对话](https://github.com/ZhenyuC-Dev/userscripts/releases/latest/download/gemini_confirm_new_chat.user.js) | Confirm Gemini’s new chat dialog automatically. |

## Updates

Enable automatic updates in Tampermonkey. Use **Check for userscript updates**
to check immediately. Import the latest ZIP again to add new scripts, or use
the individual links above. Local settings and deletions stay browser-specific.

On pushes to `main`, GitHub Actions generates standalone release files and
a ZIP. Each version uses the public commit count at that file's last change.
Install from releases so the generated version and update links are used.

If Safari automatically expands the ZIP, use the original archive from
Downloads or turn off automatic opening of downloaded files before downloading
it again. Review the selected scripts in the import preview before confirming.
