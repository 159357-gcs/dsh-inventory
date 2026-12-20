# 已装清单（dsh-inventory）

<img src="assets/icon-180.png" width="96" alt="已装清单图标">

一个给 DeepSeek Harness 用的小插件。装好之后，设置页会多出一页「已装清单」，把你这个 profile 里真正在跑的东西摊开：技能、工具、MCP 服务器、插件。

不用再翻配置文件猜自己装了什么。

![已装清单界面](assets/screenshot.png)

## 里面有什么

- **四个分页**：技能 / 工具 / MCP / 插件，各有多少条一眼能看到，也能搜。
- **中文说明**：工具优先用 DSH 自带的中文工具目录；其余英文说明可以点一下「生成中文说明」，让当前默认模型批量翻，结果缓存在本地，翻过就不再花钱。
- **一键使用**：每个条目右边有按钮，点了会开一个新会话，把带好这个名字的提示词**预填进草稿**，发不发由你决定。
- **多选**：条目左边的复选框可以跨分页勾；勾完点上面的「一键使用已选」，会把它们拼成一条提示词塞进新会话草稿。
- **顺手加点东西**：技能、MCP、插件分页的工具栏里都有「＋ 添加」。
  - Skill：手写名字/描述/正文，或者直接贴一个 raw `SKILL.md`、GitHub 仓库、目录、blob 链接。
  - MCP：填 stdio 或 streamable-http，支持单独填 Token（HTTP 自动带 `Authorization: Bearer`，stdio 写进指定环境变量）。
  - 插件：走插件管理器自己的安装流程，npm 包名、本地绝对路径、Git 地址都行。

表单是展开在页面里的，填的时候不会动任何东西；点保存/安装才算数。

## 怎么装

1. 把这个仓库下载或 clone 到本地任意目录。
2. 在 DSH 的插件管理器里 `install_bundle`，目标填这个目录的**绝对路径**。
3. 回到设置页刷新一下，就能看到「已装清单」。

## 日志、缓存与边界

- 中文翻译缓存写在插件目录下的 `data/summaries.json`，是运行时生成的。这个文件不要提交，仓库里已经 `.gitignore` 掉了。
- MCP 的 Token 会随配置写进当前 profile 的 `cordis.patch.yml`（mcp-manager 本来就这么存），介意的话别在这台机器上填。
- 插件随当前 DSH 实例运行，路由不另开端口。添加的是当前 profile 的配置，不是别的 profile。
- 「一键使用」只开新会话、预填草稿，不会自动发送。
- 添加链接走 `api.github.com`，是因为本机连 raw.githubusercontent.com 有时候会被掐。

## 开发

```bash
node --check index.js
node --check client.js
```

## 致谢与许可

- 工具的中文目录 `data/tool-catalog.zh.md` 来自 DeepSeek Harness 自带的文档（MIT，Copyright (c) 2026 DeepSeek），见 `THIRD-PARTY-NOTICES.md`。
- 这个插件本身是 MIT，见 `LICENSE`。

## 路由

- `GET  /dsh-inventory/snapshot?cwd=&sessionId=` → `{ ok, generatedAt, cwd, skills, tools, mcp, plugins }`
- `POST /dsh-inventory/summarize` → body `{ keys: ["tool:read", "skill:foo", "bundle:bar"], cwd?, sessionId? }` → `{ ok, generated, skipped, pending }`，一次最多 40 条。
- `POST /dsh-inventory/add` → body `{ kind: "skill" | "mcp" | "bundle", ... }`
