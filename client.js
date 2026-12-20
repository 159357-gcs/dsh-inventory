window.__ModuleLoader__.load({
  id: 'dsh-inventory',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } = React;

    const NS = 'dsh-inventory';
    const EMPTY = [];

    const zh = {
      nav: '已装清单',
      title: '已装清单',
      subtitle: '技能、MCP 和插件，一页看清当前装了什么。',
      refresh: '刷新',
      refreshing: '刷新中…',
      updatedAt: '更新于 {time}',
      tabsLabel: '已装内容分类',
      tabSkills: '技能',
      tabMcp: 'MCP',
      tabPlugins: '插件',
      searchSkills: '筛选技能（名称、描述、来源…）',
      searchMcp: '筛选 MCP 服务器',
      searchPlugins: '筛选插件包',
      skillsScope: '按工作区解析：{cwd}',
      whenToUse: '使用时机',
      provider: '提供方',
      details: '详情',
      collapse: '收起',
      badgeModel: '模型可用',
      badgeManual: '仅手动',
      badgeNone: '不可调用',
      detailsFor: '详情：{name}',
      collapseFor: '收起：{name}',
      copy: '复制路径',
      copied: '已复制',
      official: '官方',
      source: '来源',
      unknown: '未知',
      'err.skills-unavailable': '技能服务在这个 profile 里不可用。',
      'err.mcp-unavailable': 'MCP 管理器在这个 profile 里不可用。',
      'err.plugins-unavailable': '插件管理器在这个 profile 里不可用。',
      'source.project-dsh': '项目 .dsh/skills',
      'source.project-agents': '项目 .agents/skills',
      'source.user-dsh': '用户 ~/.dsh/skills',
      'source.user-agents': '用户 ~/.agents/skills',
      'source.bundled': '内置',
      'source.runtime': '运行时',
      'source.custom': '自定义',
      emptySkillsTitle: '没有发现技能',
      emptySkillsText: '当前工作区和会话里没有可用的技能。',
      emptyMcpTitle: '还没有 MCP 服务器',
      emptyMcpText: '当前 profile 没有配置 MCP 服务器。配上之后，这里会显示每台的连接状态和工具数。',
      emptyPluginsTitle: '没有已安装的插件包',
      emptyPluginsText: '这个 profile 里还没有安装任何插件包。',
      noMatch: '没有匹配的条目，换个关键词试试。',
      mcpConfigured: '已配置',
      mcpRegistered: '插件注册',
      mcpConnected: '已连接',
      mcpConnectedDetail: '{count} 个工具可用',
      mcpConnecting: '连接中',
      mcpConnectingFirst: '正在连接服务器…',
      mcpConnectingDetail: '第 {attempt} 次尝试',
      mcpWaiting: '等待凭据',
      mcpWaitingDetail: '需要先提供登录凭据',
      mcpReconnecting: '重连中',
      mcpReconnectingDetail: '第 {attempt}/{max} 次尝试',
      mcpFailed: '失败',
      mcpLoadFailed: '加载失败',
      mcpCleanupFailed: '清理失败（未能确认连接关闭）',
      mcpGaveUp: '重连次数用尽',
      mcpReconnectDisabled: '已关闭自动重连',
      mcpUnclosed: '旧连接未正常关闭',
      mcpClosed: '已关闭',
      mcpDisabled: '已禁用',
      mcpDisabledDetail: '配置里没有启用实时实例',
      mcpUnknown: '未知状态',
      mcpUnavailable: 'MCP 管理器不可用',
      bundleEnabled: '已启用',
      bundleDisabled: '已停用',
      bundleError: '加载异常',
      bundleRows: '{count} 个入口',
      pluginsSummary: '共 {count} 个插件包 · 插件管理器登记 {entries} 个条目',
      tabTools: '工具',
      searchTools: '筛选工具（名称、说明、所属插件…）',
      emptyToolsTitle: '没有发现工具',
      emptyToolsText: '当前会话和全局范围里没有可用的工具。',
      toolsSummary: '共 {count} 个工具',
      summaryMissing: '还缺 {count} 条中文说明',
      summarize: '生成中文说明（{count}）',
      summarizing: '生成中…',
      summarizeDone: '已生成 {count} 条中文说明',
      summarizeNothing: '没有新生成的内容',
      actionFailedTitle: '操作没有成功',
      useButton: '一键使用',
      useFor: '一键使用：{name}',
      workspaceUnavailable: '工作区服务不可用，无法打开新会话。',
      promptTool: '请使用 {name} 工具来帮我完成下面的任务：\n',
      promptMcp: '请使用 MCP 服务器 {name} 的工具来帮我完成下面的任务：\n',
      promptPlugin: '请使用插件「{name}」来帮我完成下面的任务：\n',
      promptSkillManual: '请使用技能 {name} 来帮我完成下面的任务：\n',
      pickFor: '选择：{name}',
      selectedCount: '已选 {count} 项',
      useSelected: '一键使用已选（{count}）',
      clearSelected: '清空选择',
      promptMultiHeader: '请使用下面列出的技能/工具/插件来帮我完成下面的任务：',
      promptMultiTask: '任务：\n',
      kindSkill: '技能 {name}',
      kindMcp: 'MCP 服务器 {name}',
      kindPlugin: '插件「{name}」',
      kindTool: '工具 {name}',
      'err.tools-unavailable': '工具服务在这个 profile 里不可用。',
      addSkill: '＋ 添加 Skill',
      addMcp: '＋ 添加 MCP',
      addPlugin: '＋ 添加插件',
      addSkillTitle: '添加 Skill',
      addMcpTitle: '添加 MCP 服务器',
      addPluginTitle: '添加插件包',
      addSave: '保存',
      addInstall: '安装',
      addCancel: '取消',
      adding: '处理中…',
      addName: '名称',
      addSkillNameHint: '小写字母、数字和连字符，例如 my-skill',
      addSkillDesc: '一句话说明（模型什么时候用它）',
      addSkillWhen: '使用时机（可选）',
      addSkillBody: '正文（这个 Skill 的步骤与要求）',
      addSkillBodyHint: '可选；不填会用默认模板',
      addSkillLink: 'Skill 链接（可选）',
      addSkillLinkHint: 'raw 的 SKILL.md 链接，或 GitHub 仓库/目录链接；填了以后下面名称/描述/正文可留空',
      addSkillLinkPh: 'https://github.com/owner/repo/blob/main/SKILL.md',
      addToken: 'Token（可选）',
      addTokenHintHttp: '填了会自动写入请求头 Authorization: Bearer <token>',
      addTokenHintStdio: '填了会写入环境变量（变量名在下面填，默认 TOKEN）',
      addTokenEnv: 'Token 环境变量名',
      addTokenEnvPh: 'TOKEN',
      addTransport: '传输方式',
      addTransportStdio: 'stdio（本地命令）',
      addTransportHttp: 'streamable-http（远程 URL）',
      addCommand: '启动命令',
      addArgs: '参数（每行一个）',
      addEnv: '环境变量（每行 KEY=VALUE）',
      addCwd: '工作目录（可选）',
      addUrl: '服务器 URL',
      addHeaders: '请求头（每行 Name: value）',
      addSpec: '包名或地址',
      addSpecHint: 'npm 包名（如 dsh-pet）、本地绝对路径或 Git 地址',
      addDoneSkill: '已添加 Skill「{name}」',
      addDoneMcp: '已添加 MCP 服务器「{name}」',
      addDoneBundle: '已安装插件「{name}」',
      addRestartHint: '（需要重启 DSH 后生效）',
      summaryOfficial: '官方中文',
      summaryCache: '已生成',
      summaryText: '原文中文',
      loadFailed: '读取失败',
      retry: '重试',
      actionFailed: '这次刷新失败了',
      errorTitle: '这个部分读不出来',
      loading: '正在读取…',
      footer: '只读视图 · 数据来自当前运行中的 DSH',
    };

    const en = {
      nav: 'Installed',
      title: 'Installed',
      subtitle: 'Skills, MCP servers, and plugin bundles in one place.',
      refresh: 'Refresh',
      refreshing: 'Refreshing…',
      updatedAt: 'Updated {time}',
      tabsLabel: 'Installed categories',
      tabSkills: 'Skills',
      tabMcp: 'MCP',
      tabPlugins: 'Plugins',
      searchSkills: 'Filter skills (name, description, source…)',
      searchMcp: 'Filter MCP servers',
      searchPlugins: 'Filter plugin bundles',
      skillsScope: 'Resolved for workspace: {cwd}',
      whenToUse: 'When to use',
      provider: 'Provider',
      details: 'Details',
      collapse: 'Collapse',
      badgeModel: 'Model',
      badgeManual: 'Manual only',
      badgeNone: 'Not callable',
      detailsFor: 'Details: {name}',
      collapseFor: 'Collapse: {name}',
      copy: 'Copy path',
      copied: 'Copied',
      official: 'Official',
      source: 'Source',
      unknown: 'Unknown',
      'err.skills-unavailable': 'The skills service is not available in this profile.',
      'err.mcp-unavailable': 'The MCP manager is not available in this profile.',
      'err.plugins-unavailable': 'The plugin manager is not available in this profile.',
      'source.project-dsh': 'Project .dsh/skills',
      'source.project-agents': 'Project .agents/skills',
      'source.user-dsh': 'User ~/.dsh/skills',
      'source.user-agents': 'User ~/.agents/skills',
      'source.bundled': 'Bundled',
      'source.runtime': 'Runtime',
      'source.custom': 'Custom',
      emptySkillsTitle: 'No skills found',
      emptySkillsText: 'No usable skills were found for this workspace and session.',
      emptyMcpTitle: 'No MCP servers yet',
      emptyMcpText: 'This profile has no MCP servers configured. Once added, each one shows its connection status and tool count here.',
      emptyPluginsTitle: 'No plugin bundles installed',
      emptyPluginsText: 'This profile has no plugin bundles installed yet.',
      noMatch: 'Nothing matches. Try another keyword.',
      mcpConfigured: 'Configured',
      mcpRegistered: 'Plugin-registered',
      mcpConnected: 'Connected',
      mcpConnectedDetail: '{count} tools available',
      mcpConnecting: 'Connecting',
      mcpConnectingFirst: 'Connecting to the server…',
      mcpConnectingDetail: 'Attempt {attempt}',
      mcpWaiting: 'Waiting for credentials',
      mcpWaitingDetail: 'Credentials must be provided first',
      mcpReconnecting: 'Reconnecting',
      mcpReconnectingDetail: 'Attempt {attempt}/{max}',
      mcpFailed: 'Failed',
      mcpLoadFailed: 'Failed to load',
      mcpCleanupFailed: 'Cleanup failed (connection closure not confirmed)',
      mcpGaveUp: 'Reconnect attempts exhausted',
      mcpReconnectDisabled: 'Automatic reconnect disabled',
      mcpUnclosed: 'Previous connection not closed cleanly',
      mcpClosed: 'Closed',
      mcpDisabled: 'Disabled',
      mcpDisabledDetail: 'No live instance requested by config',
      mcpUnknown: 'Unknown state',
      mcpUnavailable: 'MCP manager unavailable',
      bundleEnabled: 'Enabled',
      bundleDisabled: 'Disabled',
      bundleError: 'Load error',
      bundleRows: '{count} entries',
      pluginsSummary: '{count} bundles · {entries} entries registered with the plugin manager',
      tabTools: 'Tools',
      searchTools: 'Filter tools (name, description, package…)',
      emptyToolsTitle: 'No tools found',
      emptyToolsText: 'No tools are available in this workspace and session.',
      toolsSummary: '{count} tools',
      summaryMissing: '{count} entries still lack a Chinese summary',
      summarize: 'Summarize in Chinese ({count})',
      summarizing: 'Summarizing…',
      summarizeDone: 'Summarized {count} entries',
      summarizeNothing: 'Nothing new was generated',
      actionFailedTitle: 'That action failed',
      useButton: 'Use',
      useFor: 'Use: {name}',
      workspaceUnavailable: 'The workspace service is unavailable; cannot open a new session.',
      promptTool: 'Use the {name} tool to help me with the following task:\n',
      promptMcp: 'Use tools from the MCP server {name} to help me with the following task:\n',
      promptPlugin: 'Use the "{name}" plugin to help me with the following task:\n',
      promptSkillManual: 'Use the {name} skill to help me with the following task:\n',
      pickFor: 'Select: {name}',
      selectedCount: '{count} selected',
      useSelected: 'Use selected ({count})',
      clearSelected: 'Clear selection',
      promptMultiHeader: 'Use the following skills/tools/plugins to help me with this task:',
      promptMultiTask: 'Task:\n',
      kindSkill: 'skill {name}',
      kindMcp: 'MCP server {name}',
      kindPlugin: 'plugin "{name}"',
      kindTool: 'tool {name}',
      'err.tools-unavailable': 'The tools service is not available in this profile.',
      addSkill: '＋ Add skill',
      addMcp: '＋ Add MCP',
      addPlugin: '＋ Add plugin',
      addSkillTitle: 'Add a skill',
      addMcpTitle: 'Add an MCP server',
      addPluginTitle: 'Add a plugin bundle',
      addSave: 'Save',
      addInstall: 'Install',
      addCancel: 'Cancel',
      adding: 'Working…',
      addName: 'Name',
      addSkillNameHint: 'Lowercase letters, digits and hyphens, e.g. my-skill',
      addSkillDesc: 'One-line description (when the model should use it)',
      addSkillWhen: 'When to use (optional)',
      addSkillBody: 'Body (steps and requirements for this skill)',
      addSkillBodyHint: 'Optional; a default template is used when empty',
      addSkillLink: 'Skill link (optional)',
      addSkillLinkHint: 'Raw SKILL.md link, or a GitHub repo/directory link; when filled, name/description/body below can stay empty',
      addSkillLinkPh: 'https://github.com/owner/repo/blob/main/SKILL.md',
      addToken: 'Token (optional)',
      addTokenHintHttp: 'Added to request headers as Authorization: Bearer <token>',
      addTokenHintStdio: 'Added to the environment (env var name below, default TOKEN)',
      addTokenEnv: 'Token env var name',
      addTokenEnvPh: 'TOKEN',
      addTransport: 'Transport',
      addTransportStdio: 'stdio (local command)',
      addTransportHttp: 'streamable-http (remote URL)',
      addCommand: 'Command',
      addArgs: 'Arguments (one per line)',
      addEnv: 'Environment (KEY=VALUE per line)',
      addCwd: 'Working directory (optional)',
      addUrl: 'Server URL',
      addHeaders: 'Headers (Name: value per line)',
      addSpec: 'Package or source',
      addSpecHint: 'npm package (e.g. dsh-pet), absolute local path, or Git URL',
      addDoneSkill: 'Added skill "{name}"',
      addDoneMcp: 'Added MCP server "{name}"',
      addDoneBundle: 'Installed plugin "{name}"',
      addRestartHint: ' (takes effect after DSH restarts)',
      summaryOfficial: 'Official (zh)',
      summaryCache: 'Generated',
      summaryText: 'Chinese source text',
      loadFailed: 'Failed to load',
      retry: 'Retry',
      actionFailed: 'Refresh failed',
      errorTitle: 'This section could not be read',
      loading: 'Loading…',
      footer: 'Read-only view · data comes from the running DSH',
    };

    const css = `
.dsi-root{display:flex;flex-direction:column;gap:16px;width:100%;max-width:720px;min-width:0;color:var(--dsw-alias-label-primary)}
.dsi-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}
.dsi-headText{display:flex;flex-direction:column;gap:4px;min-width:0}
.dsi-title{margin:0;font-size:18px;font-weight:600;line-height:26px;color:var(--dsw-alias-label-primary)}
.dsi-sub{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}
.dsi-headActions{display:flex;align-items:center;gap:8px;flex:none}
.dsi-updated{font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);white-space:nowrap}
.dsi-button{height:30px;padding:0 12px;border:.5px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;cursor:pointer}
.dsi-button:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dsi-button:disabled{opacity:.5;cursor:default}
.dsi-button:focus-visible,.dsi-stat:focus-visible,.dsi-disclosure:focus-visible,.dsi-copy:focus-visible,.dsi-use:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}
.dsi-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.dsi-stat{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0;padding:10px 12px;border:.5px solid transparent;border-radius:10px;background:var(--dsw-alias-bg-module-platform);color:inherit;font:inherit;text-align:left;cursor:pointer}
.dsi-stat:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dsi-stat[data-active="true"]{border-color:var(--dsw-alias-state-business-primary);background:var(--dsw-alias-bg-base)}
.dsi-statValue{font-size:20px;font-weight:600;line-height:26px;font-variant-numeric:tabular-nums}
.dsi-statLabel{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.dsi-panel{display:flex;flex-direction:column;gap:10px;min-width:0}
.dsi-toolbar{display:flex;flex-direction:column;gap:6px}
.dsi-toolbarRow{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.dsi-toolbarRow .dsi-note{margin:0}
.dsi-actionGroup{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dsi-search{box-sizing:border-box;width:100%;height:34px;padding:0 12px;border:.5px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;outline:none}
.dsi-search::placeholder{color:var(--dsw-alias-label-tertiary)}
.dsi-search:focus{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:1px;border-color:var(--dsw-alias-state-business-primary)}
.dsi-note{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere}
.dsi-list{display:flex;flex-direction:column;margin:0;padding:0;list-style:none}
.dsi-item{display:flex;flex-direction:column;gap:2px;min-width:0;padding:12px 0;border-bottom:.5px solid var(--dsw-alias-border-l2)}
.dsi-itemHead{display:flex;align-items:center;flex-wrap:wrap;gap:6px;min-width:0}
.dsi-itemRow{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;min-width:0}
.dsi-itemBody{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.dsi-itemSide{flex:none}
.dsi-check{flex:none;margin-top:3px;accent-color:var(--dsw-alias-state-business-primary);cursor:pointer}
.dsi-check:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}
.dsi-selectBar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:8px 10px;border:.5px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-module-platform)}
.dsi-use{display:inline-flex;align-items:center;height:26px;padding:0 10px;border:.5px solid var(--dsw-alias-border-l2);border-radius:6px;background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-state-business-primary);font:inherit;font-size:12px;line-height:18px;white-space:nowrap;cursor:pointer}
.dsi-use:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dsi-name{font-size:14px;font-weight:500;line-height:22px;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}
.dsi-badge{display:inline-flex;align-items:center;height:20px;padding:0 7px;border-radius:10px;background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px;white-space:nowrap}
.dsi-badge[data-tone="ok"]{color:var(--dsw-alias-state-success-primary);background:var(--dsw-alias-state-success-tertiary)}
.dsi-badge[data-tone="warn"]{color:var(--dsw-alias-state-warn-primary);background:var(--dsw-alias-state-warn-tertiary)}
.dsi-badge[data-tone="error"]{color:var(--dsw-alias-state-error-primary);background:var(--dsw-alias-state-error-secondary)}
.dsi-badge[data-tone="muted"]{color:var(--dsw-alias-label-tertiary)}
.dsi-desc{margin:2px 0 0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.dsi-inlineError{margin:4px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-state-error-primary);overflow-wrap:anywhere}
.dsi-disclosure{align-self:flex-start;display:inline-flex;align-items:center;gap:4px;margin-top:4px;padding:0;border:0;background:transparent;color:var(--dsw-alias-label-tertiary);font:inherit;font-size:12px;line-height:18px;cursor:pointer}
.dsi-disclosure:hover{color:var(--dsw-alias-label-primary)}
.dsi-copy{display:inline-flex;align-items:center;height:22px;padding:0 8px;margin-left:8px;border:.5px solid var(--dsw-alias-border-l2);border-radius:6px;background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-secondary);font:inherit;font-size:11px;line-height:16px;cursor:pointer;vertical-align:middle}
.dsi-copy:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dsi-pathRow{display:flex;align-items:flex-start;flex-wrap:wrap;gap:4px 8px}
.dsi-detail{display:flex;flex-direction:column;gap:6px;margin-top:6px;padding:10px 12px;border-radius:8px;background:var(--dsw-alias-bg-module-platform)}
.dsi-detailLabel{font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary)}
.dsi-detailText{margin:2px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.dsi-mono{margin:0;font-family:var(--dsw-font-mono,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace);font-size:11px;line-height:17px;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere}
.dsi-dot{display:inline-block;flex:none;width:8px;height:8px;border-radius:50%;background:var(--dsw-alias-label-tertiary)}
.dsi-dot[data-tone="ok"]{background:var(--dsw-alias-state-success-primary)}
.dsi-dot[data-tone="warn"]{background:var(--dsw-alias-state-warn-primary)}
.dsi-dot[data-tone="error"]{background:var(--dsw-alias-state-error-primary)}
.dsi-empty{display:flex;flex-direction:column;align-items:center;gap:6px;padding:26px 16px;border-radius:10px;background:var(--dsw-alias-bg-module-platform);text-align:center}
.dsi-emptyTitle{margin:0;font-size:13px;font-weight:500;line-height:20px;color:var(--dsw-alias-label-primary)}
.dsi-emptyText{margin:0;max-width:420px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere}
.dsi-empty .dsi-button{margin-top:4px}
.dsi-addForm{display:flex;flex-direction:column;gap:10px;padding:12px 14px;border:.5px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-module-platform)}
.dsi-addTitle{margin:0;font-size:13px;font-weight:500;line-height:20px;color:var(--dsw-alias-label-primary)}
.dsi-addGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.dsi-field{display:flex;flex-direction:column;gap:4px;min-width:0}
.dsi-fieldWide{grid-column:1 / -1}
.dsi-fieldLabel{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.dsi-input{box-sizing:border-box;width:100%;padding:6px 8px;border:.5px solid var(--dsw-alias-border-l2);border-radius:6px;background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:18px;outline:none}
.dsi-input::placeholder{color:var(--dsw-alias-label-tertiary)}
.dsi-input:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:1px;border-color:var(--dsw-alias-state-business-primary)}
.dsi-textarea{resize:vertical;min-height:56px;font-family:var(--dsw-font-mono,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace);line-height:17px}
.dsi-addActions{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}
.dsi-addHint{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.dsi-addError{margin:0;padding:8px 10px;border-radius:8px;background:var(--dsw-alias-state-error-secondary);color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:18px;overflow-wrap:anywhere}
.dsi-error{display:flex;flex-direction:column;gap:4px;padding:12px 14px;border-radius:10px;background:var(--dsw-alias-state-error-secondary);color:var(--dsw-alias-state-error-primary)}
.dsi-errorTitle{margin:0;font-size:13px;font-weight:500;line-height:20px}
.dsi-errorText{margin:0;font-size:12px;line-height:18px;overflow-wrap:anywhere}
.dsi-loading{display:flex;align-items:center;gap:8px;padding:24px 0;color:var(--dsw-alias-label-tertiary);font-size:13px}
.dsi-spinner{width:14px;height:14px;border:2px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-label-secondary);border-radius:50%;animation:dsi-spin .8s linear infinite}
@keyframes dsi-spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.dsi-spinner{animation:none}}
@media (max-width:560px){.dsi-head{flex-direction:column}.dsi-headActions{width:100%;justify-content:flex-end}.dsi-name{font-size:13px}.dsi-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.dsi-addGrid{grid-template-columns:minmax(0,1fr)}}
`;

    function installStyles() {
      if (typeof document === 'undefined') return () => {};
      const selector = 'style[data-plugin-css="dsh-inventory/styles"]';
      if (document.querySelector(selector)) return () => {};
      const tag = document.createElement('style');
      tag.dataset.plugin = 'dsh-inventory';
      tag.dataset.pluginCss = 'dsh-inventory/styles';
      tag.textContent = css;
      document.head.appendChild(tag);
      return () => {
        tag.remove();
      };
    }

    function fallbackT(key, params) {
      let text = zh[key] ?? key;
      if (params) text = text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
      return text;
    }

    function formatTime(timestamp, locale) {
      try {
        const date = new Date(timestamp);
        const now = new Date();
        const sameDay =
          date.getFullYear() === now.getFullYear() &&
          date.getMonth() === now.getMonth() &&
          date.getDate() === now.getDate();
        return date.toLocaleString(
          locale,
          sameDay
            ? { hour: '2-digit', minute: '2-digit', second: '2-digit' }
            : { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' },
        );
      } catch {
        return '';
      }
    }

    function currentLanguage(localeService) {
      try {
        const snapshot = localeService?.getSnapshot?.();
        return (
          snapshot?.locale ??
          snapshot?.language ??
          (typeof document !== 'undefined' ? document.documentElement.lang : undefined) ??
          (typeof navigator !== 'undefined' ? navigator.language : undefined)
        );
      } catch {
        return undefined;
      }
    }

    function sectionErrorText(t, section) {
      if (section?.errorCode) {
        const key = 'err.' + section.errorCode;
        const text = t(key);
        if (text !== key) return text;
      }
      return section?.error;
    }

    function joinParts(parts) {
      return parts.filter((part) => typeof part === 'string' && part.trim() !== '').join(' · ');
    }

    function matchAny(values, needle) {
      return values.some((value) => typeof value === 'string' && value.toLowerCase().includes(needle));
    }

    function sourceLabel(t, source) {
      const key = 'source.' + source;
      const label = t(key);
      return label === key ? source : label;
    }

    function rowLine(row) {
      const title = row.title && row.title !== row.moduleName ? row.title + ' · ' : '';
      const main = row.moduleName || row.rowId || '?';
      const suffix = row.rowId && row.rowId !== row.moduleName ? ' · ' + row.rowId : '';
      return title + main + suffix;
    }

    function mcpView(status, t) {
      const state = status && typeof status === 'object' ? status.state : undefined;
      switch (state) {
        case 'connected':
          return {
            tone: 'ok',
            label: t('mcpConnected'),
            detail: t('mcpConnectedDetail', { count: typeof status.toolCount === 'number' ? status.toolCount : 0 }),
          };
        case 'connecting': {
          const attempt = typeof status.attempt === 'number' ? status.attempt : 0;
          return {
            tone: 'warn',
            label: t('mcpConnecting'),
            detail: attempt > 0 ? t('mcpConnectingDetail', { attempt: attempt + 1 }) : t('mcpConnectingFirst'),
          };
        }
        case 'waiting-credentials':
          return { tone: 'warn', label: t('mcpWaiting'), detail: status.lastError || t('mcpWaitingDetail') };
        case 'reconnecting':
          return {
            tone: 'warn',
            label: t('mcpReconnecting'),
            detail: joinParts([
              t('mcpReconnectingDetail', {
                attempt: (typeof status.attempt === 'number' ? status.attempt : 0) + 1,
                max: status.maxAttempts ?? 0,
              }),
              status.lastError,
            ]),
          };
        case 'failed': {
          if (status.reason === 'load') {
            return { tone: 'error', label: t('mcpFailed'), detail: joinParts([t('mcpLoadFailed'), status.lastError]) };
          }
          if (status.reason === 'cleanup') {
            return { tone: 'error', label: t('mcpFailed'), detail: t('mcpCleanupFailed') };
          }
          const reason =
            status.reason === 'gave-up'
              ? t('mcpGaveUp')
              : status.reason === 'reconnect-disabled'
                ? t('mcpReconnectDisabled')
                : status.reason === 'unclosed-generation'
                  ? t('mcpUnclosed')
                  : '';
          return { tone: 'error', label: t('mcpFailed'), detail: joinParts([reason, status.lastError]) };
        }
        case 'closed':
          return { tone: 'muted', label: t('mcpClosed'), detail: '' };
        case 'disabled':
          return { tone: 'muted', label: t('mcpDisabled'), detail: t('mcpDisabledDetail') };
        default:
          return { tone: 'muted', label: t('mcpUnknown'), detail: '' };
      }
    }

    function resolveSession(ctx) {
      const sessions = ctx.get?.('sessions') ?? ctx.sessions;
      const snapshot = sessions?.list?.getSnapshot?.();
      const id = snapshot?.ids?.[0] ?? (snapshot?.byId ? Object.keys(snapshot.byId)[0] : undefined);
      const cwd = id && snapshot?.byId ? snapshot.byId[id]?.cwd : undefined;
      return {
        id: typeof id === 'string' ? id : undefined,
        cwd: typeof cwd === 'string' && cwd ? cwd : undefined,
      };
    }

    function apply(ctx) {
      const localeService = ctx.locale ?? ctx.get?.('locale');
      let t;
      if (localeService && typeof localeService.bind === 'function') {
        if (typeof localeService.register === 'function') {
          ctx.effect(() => localeService.register(NS, { zh, en }), 'dsh-inventory: locale dictionaries');
        }
        t = localeService.bind(NS);
      } else {
        t = fallbackT;
      }

      const subscribeLocale =
        localeService && typeof localeService.subscribe === 'function'
          ? (callback) => localeService.subscribe(callback)
          : () => () => {};
      const getLocaleSnapshot =
        localeService && typeof localeService.getSnapshot === 'function'
          ? () => localeService.getSnapshot()
          : () => 0;

      const getSession = () => resolveSession(ctx);

      function badge(text, tone, key) {
        return h('span', { className: 'dsi-badge', 'data-tone': tone || undefined, key }, text);
      }

      function errorBox(title, text) {
        return h(
          'div',
          { className: 'dsi-error', role: 'alert' },
          h('p', { className: 'dsi-errorTitle' }, title),
          text ? h('p', { className: 'dsi-errorText' }, text) : null,
        );
      }

      function emptyState(title, text, action) {
        return h(
          'div',
          { className: 'dsi-empty' },
          h('p', { className: 'dsi-emptyTitle' }, title),
          text ? h('p', { className: 'dsi-emptyText' }, text) : null,
          action || null,
        );
      }

      function CopyButton({ path }) {
        const [copied, setCopied] = useState(false);
        const timer = useRef(null);
        useEffect(
          () => () => {
            if (timer.current) clearTimeout(timer.current);
          },
          [],
        );
        const onCopy = () => {
          if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) return;
          navigator.clipboard.writeText(path).then(
            () => {
              setCopied(true);
              if (timer.current) clearTimeout(timer.current);
              timer.current = setTimeout(() => setCopied(false), 1500);
            },
            () => {},
          );
        };
        return h(
          'button',
          {
            type: 'button',
            className: 'dsi-copy',
            onClick: onCopy,
            'aria-label': (copied ? t('copied') : t('copy')) + '：' + path,
          },
          copied ? t('copied') : t('copy'),
        );
      }

      function InventoryPage() {
        useSyncExternalStore(subscribeLocale, getLocaleSnapshot, getLocaleSnapshot);

        const [tab, setTab] = useState('skills');
        const [query, setQuery] = useState('');
        const [expanded, setExpanded] = useState(() => new Set());
        const [status, setStatus] = useState('loading');
        const [data, setData] = useState(null);
        const [error, setError] = useState(null);
        const [actionError, setActionError] = useState(null);
        const [actionNote, setActionNote] = useState(null);
        const [summarizing, setSummarizing] = useState(false);
        const [selected, setSelected] = useState(() => new Set());
        const [addOpen, setAddOpen] = useState(null);
        const [addForm, setAddForm] = useState({});
        const [addBusy, setAddBusy] = useState(false);
        const [addError, setAddError] = useState(null);
        const requestId = useRef(0);
        const tabRefs = useRef({});

        const load = useCallback(async (silent = false) => {
          const id = ++requestId.current;
          if (!silent) setStatus('loading');
          setError(null);
          try {
            const { id: sessionId, cwd } = getSession();
            const params = new URLSearchParams();
            if (cwd) params.set('cwd', cwd);
            if (sessionId) params.set('sessionId', sessionId);
            const url = `/dsh-inventory/snapshot${params.size ? `?${params.toString()}` : ''}`;
            const res = await fetch(url, { cache: 'no-store' });
            const body = await res.json().catch(() => null);
            if (id !== requestId.current) return;
            if (!res.ok || !body || body.ok === false) {
              throw new Error((body && body.error) || `HTTP ${res.status}`);
            }
            setData(body);
            setStatus('ready');
          } catch (cause) {
            if (id !== requestId.current || silent) return;
            setError(cause && cause.message ? cause.message : String(cause));
            setStatus('error');
          }
        }, []);

        useEffect(() => {
          void load();
          return () => {
            requestId.current += 1;
          };
        }, [load]);

        const toggle = useCallback((id) => {
          setExpanded((previous) => {
            const next = new Set(previous);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
          });
        }, []);

        const switchTab = useCallback((next) => {
          setTab(next);
          setQuery('');
          setActionError(null);
          setActionNote(null);
        }, []);

        const useItem = useCallback(
          (prompt) => {
            setActionError(null);
            setActionNote(null);
            const workspace = ctx.get?.('uiWorkspace') ?? ctx.uiWorkspace;
            if (!workspace || typeof workspace.startSession !== 'function') {
              setActionError(t('workspaceUnavailable'));
              return;
            }
            try {
              workspace.startSession(undefined, { prompt, whenDraftExists: 'append' });
            } catch (cause) {
              setActionError(cause && cause.message ? cause.message : String(cause));
            }
          },
          [t],
        );

        const summarize = useCallback(
          async (keys) => {
            if (keys.length === 0 || summarizing) return;
            setSummarizing(true);
            setActionError(null);
            setActionNote(null);
            try {
              const { id: sessionId, cwd } = getSession();
              const res = await fetch('/dsh-inventory/summarize', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  keys,
                  ...(cwd ? { cwd } : {}),
                  ...(sessionId ? { sessionId } : {}),
                }),
              });
              const body = await res.json().catch(() => null);
              if (!res.ok || !body || body.ok === false) {
                throw new Error((body && body.error) || `HTTP ${res.status}`);
              }
              const generated = body.generated && typeof body.generated === 'object' ? body.generated : {};
              setData((previous) => {
                if (!previous) return previous;
                const apply = (kind, item) => {
                  const key = kind + ':' + item.name;
                  if (!generated[key]) return item;
                  return { ...item, summary: generated[key], summarySource: 'cache' };
                };
                return {
                  ...previous,
                  skills: {
                    ...previous.skills,
                    items: (previous.skills?.items ?? []).map((item) => apply('skill', item)),
                  },
                  tools: {
                    ...previous.tools,
                    items: (previous.tools?.items ?? []).map((item) => apply('tool', item)),
                  },
                  plugins: {
                    ...previous.plugins,
                    bundles: (previous.plugins?.bundles ?? []).map((item) => apply('bundle', item)),
                  },
                };
              });
              const count = Object.keys(generated).length;
              setActionNote(count > 0 ? t('summarizeDone', { count }) : t('summarizeNothing'));
            } catch (cause) {
              setActionError(cause && cause.message ? cause.message : String(cause));
            } finally {
              setSummarizing(false);
            }
          },
          [summarizing, t],
        );

        const useButton = (name, prompt) =>
          h(
            'button',
            {
              type: 'button',
              className: 'dsi-use',
              'aria-label': t('useFor', { name }),
              onClick: () => useItem(prompt),
            },
            t('useButton'),
          );

        const summaryRow = (missing, prefix, noteText) =>
          h(
            'div',
            { className: 'dsi-toolbarRow' },
            noteText ? h('p', { className: 'dsi-note' }, noteText) : null,
            h(
              'div',
              { className: 'dsi-actionGroup' },
              missing.length > 0
                ? h('span', { className: 'dsi-note' }, t('summaryMissing', { count: missing.length }))
                : null,
              missing.length > 0
                ? h(
                    'button',
                    {
                      type: 'button',
                      className: 'dsi-button',
                      disabled: summarizing,
                      onClick: () => void summarize(missing.slice(0, 40).map((item) => prefix + ':' + item.name)),
                    },
                    summarizing ? t('summarizing') : t('summarize', { count: missing.length }),
                  )
                : null,
            ),
          );

        const fieldNode = (label, control, wide) =>
          h(
            'label',
            { className: 'dsi-field' + (wide ? ' dsi-fieldWide' : '') },
            h('span', { className: 'dsi-fieldLabel' }, label),
            control,
          );

        const hintNode = (text) => h('p', { className: 'dsi-addHint' }, text);

        const textField = (key, placeholder) =>
          h('input', {
            className: 'dsi-input',
            type: 'text',
            value: addForm[key] ?? '',
            placeholder: placeholder || undefined,
            autoComplete: 'off',
            spellCheck: false,
            onChange: (event) => setField(key, event.target.value),
          });

        const areaField = (key, placeholder, rows) =>
          h('textarea', {
            className: 'dsi-input dsi-textarea',
            rows: rows || 3,
            value: addForm[key] ?? '',
            placeholder: placeholder || undefined,
            spellCheck: false,
            onChange: (event) => setField(key, event.target.value),
          });

        const addTransport = addForm.transport ?? 'stdio';

        const addToggle = (kind) =>
          h(
            'button',
            {
              type: 'button',
              className: 'dsi-button',
              'aria-expanded': addOpen === kind,
              'aria-controls': addOpen === kind ? 'dsi-addform-' + kind : undefined,
              onClick: () => toggleAdd(kind),
            },
            t(kind === 'skill' ? 'addSkill' : kind === 'mcp' ? 'addMcp' : 'addPlugin'),
          );

        function addPanel(kind) {
          if (addOpen !== kind) return null;
          const titleKey = kind === 'skill' ? 'addSkillTitle' : kind === 'mcp' ? 'addMcpTitle' : 'addPluginTitle';
          let fields;
          if (kind === 'skill') {
            fields = [
              fieldNode(t('addSkillLink'), textField('url', t('addSkillLinkPh')), true),
              hintNode(t('addSkillLinkHint')),
              fieldNode(t('addName'), textField('name', 'my-skill')),
              fieldNode(t('addSkillDesc'), textField('description', '')),
              fieldNode(t('addSkillWhen'), textField('whenToUse', '')),
              fieldNode(t('addSkillBody'), areaField('body', t('addSkillBodyHint'), 5), true),
            ];
          } else if (kind === 'mcp') {
            fields = [
              fieldNode(t('addName'), textField('name', 'my-server')),
              fieldNode(
                t('addTransport'),
                h(
                  'select',
                  {
                    className: 'dsi-input',
                    value: addTransport,
                    onChange: (event) => setField('transport', event.target.value),
                  },
                  h('option', { value: 'stdio' }, t('addTransportStdio')),
                  h('option', { value: 'streamable-http' }, t('addTransportHttp')),
                ),
              ),
            ];
            if (addTransport === 'streamable-http') {
              fields.push(fieldNode(t('addUrl'), textField('url', 'https://...'), true));
              fields.push(fieldNode(t('addHeaders'), areaField('headers', 'Authorization: Bearer ...', 2), true));
              fields.push(fieldNode(t('addToken'), textField('token', '...'), true));
              fields.push(hintNode(t('addTokenHintHttp')));
            } else {
              fields.push(fieldNode(t('addCommand'), textField('command', 'npx'), true));
              fields.push(
                fieldNode(t('addArgs'), areaField('args', '-y\n@modelcontextprotocol/server-everything', 2), true),
              );
              fields.push(fieldNode(t('addEnv'), areaField('env', 'KEY=VALUE', 2)));
              fields.push(fieldNode(t('addToken'), textField('token', '...')));
              fields.push(fieldNode(t('addTokenEnv'), textField('tokenEnv', t('addTokenEnvPh'))));
              fields.push(hintNode(t('addTokenHintStdio')));
              fields.push(fieldNode(t('addCwd'), textField('cwd', '')));
            }
          } else {
            fields = [fieldNode(t('addSpec'), textField('spec', t('addSpecHint')), true)];
          }
          return h(
            'form',
            {
              className: 'dsi-addForm',
              id: 'dsi-addform-' + kind,
              key: 'addform-' + kind,
              onSubmit: (event) => {
                event.preventDefault();
                void submitAdd();
              },
            },
            h('p', { className: 'dsi-addTitle' }, t(titleKey)),
            addError ? h('p', { className: 'dsi-addError', role: 'alert' }, addError) : null,
            h('div', { className: 'dsi-addGrid' }, fields),
            h(
              'div',
              { className: 'dsi-addActions' },
              h(
                'button',
                { type: 'button', className: 'dsi-button', onClick: closeAdd, disabled: addBusy },
                t('addCancel'),
              ),
              h(
                'button',
                { type: 'submit', className: 'dsi-button', disabled: addBusy },
                addBusy ? t('adding') : t(kind === 'bundle' ? 'addInstall' : 'addSave'),
              ),
            ),
          );
        }

        const toggleSelected = useCallback((key) => {
          setSelected((previous) => {
            const next = new Set(previous);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
          });
        }, []);

        const selectBox = (key, name) =>
          h('input', {
            type: 'checkbox',
            className: 'dsi-check',
            checked: selected.has(key),
            onChange: () => toggleSelected(key),
            'aria-label': t('pickFor', { name }),
          });

        const openAdd = useCallback((kind) => {
          setAddError(null);
          setAddForm({});
          setAddOpen(kind);
        }, []);

        const closeAdd = useCallback(() => {
          setAddOpen(null);
          setAddError(null);
        }, []);

        const toggleAdd = useCallback(
          (kind) => {
            if (addOpen === kind) closeAdd();
            else openAdd(kind);
          },
          [addOpen, closeAdd, openAdd],
        );

        const setField = useCallback((key, value) => {
          setAddForm((previous) => ({ ...previous, [key]: value }));
        }, []);

        const submitAdd = useCallback(async () => {
          if (addBusy || !addOpen) return;
          setAddBusy(true);
          setAddError(null);
          try {
            const kind = addOpen;
            let payload;
            if (kind === 'skill') {
              const link = typeof addForm.url === 'string' ? addForm.url.trim() : '';
              payload = link
                ? { kind, url: link }
                : {
                    kind,
                    name: addForm.name,
                    description: addForm.description,
                    whenToUse: addForm.whenToUse,
                    body: addForm.body,
                  };
            } else if (kind === 'mcp') {
              payload = {
                kind,
                name: addForm.name,
                transport: addForm.transport ?? 'stdio',
                command: addForm.command,
                args: addForm.args,
                env: addForm.env,
                cwd: addForm.cwd,
                url: addForm.url,
                headers: addForm.headers,
                token: addForm.token,
                tokenEnv: addForm.tokenEnv,
              };
            } else {
              payload = { kind: 'bundle', spec: addForm.spec };
            }
            const res = await fetch('/dsh-inventory/add', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });
            const body = await res.json().catch(() => null);
            if (!res.ok || !body || body.ok !== true) {
              throw new Error((body && body.error) || `HTTP ${res.status}`);
            }
            const name = body.name || body.bundle || body.target || addForm.name || addForm.spec;
            const msgKey = kind === 'skill' ? 'addDoneSkill' : kind === 'mcp' ? 'addDoneMcp' : 'addDoneBundle';
            let note = t(msgKey, { name });
            if (kind === 'bundle' && body.application === 'restart-required') note += ' ' + t('addRestartHint');
            setActionError(null);
            setActionNote(note);
            setAddOpen(null);
            setAddForm({});
            await load();
          } catch (cause) {
            setAddError(cause && cause.message ? cause.message : String(cause));
          } finally {
            setAddBusy(false);
          }
        }, [addBusy, addOpen, addForm, load, t]);

        const skills = data?.skills?.items ?? EMPTY;
        const mcpItems = data?.mcp?.items ?? EMPTY;
        const bundles = data?.plugins?.bundles ?? EMPTY;
        const tools = data?.tools?.items ?? EMPTY;
        const hasPendingMcp = mcpItems.some((server) => {
          const state = server && server.status ? server.status.state : undefined;
          return state === 'connecting' || state === 'reconnecting';
        });
        useEffect(() => {
          if (!hasPendingMcp) return undefined;
          const timer = setInterval(() => {
            void load(true);
          }, 2000);
          return () => clearInterval(timer);
        }, [hasPendingMcp, load]);
        const missingSkills = skills.filter((item) => !item.summary);
        const missingTools = tools.filter((item) => !item.summary);
        const missingBundles = bundles.filter((item) => !item.summary);
        const selectionEntries = useMemo(() => {
          const entries = [];
          for (const skill of skills) {
            if (!selected.has('skill:' + skill.name)) continue;
            entries.push({
              key: 'skill:' + skill.name,
              line: skill.invocation?.userInvocable ? '/' + skill.name : '- ' + t('kindSkill', { name: skill.name }),
            });
          }
          for (const tool of tools) {
            if (!selected.has('tool:' + tool.name)) continue;
            entries.push({ key: 'tool:' + tool.name, line: '- ' + t('kindTool', { name: tool.name }) });
          }
          for (const server of mcpItems) {
            if (!selected.has('mcp:' + server.name)) continue;
            entries.push({ key: 'mcp:' + server.name, line: '- ' + t('kindMcp', { name: server.name }) });
          }
          for (const bundle of bundles) {
            if (!selected.has('bundle:' + bundle.name)) continue;
            entries.push({
              key: 'bundle:' + bundle.name,
              line: '- ' + t('kindPlugin', { name: bundle.title || bundle.name }),
            });
          }
          return entries;
        }, [skills, tools, mcpItems, bundles, selected, t]);
        const useSelected = useCallback(() => {
          if (selectionEntries.length === 0) return;
          const prompt =
            t('promptMultiHeader') +
            '\n' +
            selectionEntries.map((entry) => entry.line).join('\n') +
            '\n\n' +
            t('promptMultiTask');
          useItem(prompt);
        }, [selectionEntries, t, useItem]);
        const loading = status === 'loading';
        const needle = query.trim().toLowerCase();

        const filteredSkills = useMemo(() => {
          if (!needle) return skills;
          return skills.filter((skill) =>
            matchAny(
              [
                skill.name,
                skill.description,
                skill.whenToUse,
                skill.summary,
                skill.source,
                skill.source ? sourceLabel(t, skill.source) : '',
                skill.provider,
              ],
              needle,
            ),
          );
        }, [skills, needle, t]);

        const filteredMcp = useMemo(() => {
          if (!needle) return mcpItems;
          return mcpItems.filter((server) => {
            const view = mcpView(server.status, t);
            return matchAny([server.name, view.label, view.detail], needle);
          });
        }, [mcpItems, needle, t]);

        const filteredBundles = useMemo(() => {
          if (!needle) return bundles;
          return bundles.filter((bundle) =>
            matchAny(
              [
                bundle.title,
                bundle.name,
                bundle.description,
                bundle.summary,
                bundle.version,
                bundle.source,
                bundle.official ? t('official') : '',
                ...(bundle.rows || []).flatMap((row) => [row.title, row.moduleName, row.rowId]),
              ],
              needle,
            ),
          );
        }, [bundles, needle, t]);

        const filteredTools = useMemo(() => {
          if (!needle) return tools;
          return tools.filter((tool) =>
            matchAny(
              [
                tool.name,
                tool.description,
                tool.summary,
                tool.bundleTitle,
                tool.packageName,
                tool.official ? t('official') : '',
              ],
              needle,
            ),
          );
        }, [tools, needle, t]);

        const header = h(
          'div',
          { className: 'dsi-head' },
          h(
            'div',
            { className: 'dsi-headText' },
            h('h2', { className: 'dsi-title' }, t('title')),
            h('p', { className: 'dsi-sub' }, t('subtitle')),
          ),
          data
            ? h(
                'div',
                { className: 'dsi-headActions' },
                h(
                  'span',
                  { className: 'dsi-updated' },
                  t('updatedAt', { time: formatTime(data.generatedAt, currentLanguage(localeService)) }),
                ),
                h(
                  'button',
                  { type: 'button', className: 'dsi-button', onClick: () => void load(), disabled: loading },
                  loading ? t('refreshing') : t('refresh'),
                ),
              )
            : null,
        );

        const tabs = [
          { id: 'skills', label: t('tabSkills'), count: skills.length },
          { id: 'tools', label: t('tabTools'), count: tools.length },
          { id: 'mcp', label: t('tabMcp'), count: mcpItems.length },
          { id: 'plugins', label: t('tabPlugins'), count: bundles.length },
        ];
        function onTabKeyDown(event, index) {
          let next = null;
          if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
          else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
          else if (event.key === 'Home') next = 0;
          else if (event.key === 'End') next = tabs.length - 1;
          if (next === null) return;
          event.preventDefault();
          const target = tabs[next];
          switchTab(target.id);
          const node = tabRefs.current[target.id];
          if (node && typeof node.focus === 'function') node.focus();
        }

        const stats = h(
          'div',
          { className: 'dsi-stats', role: 'tablist', 'aria-label': t('tabsLabel') },
          tabs.map((def, index) =>
            h(
              'button',
              {
                key: def.id,
                id: 'dsi-tab-' + def.id,
                type: 'button',
                role: 'tab',
                'aria-selected': tab === def.id,
                'aria-controls': 'dsi-panel-' + def.id,
                tabIndex: tab === def.id ? 0 : -1,
                'data-active': tab === def.id ? 'true' : 'false',
                className: 'dsi-stat',
                ref: (node) => {
                  tabRefs.current[def.id] = node;
                },
                onClick: () => switchTab(def.id),
                onKeyDown: (event) => onTabKeyDown(event, index),
              },
              h('span', { className: 'dsi-statValue' }, String(def.count)),
              h('span', { className: 'dsi-statLabel' }, def.label),
            ),
          ),
        );

        function skillsPanel() {
          const section = data?.skills ?? {};
          const children = [
            h(
              'div',
              { className: 'dsi-toolbar', key: 'toolbar' },
              h('input', {
                className: 'dsi-search',
                type: 'search',
                value: query,
                onChange: (event) => setQuery(event.target.value),
                placeholder: t('searchSkills'),
                'aria-label': t('searchSkills'),
              }),
              h(
                'div',
                { className: 'dsi-toolbarRow' },
                data?.cwd ? h('p', { className: 'dsi-note' }, t('skillsScope', { cwd: data.cwd })) : null,
                addToggle('skill'),
              ),
            ),
            summaryRow(missingSkills, 'skill', null),
            addOpen === 'skill' ? addPanel('skill') : null,
          ];
          if (section.error) children.push(h('div', { key: 'error' }, errorBox(t('errorTitle'), sectionErrorText(t, section))));
          if (skills.length === 0) {
            if (!section.error) {
              children.push(h('div', { key: 'empty' }, emptyState(t('emptySkillsTitle'), t('emptySkillsText'))));
            }
          } else if (filteredSkills.length === 0) {
            children.push(h('div', { key: 'nomatch' }, emptyState(t('noMatch')), ));
          } else {
            children.push(
              h(
                'ul',
                { className: 'dsi-list', key: 'list' },
                filteredSkills.map((skill, index) => {
                  const id = 'skill:' + skill.name;
                  const open = expanded.has(id);
                  const detailId = 'dsi-skill-detail-' + index;
                  const hasDetail = !!(skill.whenToUse || skill.path || skill.provider);
                  return h(
                    'li',
                    { className: 'dsi-item', key: skill.name },
                    h(
                      'div',
                      { className: 'dsi-itemRow' },
                      selectBox('skill:' + skill.name, skill.name),
                      h(
                        'div',
                        { className: 'dsi-itemBody' },
                        h(
                          'div',
                          { className: 'dsi-itemHead' },
                          h('span', { className: 'dsi-name' }, skill.name),
                          skill.source ? badge(sourceLabel(t, skill.source), 'muted') : null,
                          skill.invocation?.modelInvocable
                            ? badge(t('badgeModel'), 'ok')
                            : skill.invocation?.userInvocable
                              ? badge(t('badgeManual'), 'muted')
                              : badge(t('badgeNone'), 'warn'),
                        ),
                        skill.summary || skill.description
                          ? h('p', { className: 'dsi-desc' }, skill.summary || skill.description)
                          : null,
                      ),
                      h(
                        'div',
                        { className: 'dsi-itemSide' },
                        useButton(
                          skill.name,
                          skill.invocation?.userInvocable
                            ? '/' + skill.name + ' 帮我完成下面的任务：\n'
                            : t('promptSkillManual', { name: skill.name }),
                        ),
                      ),
                    ),
                    hasDetail
                      ? h(
                          'button',
                          {
                            type: 'button',
                            className: 'dsi-disclosure',
                            'aria-expanded': open,
                            'aria-controls': open ? detailId : undefined,
                            'aria-label': open
                              ? t('collapseFor', { name: skill.name })
                              : t('detailsFor', { name: skill.name }),
                            onClick: () => toggle(id),
                          },
                          open ? t('collapse') : t('details'),
                        )
                      : null,
                    open && hasDetail
                      ? h(
                          'div',
                          { className: 'dsi-detail', id: detailId },
                          skill.whenToUse
                            ? h(
                                'div',
                                null,
                                h('div', { className: 'dsi-detailLabel' }, t('whenToUse')),
                                h('p', { className: 'dsi-detailText' }, skill.whenToUse),
                              )
                            : null,
                          skill.provider
                            ? h('div', { className: 'dsi-mono' }, t('provider') + ' · ' + skill.provider)
                            : null,
                          skill.path
                            ? h(
                                'div',
                                { className: 'dsi-pathRow' },
                                h('span', { className: 'dsi-mono' }, skill.path),
                                h(CopyButton, { key: 'copy', path: skill.path }),
                              )
                            : null,
                        )
                      : null,
                  );
                }),
              ),
            );
          }
          return h(
            'div',
            {
              className: 'dsi-panel',
              id: 'dsi-panel-skills',
              role: 'tabpanel',
              'aria-labelledby': 'dsi-tab-skills',
            },
            children,
          );
        }

        function mcpPanel() {
          const section = data?.mcp ?? {};
          const children = [];
          if (section.available === false || (!section.items?.length && section.error)) {
            children.push(
              h(
                'div',
                { key: 'unavailable' },
                errorBox(t('mcpUnavailable'), sectionErrorText(t, section) || t('unknown')),
              ),
            );
            return h(
              'div',
              { className: 'dsi-panel', id: 'dsi-panel-mcp', role: 'tabpanel', 'aria-labelledby': 'dsi-tab-mcp' },
              children,
            );
          }
          children.push(
            h(
              'div',
              { className: 'dsi-toolbar', key: 'toolbar' },
              h('input', {
                className: 'dsi-search',
                type: 'search',
                value: query,
                onChange: (event) => setQuery(event.target.value),
                placeholder: t('searchMcp'),
                'aria-label': t('searchMcp'),
              }),
              h('div', { className: 'dsi-toolbarRow' }, addToggle('mcp')),
            ),
          );
          if (addOpen === 'mcp') children.push(addPanel('mcp'));
          if (section.error) children.push(h('div', { key: 'error' }, errorBox(t('errorTitle'), sectionErrorText(t, section))));
          if (mcpItems.length === 0) {
            if (!section.error) {
              children.push(h('div', { key: 'empty' }, emptyState(t('emptyMcpTitle'), t('emptyMcpText'))));
            }
          } else if (filteredMcp.length === 0) {
            children.push(h('div', { key: 'nomatch' }, emptyState(t('noMatch'))));
          } else {
            children.push(
              h(
                'ul',
                { className: 'dsi-list', key: 'list' },
                filteredMcp.map((server) => {
                  const view = mcpView(server.status, t);
                  return h(
                    'li',
                    { className: 'dsi-item', key: server.name },
                    h(
                      'div',
                      { className: 'dsi-itemRow' },
                      selectBox('mcp:' + server.name, server.name),
                      h(
                        'div',
                        { className: 'dsi-itemBody' },
                        h(
                          'div',
                          { className: 'dsi-itemHead' },
                          h('span', { className: 'dsi-dot', 'data-tone': view.tone, 'aria-hidden': true }),
                          h('span', { className: 'dsi-name' }, server.name),
                          badge(view.label, view.tone),
                          badge(server.configured ? t('mcpConfigured') : t('mcpRegistered'), 'muted'),
                        ),
                        view.detail ? h('p', { className: 'dsi-desc' }, view.detail) : null,
                      ),
                      h(
                        'div',
                        { className: 'dsi-itemSide' },
                        useButton(server.name, t('promptMcp', { name: server.name })),
                      ),
                    ),
                  );
                }),
              ),
            );
          }
          return h(
            'div',
            { className: 'dsi-panel', id: 'dsi-panel-mcp', role: 'tabpanel', 'aria-labelledby': 'dsi-tab-mcp' },
            children,
          );
        }

        function pluginsPanel() {
          const section = data?.plugins ?? {};
          const children = [];
          if (section.available === false) {
            children.push(
              h(
                'div',
                { key: 'unavailable' },
                errorBox(t('errorTitle'), sectionErrorText(t, section) || t('errorTitle')),
              ),
            );
            return h(
              'div',
              { className: 'dsi-panel', id: 'dsi-panel-plugins', role: 'tabpanel', 'aria-labelledby': 'dsi-tab-plugins' },
              children,
            );
          }
          children.push(
            h(
              'div',
              { className: 'dsi-toolbar', key: 'toolbar' },
              h('input', {
                className: 'dsi-search',
                type: 'search',
                value: query,
                onChange: (event) => setQuery(event.target.value),
                placeholder: t('searchPlugins'),
                'aria-label': t('searchPlugins'),
              }),
              h(
                'div',
                { className: 'dsi-toolbarRow' },
                h(
                  'p',
                  { className: 'dsi-note' },
                  t('pluginsSummary', { count: bundles.length, entries: section.entryCount ?? 0 }),
                ),
                addToggle('bundle'),
              ),
            ),
            summaryRow(missingBundles, 'bundle', null),
            addOpen === 'bundle' ? addPanel('bundle') : null,
          );
          if (section.error) children.push(h('div', { key: 'error' }, errorBox(t('errorTitle'), sectionErrorText(t, section))));
          if (bundles.length === 0) {
            if (!section.error) {
              children.push(
                h('div', { key: 'empty' }, emptyState(t('emptyPluginsTitle'), t('emptyPluginsText'))),
              );
            }
          } else if (filteredBundles.length === 0) {
            children.push(h('div', { key: 'nomatch' }, emptyState(t('noMatch'))));
          } else {
            children.push(
              h(
                'ul',
                { className: 'dsi-list', key: 'list' },
                filteredBundles.map((bundle, index) => {
                  const id = 'plugin:' + bundle.name;
                  const open = expanded.has(id);
                  const detailId = 'dsi-plugin-detail-' + index;
                  const tone = bundle.error ? 'error' : bundle.enabled ? 'ok' : 'muted';
                  const statusText = bundle.error
                    ? t('bundleError')
                    : bundle.enabled
                      ? t('bundleEnabled')
                      : t('bundleDisabled');
                  const rows = bundle.rows || [];
                  return h(
                    'li',
                    { className: 'dsi-item', key: bundle.name },
                    h(
                      'div',
                      { className: 'dsi-itemRow' },
                      selectBox('bundle:' + bundle.name, bundle.title || bundle.name),
                      h(
                        'div',
                        { className: 'dsi-itemBody' },
                        h(
                          'div',
                          { className: 'dsi-itemHead' },
                          h('span', { className: 'dsi-name' }, bundle.title || bundle.name),
                          bundle.version ? badge('v' + bundle.version, 'muted') : null,
                          bundle.official ? badge(t('official'), 'ok') : null,
                          badge(statusText, tone),
                          rows.length > 0 ? badge(t('bundleRows', { count: rows.length }), 'muted') : null,
                        ),
                        bundle.title && bundle.title !== bundle.name
                          ? h('p', { className: 'dsi-mono' }, bundle.name)
                          : null,
                        bundle.summary || bundle.description
                          ? h('p', { className: 'dsi-desc' }, bundle.summary || bundle.description)
                          : null,
                      ),
                      h(
                        'div',
                        { className: 'dsi-itemSide' },
                        useButton(
                          bundle.title || bundle.name,
                          t('promptPlugin', { name: bundle.title || bundle.name }),
                        ),
                      ),
                    ),
                    bundle.error ? h('p', { className: 'dsi-inlineError', role: 'alert' }, bundle.error) : null,
                    rows.length > 0
                      ? h(
                          'button',
                          {
                            type: 'button',
                            className: 'dsi-disclosure',
                            'aria-expanded': open,
                            'aria-controls': open ? detailId : undefined,
                            'aria-label': open
                              ? t('collapseFor', { name: bundle.title || bundle.name })
                              : t('detailsFor', { name: bundle.title || bundle.name }),
                            onClick: () => toggle(id),
                          },
                          open ? t('collapse') : t('details'),
                        )
                      : null,
                    open && rows.length > 0
                      ? h(
                          'div',
                          { className: 'dsi-detail', id: detailId },
                          bundle.source
                            ? h('div', { className: 'dsi-mono' }, t('source') + ' · ' + bundle.source)
                            : null,
                          rows.map((row, rowIndex) =>
                            h(
                              'div',
                              { className: 'dsi-mono', key: row.rowId || row.moduleName || String(rowIndex) },
                              rowLine(row),
                            ),
                          ),
                        )
                      : null,
                  );
                }),
              ),
            );
          }
          return h(
            'div',
            { className: 'dsi-panel', id: 'dsi-panel-plugins', role: 'tabpanel', 'aria-labelledby': 'dsi-tab-plugins' },
            children,
          );
        }

        function toolsPanel() {
          const section = data?.tools ?? {};
          const children = [];
          if (section.available === false) {
            children.push(
              h(
                'div',
                { key: 'unavailable' },
                errorBox(t('errorTitle'), sectionErrorText(t, section) || t('errorTitle')),
              ),
            );
            return h(
              'div',
              { className: 'dsi-panel', id: 'dsi-panel-tools', role: 'tabpanel', 'aria-labelledby': 'dsi-tab-tools' },
              children,
            );
          }
          children.push(
            h(
              'div',
              { className: 'dsi-toolbar', key: 'toolbar' },
              h('input', {
                className: 'dsi-search',
                type: 'search',
                value: query,
                onChange: (event) => setQuery(event.target.value),
                placeholder: t('searchTools'),
                'aria-label': t('searchTools'),
              }),
              h('p', { className: 'dsi-note' }, t('toolsSummary', { count: tools.length })),
            ),
            summaryRow(missingTools, 'tool', null),
          );
          if (section.error) {
            children.push(h('div', { key: 'error' }, errorBox(t('errorTitle'), sectionErrorText(t, section))));
          }
          if (tools.length === 0) {
            if (!section.error) {
              children.push(h('div', { key: 'empty' }, emptyState(t('emptyToolsTitle'), t('emptyToolsText'))));
            }
          } else if (filteredTools.length === 0) {
            children.push(h('div', { key: 'nomatch' }, emptyState(t('noMatch'))));
          } else {
            children.push(
              h(
                'ul',
                { className: 'dsi-list', key: 'list' },
                filteredTools.map((tool) => {
                  const text = tool.summary || tool.description;
                  return h(
                    'li',
                    { className: 'dsi-item', key: tool.name },
                    h(
                      'div',
                      { className: 'dsi-itemRow' },
                      selectBox('tool:' + tool.name, tool.name),
                      h(
                        'div',
                        { className: 'dsi-itemBody' },
                        h(
                          'div',
                          { className: 'dsi-itemHead' },
                          h('span', { className: 'dsi-name' }, tool.name),
                          tool.bundleTitle ? badge(tool.bundleTitle, 'muted') : null,
                          tool.summarySource === 'official' ? badge(t('summaryOfficial'), 'ok') : null,
                          tool.summarySource === 'cache' ? badge(t('summaryCache'), 'muted') : null,
                          tool.summarySource === 'text' ? badge(t('summaryText'), 'muted') : null,
                        ),
                        text ? h('p', { className: 'dsi-desc' }, text) : null,
                      ),
                      h(
                        'div',
                        { className: 'dsi-itemSide' },
                        useButton(tool.name, t('promptTool', { name: tool.name })),
                      ),
                    ),
                  );
                }),
              ),
            );
          }
          return h(
            'div',
            { className: 'dsi-panel', id: 'dsi-panel-tools', role: 'tabpanel', 'aria-labelledby': 'dsi-tab-tools' },
            children,
          );
        }

        const selectionBar =
          selectionEntries.length > 0
            ? h(
                'div',
                {
                  className: 'dsi-selectBar',
                  role: 'region',
                  'aria-label': t('selectedCount', { count: selectionEntries.length }),
                },
                h('span', { className: 'dsi-note', role: 'status' }, t('selectedCount', { count: selectionEntries.length })),
                h(
                  'div',
                  { className: 'dsi-actionGroup' },
                  h('button', { type: 'button', className: 'dsi-button', onClick: useSelected }, t('useSelected', { count: selectionEntries.length })),
                  h('button', { type: 'button', className: 'dsi-button', onClick: () => setSelected(new Set()) }, t('clearSelected')),
                ),
              )
            : null;

        let body;
        if (!data) {
          if (loading) {
            body = h(
              'div',
              { className: 'dsi-loading', role: 'status' },
              h('span', { className: 'dsi-spinner', 'aria-hidden': true }),
              t('loading'),
            );
          } else if (error) {
            body = h(
              'div',
              { className: 'dsi-panel' },
              errorBox(t('loadFailed'), error),
              h(
                'button',
                { type: 'button', className: 'dsi-button', onClick: () => void load() },
                t('retry'),
              ),
            );
          }
        } else {
          body = h(
            'div',
            { className: 'dsi-root' },
            header,
            stats,
            selectionBar,
            actionError
              ? errorBox(t('actionFailedTitle'), actionError)
              : error
                ? errorBox(t('actionFailed'), error)
                : null,
            actionNote ? h('p', { className: 'dsi-note', role: 'status' }, actionNote) : null,
            tab === 'skills' ? skillsPanel() : tab === 'tools' ? toolsPanel() : tab === 'mcp' ? mcpPanel() : pluginsPanel(),
            h('p', { className: 'dsi-note' }, t('footer')),
          );
        }

        if (data) return body;
        return h('div', { className: 'dsi-root' }, header, body);
      }

      ctx.effect(() => installStyles(), 'dsh-inventory: styles');

      ctx.slots.inject('settings.section', () =>
        ctx.slots.register(
          {
            name: 'settings.section',
            id: 'dsh-inventory',
            order: 5,
            label: () => t('nav'),
            locale: localeService && typeof localeService.bind === 'function' ? NS : undefined,
          },
          InventoryPage,
        ),
      );
    }

    return {
      name: 'dsh-inventory-client',
      inject: ['slots', 'locale'],
      apply,
    };
  },
});
