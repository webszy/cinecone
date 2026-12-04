# CineCoin Prototype v2 设计项目交接

[项目文件夹](./cinecoin-prototype-v2/) 保存了 2026-12-04 的设计快照。入口是顶层的 `index.html`。这份副本有 284 个文件，包含页面、素材、6 份页面清单（`*.artifact.json`）、设备预览框架、设计规则，以及 6 个页面的 129 份 HTML 历史快照。

## 在另一台电脑继续编辑

1. 将整个 `cinecoin-prototype-v2/` 放到接手者的工作目录。复制时带上以点开头的目录，包括 `.file-versions/`、`.od-frames/` 和 `.od-skills/`。收到 ZIP 时先完整解压。
2. 在 OpenDesign Cloud 首页选择「来自文件夹」，打开直接包含 `index.html` 的 `cinecoin-prototype-v2/`。从首页进入剧库或提现页，可确认页面、配图和导航均已载入。
3. 如需沿用原项目关联的发布目录，在项目中选择「关联代码目录」，指向接手者本机仓库的 `public/prototype_v2/`。

从文件夹导入会建立新项目和新对话。原项目的完整聊天记录保存在原设备的应用数据库中。要查阅某页的历史设计，在 `.file-versions/` 的 `manifest.json` 中按 `fileName` 找到页面，再按版本条目的 `contentPath` 打开对应快照。

## 打包交接

在本说明所在目录运行以下命令，可将说明与完整项目一起打包，包含隐藏文件。

```bash
python3 -m zipfile -c CineCoin-Prototype-v2.zip README.md cinecoin-prototype-v2
```
