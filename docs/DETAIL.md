# 已装清单（dsh-inventory）

设置 → **已装清单** 是一个页面，把当前 profile 里真正在跑的东西摊开给你看：技能、工具、MCP 服务器、插件包；也能就地添加 Skill、MCP 服务器和插件包。

## 页面里有什么

- **四个分页卡**：技能 / 工具 / MCP / 插件 各有多少，点一下切换（也支持 Tab / 方向键切换）。
- **技能**：来自 `ctx.skills.list()`，按当前工作区解析。每条显示名称、中文说明、来源、调用方式（模型可用 / 仅手动），可展开看「使用时机」和完整路径。
- **工具**：来自 `ctx.tools.definitions()`，当前会话与全局可用工具都算。每条显示所属插件包和中文说明，说明来源有徽章区分：`官方中文`（来自 DSH 自带的中文工具目录）、`原文中文`（原文就是中文）、`已生成`（模型翻译并缓存）。
- **MCP**：来自 `ctx.mcpManager.list()`。每台服务器显示连接状态、配置状态。
- **插件**：来自 `ctx.pluginManager.listBundles()`。列出已安装或已启用的插件包，带版本、启用状态、入口数和错误；展开可看每个入口。

## 中文说明从哪来

- 工具的**官方中文说明**：读 DSH 安装目录里的 `docs/tool-catalog.zh.md`（找不到时回退到插件自带的 `data/tool-catalog.zh.md`）。
- 其余英文说明：点工具栏里的「生成中文说明（N）」时，由当前默认模型批量翻译（一次最多 40 条），结果写进 `data/summaries.json` 缓存，之后不再消耗 token。
- 英文说明里如果有「还缺 N 条中文说明」，就是还没生成过。

## 一键使用（单选 / 多选）

- 每个条目右侧有「一键使用」按钮：调用工作区的 `startSession` 打开新会话，把带好该条目名字的提示词**预填进草稿**，由你确认后再发送。技能若可手动调用，会预填 `/技能名 帮我…`；其余是「请使用 X 工具/服务器/插件来帮我…」。
- 每个条目左侧有复选框，可跨分页勾选多个技能 / 工具 / MCP / 插件；选中后页面上方会出现选择栏，点「一键使用已选（N）」会把所有勾选项列进同一条提示词（技能用 `/技能名`，其余列成清单）再预填到新会话草稿。选择只会留在当前页面，换页或刷新后清空。
- **不会自动发送**，也不会修改任何东西。

## 添加 Skill / MCP / 插件

- **添加 Skill**：技能分页工具栏点「＋ 添加 Skill」。可以手填名称（小写字母、数字、连字符）、一句话描述、可选的使用时机和正文；也可以只填「Skill 链接」，支持 raw 的 `SKILL.md` 链接或 GitHub 的 blob / 目录 / 仓库链接——仓库链接会自动找唯一的 `SKILL.md`（多个时提示换成目录链接），目录链接会把整个目录一起下载下来（最多 40 个文件 / 6MB，走 `api.github.com`，本机连不上 raw 域名也能用）。保存后写到 `~/.dsh/skills/<name>/SKILL.md`，同名不会覆盖，会直接报错。
- **添加 MCP**：MCP 分页点「＋ 添加 MCP」，选传输方式。`stdio` 填启动命令、参数（每行一个）、环境变量（每行 `KEY=VALUE`）、可选工作目录；`streamable-http` 填 URL 和请求头（每行 `Name: value`）。两种都支持单独填「Token」：HTTP 自动写进请求头 `Authorization: Bearer <token>`（请求头里已有 Authorization 会提示冲突）；stdio 写进指定名称的环境变量（默认 `TOKEN`）。保存后通过 `configEditor` 写进当前 profile 的 mcp-manager `servers` 配置，mcp-manager 会自动挂载，无需重启。
- **添加插件**：插件分页点「＋ 添加插件」，填 npm 包名、本地绝对路径或 Git 地址，走插件管理器的 `installBundle`。返回结果会带上是否需要重启。
- 表单在页面内展开，填写期间不改动任何东西；保存/安装成功后会刷新列表。

## 数据从哪来

Host 半边注册了三个路由：

```
GET  /dsh-inventory/snapshot?cwd=<可选工作区>&sessionId=<可选会话>
POST /dsh-inventory/summarize   body: { keys: ["tool:read", ...], cwd?, sessionId? }
POST /dsh-inventory/add         body: { kind: "skill" | "mcp" | "bundle", ...字段 }
```

`snapshot` 返回 JSON：`{ ok, generatedAt, cwd, skills, tools, mcp, plugins }`。各部分独立采集，任一部分失败只影响那一块。`add` 成功返回 `{ ok: true, kind, name/path/... }`，失败返回 `{ ok: false, error }`。

## 边界

- 查看和一键使用不会改动任何东西；只有「添加」表单在点保存/安装时才会写盘或改配置。
- 「一键使用」只开新会话、预填草稿，提示词是否发送由你决定。
- 数据来自当前运行中的 DSH 实例，不是扫磁盘。
