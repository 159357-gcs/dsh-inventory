/**
 * dsh-inventory — host half.
 *
 * Exposes:
 *  - GET  /dsh-inventory/snapshot   read-only snapshot of skills, tools,
 *                                   MCP servers and installed plugin bundles
 *  - POST /dsh-inventory/summarize  batch Chinese one-liners for entries that
 *                                   have no Chinese description (cached on disk)
 *  - POST /dsh-inventory/add        add a skill, MCP server or plugin bundle
 *                                   to this profile
 */

import { access, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const name = 'dsh-inventory';
export const inject = ['webServer'];

const ROUTE = '/dsh-inventory/snapshot';
const SUMMARIZE_ROUTE = '/dsh-inventory/summarize';
const ADD_ROUTE = '/dsh-inventory/add';
const CACHE_FILE = fileURLToPath(new URL('./data/summaries.json', import.meta.url));
const MAX_SUMMARIZE_ITEMS = 40;
const MAX_SOURCE_CHARS = 420;
const MAX_SUMMARY_CHARS = 400;

const CJK = /[\u3400-\u9fff]/;
const EFFORT_ORDER = ['off', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'];

function errorText(error) {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}

function oneLine(text, max) {
  if (typeof text !== 'string') return '';
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max)}…` : flat;
}

function hasCjk(text) {
  return typeof text === 'string' && CJK.test(text);
}

function resolveLocalized(value, fallback) {
  if (typeof value === 'string' && value) return value;
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const picked =
      value.zh ?? value['zh-CN'] ?? value.en ?? Object.values(value).find((item) => typeof item === 'string');
    if (typeof picked === 'string' && picked) return picked;
  }
  return fallback;
}

function managementErrorText(error) {
  if (!error) return null;
  if (typeof error === 'string') return error;
  if (typeof error.message === 'string') return error.message;
  if (typeof error.code === 'string') return error.code;
  return errorText(error);
}

/* ------------------------------------------------------------------ */
/* summary cache                                                       */
/* ------------------------------------------------------------------ */

let cache = null;

async function loadCache() {
  if (cache) return cache;
  try {
    const raw = await readFile(CACHE_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    cache = parsed && typeof parsed.items === 'object' && parsed.items ? parsed.items : {};
  } catch {
    cache = {};
  }
  return cache;
}

async function writeCache() {
  if (!cache) return;
  try {
    await mkdir(dirname(CACHE_FILE), { recursive: true });
    const payload = { version: 1, updatedAt: Date.now(), items: cache };
    await writeFile(CACHE_FILE, JSON.stringify(payload, null, 2), 'utf8');
  } catch (error) {
    // Caching is best effort: a read-only disk must not break the page.
    if (typeof console !== 'undefined') console.error('dsh-inventory: failed to write summary cache', errorText(error));
  }
}

function summaryFromCacheOrText(itemsCache, key, text) {
  const hit = itemsCache[key];
  if (hit && typeof hit.zh === 'string' && hit.zh) return { summary: hit.zh, summarySource: 'cache' };
  const flat = oneLine(text, MAX_SUMMARY_CHARS);
  if (hasCjk(flat)) return { summary: flat, summarySource: 'text' };
  return { summary: null, summarySource: null };
}

/* ------------------------------------------------------------------ */
/* official Chinese tool catalog (tool-catalog.zh.md)                  */
/* ------------------------------------------------------------------ */

let catalogPromise = null;

function loadCatalog() {
  if (!catalogPromise) catalogPromise = readCatalog();
  return catalogPromise;
}

async function readCatalog() {
  const byTool = new Map();
  const add = (toolName, entry) => {
    const list = byTool.get(toolName);
    if (!list) {
      byTool.set(toolName, [entry]);
    } else if (!list.some((item) => item.packageName === entry.packageName && item.zh === entry.zh)) {
      list.push(entry);
    }
  };
  const candidates = [];
  const pushCandidate = (path) => {
    if (path && !candidates.includes(path)) candidates.push(path);
  };
  if (process.env.DSH_INSTALL_DIR) pushCandidate(join(process.env.DSH_INSTALL_DIR, 'docs', 'tool-catalog.zh.md'));
  if (process.env.DSH_HOME) {
    pushCandidate(join(process.env.DSH_HOME, 'runtime', 'node_modules', '@deepseek-ai', 'dsh', 'docs', 'tool-catalog.zh.md'));
  }
  if (process.argv[1]) pushCandidate(join(dirname(dirname(process.argv[1])), 'docs', 'tool-catalog.zh.md'));
  pushCandidate(fileURLToPath(new URL('./data/tool-catalog.zh.md', import.meta.url)));
  let markdown = null;
  for (const candidate of candidates) {
    try {
      markdown = await readFile(candidate, 'utf8');
      break;
    } catch {
      // Try the next candidate.
    }
  }
  if (!markdown) return { byTool };
  const lines = markdown.split(/\r?\n/);
  let pkg = null;
  let tool = null;
  let desc = [];
  let inFence = false;
  let inMapping = false;
  const flush = () => {
    if (tool && pkg) {
      const zh = oneLine(desc.join(' '), MAX_SUMMARY_CHARS);
      if (zh) add(tool, { packageName: pkg, zh });
    }
    desc = [];
  };
  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const h2 = line.match(/^##\s+`([^`]+)`\s*$/);
    if (h2) {
      flush();
      tool = null;
      pkg = h2[1];
      inMapping = false;
      continue;
    }
    if (/^##\s/.test(line)) {
      flush();
      tool = null;
      pkg = null;
      inMapping = /^##\s+工具包映射\s*$/.test(line);
      continue;
    }
    const h3 = line.match(/^###\s+`([^`]+)`\s*$/);
    if (h3) {
      flush();
      tool = h3[1];
      continue;
    }
    if (inMapping && line.startsWith('|')) {
      const cells = line.split('|').map((cell) => cell.trim());
      if (cells.length >= 3 && !/^:?-{2,}/.test(cells[1])) {
        const pkgCell = cells[1];
        const toolsCell = cells[2] ?? '';
        const pkgNames = [...pkgCell.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
        const toolNames = [...toolsCell.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
        const packageName = pkgNames[0] ?? (/^[\w@][\w@/.\-]+$/.test(pkgCell) ? pkgCell : null);
        if (packageName && toolNames.length > 0) {
          for (const toolName of toolNames) add(toolName, { packageName, zh: '' });
        }
      }
      continue;
    }
    if (tool) {
      if (line.startsWith('来源：') || line.startsWith('来源:')) continue;
      if (line) desc.push(line);
    }
  }
  flush();
  return { byTool };
}

function pickCatalogEntry(byTool, toolName, installedPackages) {
  const list = byTool.get(toolName);
  if (!list || list.length === 0) return null;
  const withZh = list.filter((item) => item.zh);
  return (
    withZh.find((item) => installedPackages.has(item.packageName)) ??
    withZh[0] ??
    list.find((item) => installedPackages.has(item.packageName)) ??
    list[0]
  );
}

/* ------------------------------------------------------------------ */
/* collectors                                                          */
/* ------------------------------------------------------------------ */

function bundleView(bundle) {
  return {
    name: bundle.name,
    title: resolveLocalized(bundle?.meta?.title, bundle.name),
    version: typeof bundle.version === 'string' ? bundle.version : null,
    installed: !!bundle.installed,
    enabled: !!bundle.enabled,
    official: !!bundle.official,
    availability: typeof bundle.availability === 'string' ? bundle.availability : null,
    description: resolveLocalized(bundle?.meta?.description, bundle.description ?? null),
    source: typeof bundle.source === 'string' ? bundle.source : null,
    rows: Array.isArray(bundle.rows)
      ? bundle.rows.map((row) => ({
          rowId: typeof row.rowId === 'string' ? row.rowId : null,
          moduleName: typeof row.moduleName === 'string' ? row.moduleName : null,
          entryId: typeof row.entryId === 'string' ? row.entryId : null,
          title: resolveLocalized(row?.meta?.title, null),
        }))
      : [],
    overrides: Array.isArray(bundle.overrides) ? bundle.overrides.filter((item) => typeof item === 'string') : [],
    error: managementErrorText(bundle.error),
    summary: null,
    summarySource: null,
  };
}

function skillView(skill) {
  return {
    name: skill.name,
    description: skill.description ?? '',
    whenToUse: skill.whenToUse ?? null,
    invocation: {
      modelInvocable: !!skill.invocation?.modelInvocable,
      userInvocable: !!skill.invocation?.userInvocable,
    },
    source: typeof skill.source === 'string' ? skill.source : null,
    provider: typeof skill.provider === 'string' ? skill.provider : null,
    path: typeof skill.path === 'string' ? skill.path : null,
    summary: null,
    summarySource: null,
  };
}

/**
 * Skills and tool visibility live in an agent's scope layer. Without a live
 * scope, read the global layer.
 */
function liveAgents(ctx, sessionId) {
  const agents = ctx.get?.('agents') ?? ctx.agents;
  if (typeof agents?.list !== 'function') return [];
  let all;
  try {
    all = agents.list();
  } catch {
    return [];
  }
  if (!Array.isArray(all)) return [];
  if (sessionId && typeof agents.get === 'function') {
    try {
      const match = agents.get(sessionId);
      if (match && all.includes(match)) return [match];
    } catch {
      // Fall through to the remaining live agents.
    }
  }
  return all;
}

async function collectSkills(ctx, cwd, sessionId) {
  const section = { items: [], scopeCount: 0, error: null, errorCode: null };
  const service = ctx.get?.('skills') ?? ctx.skills;
  if (typeof service?.list !== 'function') {
    section.error = 'skills service is not available in this profile';
    section.errorCode = 'skills-unavailable';
    return section;
  }
  const alive = liveAgents(ctx, sessionId);
  const scopes = alive.length > 0 ? alive.slice(0, 8) : [undefined];
  section.scopeCount = alive.length > 0 ? scopes.length : 0;
  const errors = [];
  const merged = new Map();
  for (const scope of scopes) {
    try {
      const list = await service.list({ ...(cwd ? { cwd } : {}), ...(scope ? { scope } : {}) });
      for (const skill of Array.isArray(list) ? list : []) {
        if (!merged.has(skill.name)) merged.set(skill.name, skillView(skill));
      }
    } catch (error) {
      errors.push(errorText(error));
    }
  }
  section.items = [...merged.values()].sort((a, b) => a.name.localeCompare(b.name));
  if (errors.length > 0 && merged.size === 0) section.error = errors[0];
  return section;
}

function collectMcp(ctx) {
  const section = { available: false, items: [], error: null, errorCode: null };
  const service = ctx.get?.('mcpManager') ?? ctx.mcpManager;
  if (typeof service?.list !== 'function') {
    section.error = 'MCP manager is not available in this profile';
    section.errorCode = 'mcp-unavailable';
    return section;
  }
  section.available = true;
  try {
    section.items = service.list().map((server) => ({
      name: server.name,
      configured: !!server.configured,
      status: server.status ?? null,
    }));
  } catch (error) {
    section.error = errorText(error);
  }
  return section;
}

async function collectTools(ctx, sessionId) {
  const section = { available: false, items: [], error: null, errorCode: null };
  const service = ctx.get?.('tools') ?? ctx.tools;
  if (typeof service?.definitions !== 'function') {
    section.available = false;
    section.error = 'tools service is not available in this profile';
    section.errorCode = 'tools-unavailable';
    return section;
  }
  section.available = true;
  const alive = liveAgents(ctx, sessionId);
  const scopes = alive.length > 0 ? alive.slice(0, 8) : [undefined];
  const errors = [];
  const merged = new Map();
  for (const scope of scopes) {
    try {
      const list = scope ? service.definitions(scope) : service.definitions();
      for (const def of Array.isArray(list) ? list : []) {
        if (!def || typeof def.name !== 'string' || merged.has(def.name)) continue;
        merged.set(def.name, {
          name: def.name,
          description: typeof def.description === 'string' ? def.description : '',
        });
      }
    } catch (error) {
      errors.push(errorText(error));
    }
  }
  if (merged.size === 0 && alive.length > 0) {
    try {
      const list = service.definitions();
      for (const def of Array.isArray(list) ? list : []) {
        if (!def || typeof def.name !== 'string' || merged.has(def.name)) continue;
        merged.set(def.name, {
          name: def.name,
          description: typeof def.description === 'string' ? def.description : '',
        });
      }
    } catch (error) {
      errors.push(errorText(error));
    }
  }
  section.items = [...merged.values()].sort((a, b) => a.name.localeCompare(b.name));
  if (errors.length > 0 && merged.size === 0) section.error = errors[0];
  return section;
}

async function collectPlugins(ctx) {
  const section = { available: false, bundles: [], entryCount: 0, error: null, errorCode: null };
  const manager = ctx.get?.('pluginManager') ?? ctx.pluginManager;
  if (typeof manager?.listBundles !== 'function') {
    section.error = 'Plugin manager is not available in this profile';
    section.errorCode = 'plugins-unavailable';
    return section;
  }
  section.available = true;
  try {
    const bundles = await manager.listBundles();
    section.bundles = (Array.isArray(bundles) ? bundles : [])
      .filter((bundle) => bundle.installed || bundle.enabled)
      .map(bundleView)
      .sort((a, b) => {
        if (a.enabled !== b.enabled) return a.enabled ? -1 : 1;
        return a.title.localeCompare(b.title);
      });
  } catch (error) {
    section.error = errorText(error);
  }
  try {
    if (typeof manager.listPlugins === 'function') {
      const entries = await manager.listPlugins();
      section.entryCount = Array.isArray(entries) ? entries.length : 0;
    }
  } catch {
    // An optional summary field; a failure here must not hide the bundle list.
  }
  return section;
}

/* ------------------------------------------------------------------ */
/* snapshot                                                            */
/* ------------------------------------------------------------------ */

async function collect(ctx, cwd, sessionId) {
  const [itemsCache, catalog, skills, plugins, tools] = await Promise.all([
    loadCache(),
    loadCatalog(),
    collectSkills(ctx, cwd, sessionId),
    collectPlugins(ctx),
    collectTools(ctx, sessionId),
  ]);

  const installedPackages = new Set();
  const bundleByModule = new Map();
  for (const bundle of plugins.bundles) {
    for (const row of bundle.rows) {
      if (!row.moduleName) continue;
      const baseName = row.moduleName.replace(/\/tools?$/, '');
      for (const name of baseName === row.moduleName ? [row.moduleName] : [row.moduleName, baseName]) {
        installedPackages.add(name);
        if (!bundleByModule.has(name)) bundleByModule.set(name, bundle);
      }
    }
  }

  for (const skill of skills.items) {
    const picked = summaryFromCacheOrText(itemsCache, `skill:${skill.name}`, skill.description);
    skill.summary = picked.summary;
    skill.summarySource = picked.summarySource;
  }

  for (const bundle of plugins.bundles) {
    const picked = summaryFromCacheOrText(itemsCache, `bundle:${bundle.name}`, bundle.description ?? '');
    bundle.summary = picked.summary;
    bundle.summarySource = picked.summarySource;
  }

  tools.items = tools.items.map((tool) => {
    const entry = pickCatalogEntry(catalog.byTool, tool.name, installedPackages);
    const packageName = entry?.packageName ?? null;
    const official = entry?.zh ? oneLine(entry.zh, MAX_SUMMARY_CHARS) : null;
    let summary;
    let summarySource;
    if (official) {
      summary = official;
      summarySource = 'official';
    } else {
      const picked = summaryFromCacheOrText(itemsCache, `tool:${tool.name}`, tool.description);
      summary = picked.summary;
      summarySource = picked.summarySource;
    }
    const bundle = packageName ? bundleByModule.get(packageName) ?? null : null;
    return {
      ...tool,
      packageName,
      bundleName: bundle?.name ?? null,
      bundleTitle: bundle?.title ?? null,
      summary,
      summarySource,
    };
  });

  return {
    ok: true,
    generatedAt: Date.now(),
    cwd: cwd ?? null,
    skills,
    mcp: collectMcp(ctx),
    tools,
    plugins,
  };
}

/* ------------------------------------------------------------------ */
/* LLM summarization                                                   */
/* ------------------------------------------------------------------ */

function describeItem(snapshot, kind, key) {
  const sep = key.indexOf(':');
  const name = key.slice(sep + 1);
  if (kind === 'skill') {
    const item = snapshot.skills.items.find((entry) => entry.name === name);
    if (!item) return null;
    return { key, kind, name: item.name, description: oneLine(item.description, MAX_SOURCE_CHARS), whenToUse: oneLine(item.whenToUse ?? '', MAX_SOURCE_CHARS) };
  }
  if (kind === 'bundle') {
    const item = snapshot.plugins.bundles.find((entry) => entry.name === name);
    if (!item) return null;
    return { key, kind, name: item.name, title: item.title, description: oneLine(item.description ?? '', MAX_SOURCE_CHARS) };
  }
  if (kind === 'tool') {
    const item = snapshot.tools.items.find((entry) => entry.name === name);
    if (!item) return null;
    return { key, kind, name: item.name, packageName: item.packageName ?? null, description: oneLine(item.description, MAX_SOURCE_CHARS) };
  }
  return null;
}

function summaryPresent(snapshot, kind, key) {
  const sep = key.indexOf(':');
  const name = key.slice(sep + 1);
  if (kind === 'skill') {
    const item = snapshot.skills.items.find((entry) => entry.name === name);
    return !!(item && item.summary);
  }
  if (kind === 'bundle') {
    const item = snapshot.plugins.bundles.find((entry) => entry.name === name);
    return !!(item && item.summary);
  }
  if (kind === 'tool') {
    const item = snapshot.tools.items.find((entry) => entry.name === name);
    return !!(item && item.summary);
  }
  return false;
}

async function pickLowEffort(llm, provider, model) {
  if (!provider || !model || typeof llm.resolveModelInfo !== 'function') return undefined;
  try {
    const info = await llm.resolveModelInfo(provider, model);
    const efforts = Array.isArray(info?.reasoning?.efforts) ? info.reasoning.efforts : [];
    const ranked = efforts
      .map((effort, index) => ({
        id: effort?.id,
        index,
        rank: EFFORT_ORDER.indexOf(effort?.id),
      }))
      .filter((effort) => typeof effort.id === 'string')
      .sort((a, b) => (a.rank < 0 ? 99 : a.rank) - (b.rank < 0 ? 99 : b.rank) || a.index - b.index);
    return ranked.length > 0 ? ranked[0].id : undefined;
  } catch {
    return undefined;
  }
}

async function resolveModel(ctx, llm) {
  const service = ctx.get?.('agentDefaultModel') ?? ctx.agentDefaultModel;
  let selection = null;
  try {
    selection = service?.currentSelection?.() ?? null;
  } catch {
    selection = null;
  }
  let provider = typeof selection?.provider === 'string' ? selection.provider : null;
  let model = typeof selection?.model === 'string' ? selection.model : null;
  if (!provider || !model) {
    try {
      const providers = typeof llm.listProviders === 'function' ? llm.listProviders() : [];
      const first = Array.isArray(providers) ? providers.find((item) => item && typeof item.id === 'string') : null;
      if (first) {
        provider = provider || first.id;
        if (!model && typeof llm.listModels === 'function') {
          const models = await llm.listModels(provider);
          const picked = Array.isArray(models) ? models.find((item) => item && typeof item.id === 'string') : null;
          model = picked?.id ?? null;
        }
      }
    } catch {
      // Fall through to the explicit error below.
    }
  }
  if (!provider || !model) throw new Error('没有可用的默认模型（agentDefaultModel 未选中模型）');
  return { provider, model, reasoningEffort: await pickLowEffort(llm, provider, model) };
}

const SUMMARY_SYSTEM_PROMPT = [
  '你在帮用户整理 DeepSeek Harness（DSH）里安装的技能（skill）、插件包（plugin bundle）和工具（tool）。',
  '用户不太懂这些英文条目，需要每个条目一句简短中文说明：它是什么、能用来做什么 / 什么时候用。',
  '严格只输出一个 JSON 数组，不要输出 Markdown 代码围栏或任何额外文字。',
  '数组元素格式：{"key":"<给定 key 原样>","zh":"<不超过 50 字的中文说明>"}。',
  '必须为输入里的每一个 key 输出一条；不要编造输入里没有的功能；不确定就基于名字和描述概括。',
  '语言自然、简洁，不要重复条目名称本身。',
].join('\n');

async function generateSummaries(ctx, llm, entries) {
  const { provider, model, reasoningEffort } = await resolveModel(ctx, llm);
  const request = entries.map((entry) => ({
    key: entry.key,
    kind: entry.kind,
    name: entry.name,
    ...(entry.title ? { title: entry.title } : {}),
    ...(entry.whenToUse ? { whenToUse: entry.whenToUse } : {}),
    ...(entry.packageName ? { packageName: entry.packageName } : {}),
    description: entry.description,
  }));
  const maxTokens = Math.min(2400, 220 + entries.length * 70);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90000);
  let text = '';
  try {
    const stream = llm.stream({
      provider,
      model,
      ...(reasoningEffort ? { reasoningEffort } : {}),
      system: SUMMARY_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: [{ type: 'text', text: `请为以下条目各写一句中文说明：\n${JSON.stringify(request, null, 1)}` }],
        },
      ],
      maxTokens,
      signal: controller.signal,
    });
    for await (const chunk of stream) {
      if (chunk && chunk.type === 'text-delta' && typeof chunk.text === 'string') text += chunk.text;
    }
  } finally {
    clearTimeout(timer);
  }
  if (!text.trim()) throw new Error('模型没有返回内容');
  return parseSummaryResponse(text, entries);
}

function parseSummaryResponse(text, entries) {
  const requested = new Map(entries.map((entry) => [entry.key, entry]));
  const result = new Map();
  const clean = String(text ?? '').replace(/```[a-zA-Z]*/g, '').trim();
  let data = null;
  try {
    data = JSON.parse(clean);
  } catch {
    const start = clean.indexOf('[');
    const end = clean.lastIndexOf(']');
    if (start >= 0 && end > start) {
      try {
        data = JSON.parse(clean.slice(start, end + 1));
      } catch {
        data = null;
      }
    }
    if (!data) {
      const objStart = clean.indexOf('{');
      const objEnd = clean.lastIndexOf('}');
      if (objStart >= 0 && objEnd > objStart) {
        try {
          const parsed = JSON.parse(clean.slice(objStart, objEnd + 1));
          if (Array.isArray(parsed)) data = parsed;
          else if (parsed && typeof parsed === 'object') {
            data = Object.entries(parsed).map(([key, value]) => ({
              key,
              zh: typeof value === 'string' ? value : value?.zh,
            }));
          }
        } catch {
          data = null;
        }
      }
    }
  }
  if (Array.isArray(data)) {
    for (const entry of data) {
      if (!entry || typeof entry.key !== 'string' || !requested.has(entry.key) || typeof entry.zh !== 'string') continue;
      const zh = oneLine(entry.zh, MAX_SUMMARY_CHARS);
      if (zh) result.set(entry.key, zh);
    }
  }
  if (result.size === 0) {
    for (const line of clean.split(/\r?\n/)) {
      const match = line.match(/^\s*(?:[-*\d.)]+\s*)?[`"]?([a-z]+:[^\s`"]+)[`"]?\s*[:：]\s*(.+)$/);
      if (!match || !requested.has(match[1])) continue;
      const zh = oneLine(match[2], MAX_SUMMARY_CHARS);
      if (zh) result.set(match[1], zh);
    }
  }
  if (result.size === 0 && entries.length === 1 && clean) {
    result.set(entries[0].key, oneLine(clean, MAX_SUMMARY_CHARS));
  }
  return result;
}

async function summarize(ctx, keys, cwd, sessionId) {
  const itemsCache = await loadCache();
  const available = ctx.get?.('llm') ?? ctx.llm;
  if (!available || typeof available.stream !== 'function') throw new Error('LLM 服务不可用（llm service is not available）');
  const snapshot = await collect(ctx, cwd, sessionId);
  const pending = [];
  const skipped = [];
  for (const key of keys) {
    if (typeof key !== 'string') continue;
    const sep = key.indexOf(':');
    if (sep <= 0) continue;
    const kind = key.slice(0, sep);
    if (kind !== 'skill' && kind !== 'bundle' && kind !== 'tool') continue;
    if (summaryPresent(snapshot, kind, key)) {
      skipped.push(key);
      continue;
    }
    const description = describeItem(snapshot, kind, key);
    if (!description) continue;
    pending.push(description);
    if (pending.length >= MAX_SUMMARIZE_ITEMS) break;
  }
  if (pending.length === 0) return { ok: true, generated: {}, skipped, pending: 0 };
  const generated = await generateSummaries(ctx, available, pending);
  const out = {};
  const now = Date.now();
  for (const entry of pending) {
    const zh = generated.get(entry.key);
    if (!zh) continue;
    itemsCache[entry.key] = { zh, at: now };
    out[entry.key] = zh;
  }
  if (Object.keys(out).length > 0) await writeCache();
  return { ok: true, generated: out, skipped, pending: pending.length };
}

/* ------------------------------------------------------------------ */
/* add (skill / mcp / bundle)                                          */
/* ------------------------------------------------------------------ */

const SKILL_NAME_RULE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MCP_NAME_RULE = /^[A-Za-z0-9_-]{1,32}$/;
const SKILL_DEFAULT_BODY = '# {name}\n\n在这里写这个技能的使用步骤、约束和示例。\n';
const SKILL_DOWNLOAD_MAX_FILES = 40;
const SKILL_DOWNLOAD_MAX_FILE_BYTES = 512 * 1024;
const SKILL_DOWNLOAD_MAX_BYTES = 6 * 1024 * 1024;
const GITHUB_API = 'https://api.github.com';

function resolveDshHome() {
  if (process.env.DSH_HOME) return process.env.DSH_HOME;
  return join(homedir(), '.dsh');
}

function requireText(value, label, max) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`请填写${label}`);
  const text = value.trim();
  if (text.length > max) throw new Error(`${label}太长了（最多 ${max} 个字符）`);
  return text;
}

function optionalText(value, label, max) {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (!text) return undefined;
  if (text.length > max) throw new Error(`${label}太长了（最多 ${max} 个字符）`);
  return text;
}

function parseLines(value) {
  const source = Array.isArray(value) ? value : typeof value === 'string' ? value.split(/\r?\n/) : [];
  return source.map((line) => String(line ?? '').trim()).filter(Boolean);
}

function parseAssignments(value, label, separator) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const out = {};
    for (const [key, item] of Object.entries(value)) {
      if (typeof key !== 'string' || !key.trim()) continue;
      out[key.trim()] = String(item ?? '');
    }
    return out;
  }
  const out = {};
  const sample = separator === '=' ? 'KEY=VALUE' : 'Name: value';
  for (const line of parseLines(value)) {
    const index = line.indexOf(separator);
    if (index <= 0) throw new Error(`${label}格式不对，每行写「${sample}」`);
    const key = line.slice(0, index).trim();
    const val = line.slice(index + 1).trim();
    if (!key) throw new Error(`${label}格式不对，每行写「${sample}」`);
    out[key] = val;
  }
  return out;
}

function parseFrontmatter(content) {
  const text = typeof content === 'string' ? content : '';
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  if (!match) return null;
  const fields = {};
  let blockKey = null;
  let blockLines = [];
  const flush = () => {
    if (!blockKey) return;
    fields[blockKey] = blockLines.join('\n').replace(/\s+/g, ' ').trim();
    blockKey = null;
    blockLines = [];
  };
  for (const rawLine of match[1].split(/\r?\n/)) {
    if (/^\s+\S/.test(rawLine)) {
      if (blockKey) blockLines.push(rawLine.trim());
      continue;
    }
    flush();
    const index = rawLine.indexOf(':');
    if (index <= 0) continue;
    const key = rawLine.slice(0, index).trim();
    let value = rawLine.slice(index + 1).trim();
    if (/^[|>][+-]?$/.test(value)) {
      blockKey = key;
      blockLines = [];
      continue;
    }
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      try {
        value = JSON.parse(value);
      } catch {
        value = value.slice(1, -1);
      }
    }
    fields[key] = value;
  }
  flush();
  return fields;
}

function parseGithubUrl(url) {
  if (url.hostname !== 'github.com' && url.hostname !== 'www.github.com') return null;
  const parts = url.pathname.split('/').filter(Boolean);
  if (parts.length < 2) return null;
  const owner = parts[0];
  let repo = parts[1];
  if (repo.endsWith('.git')) repo = repo.slice(0, -4);
  const rest = parts.slice(2);
  if (rest.length === 0) return { owner, repo, kind: 'repo', ref: '', path: '' };
  const kind = rest[0];
  if (kind !== 'blob' && kind !== 'raw' && kind !== 'tree') return null;
  const rawRef = rest[1];
  const rawPath = rest.slice(2).join('/');
  if (!rawRef) return null;
  const decode = (value) => {
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  };
  const ref = decode(rawRef);
  const path = rawPath
    .split('/')
    .filter(Boolean)
    .map(decode)
    .join('/');
  if (kind === 'tree') return { owner, repo, kind: 'dir', ref, path };
  return { owner, repo, kind: 'file', ref, path };
}

async function fetchText(url, maxBytes = SKILL_DOWNLOAD_MAX_FILE_BYTES) {
  let response;
  try {
    response = await fetch(url, {
      redirect: 'follow',
      headers: { 'User-Agent': 'dsh-inventory' },
      signal: AbortSignal.timeout(20000),
    });
  } catch (error) {
    throw new Error(`下载失败：${errorText(error)}`);
  }
  if (!response.ok) throw new Error(`下载失败：HTTP ${response.status}`);
  const declared = Number(response.headers.get('content-length') || 0);
  if (declared > maxBytes) throw new Error('文件太大了，没法当作 Skill 下载');
  const text = await response.text();
  if (text.length > maxBytes) throw new Error('文件太大了，没法当作 Skill 下载');
  return text;
}

async function githubJson(url) {
  let response;
  try {
    response = await fetch(url, {
      redirect: 'follow',
      headers: { 'User-Agent': 'dsh-inventory', Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(20000),
    });
  } catch (error) {
    throw new Error(`访问 GitHub 失败：${errorText(error)}`);
  }
  if (!response.ok) throw new Error(`访问 GitHub 失败：HTTP ${response.status}（可能触发了限流）`);
  return response.json();
}

async function githubContents(owner, repo, path, ref) {
  const encoded = path
    ? path
        .split('/')
        .map((item) => encodeURIComponent(item))
        .join('/')
    : '';
  return githubJson(
    `${GITHUB_API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encoded}?ref=${encodeURIComponent(ref)}`,
  );
}

async function githubFileText(owner, repo, ref, path) {
  const entry = await githubContents(owner, repo, path, ref);
  if (!entry || entry.type !== 'file') throw new Error(`GitHub 上找不到文件：${path}`);
  if (entry.size > SKILL_DOWNLOAD_MAX_FILE_BYTES) throw new Error(`文件太大了：${path}`);
  if (typeof entry.content === 'string' && entry.content) {
    return Buffer.from(entry.content, entry.encoding === 'base64' ? 'base64' : 'utf8').toString('utf8');
  }
  if (typeof entry.sha === 'string' && entry.sha) {
    const blob = await githubJson(
      `${GITHUB_API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/blobs/${entry.sha}`,
    );
    if (typeof blob?.content === 'string') {
      return Buffer.from(blob.content, blob.encoding === 'base64' ? 'base64' : 'utf8').toString('utf8');
    }
  }
  throw new Error(`读不到 GitHub 文件内容：${path}`);
}

async function downloadGithubDir(owner, repo, ref, path) {
  const files = [];
  let totalBytes = 0;
  const walk = async (apiPath) => {
    const listing = await githubContents(owner, repo, apiPath, ref);
    const items = Array.isArray(listing) ? listing : [listing];
    for (const item of items) {
      if (!item || typeof item !== 'object' || typeof item.name !== 'string') continue;
      if (item.name === '.' || item.name === '..' || /[\\/]/.test(item.name)) continue;
      const nextPath = apiPath ? `${apiPath}/${item.name}` : item.name;
      if (item.type === 'dir') {
        await walk(nextPath);
        continue;
      }
      if (item.type !== 'file') continue;
      if (files.length >= SKILL_DOWNLOAD_MAX_FILES) {
        throw new Error(`这个目录里文件太多了（最多 ${SKILL_DOWNLOAD_MAX_FILES} 个）`);
      }
      let content;
      if (typeof item.content === 'string' && item.content) {
        content = Buffer.from(item.content, item.encoding === 'base64' ? 'base64' : 'utf8').toString('utf8');
      } else {
        content = await githubFileText(owner, repo, ref, nextPath);
      }
      totalBytes += content.length;
      if (totalBytes > SKILL_DOWNLOAD_MAX_BYTES) throw new Error('这个目录里内容太大了（最多 6MB）');
      const relativePath = path ? nextPath.slice(path.length + 1) : nextPath;
      files.push({ relativePath, content });
    }
  };
  await walk(path);
  return files;
}

async function addSkillFromUrl(body) {
  const link = requireText(body?.url, 'Skill 链接', 4096);
  let url;
  try {
    url = new URL(link);
  } catch {
    throw new Error('Skill 链接格式不对，需要 http:// 或 https:// 开头');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('Skill 链接需要以 http:// 或 https:// 开头');
  }
  let files = [];
  const github = parseGithubUrl(url);
  if (github) {
    if (github.kind === 'file') {
      if (!github.path) throw new Error('这个 GitHub 链接里没有文件路径');
      files = [
        {
          relativePath: 'SKILL.md',
          content: await githubFileText(github.owner, github.repo, github.ref, github.path),
        },
      ];
    } else if (github.kind === 'dir') {
      files = await downloadGithubDir(github.owner, github.repo, github.ref, github.path);
      if (!files.some((item) => item.relativePath === 'SKILL.md')) {
        throw new Error('这个目录里没找到 SKILL.md（要在目录根下）');
      }
    } else {
      const info = await githubJson(
        `${GITHUB_API}/repos/${encodeURIComponent(github.owner)}/${encodeURIComponent(github.repo)}`,
      );
      const ref = typeof info?.default_branch === 'string' && info.default_branch ? info.default_branch : 'main';
      const rootEntries = await githubContents(github.owner, github.repo, '', ref);
      const hasRootSkill =
        Array.isArray(rootEntries) && rootEntries.some((item) => item?.name === 'SKILL.md' && item?.type === 'file');
      if (hasRootSkill) {
        files = [
          {
            relativePath: 'SKILL.md',
            content: await githubFileText(github.owner, github.repo, ref, 'SKILL.md'),
          },
        ];
      } else {
        const tree = await githubJson(
          `${GITHUB_API}/repos/${encodeURIComponent(github.owner)}/${encodeURIComponent(github.repo)}/git/trees/${encodeURIComponent(ref)}?recursive=1`,
        );
        const candidates = Array.isArray(tree?.tree)
          ? tree.tree.filter(
              (item) => item?.type === 'blob' && typeof item.path === 'string' && /(^|\/)SKILL\.md$/.test(item.path),
            )
          : [];
        if (candidates.length === 0) throw new Error('这个仓库里没找到 SKILL.md');
        if (candidates.length > 1) {
          const sample = candidates
            .slice(0, 5)
            .map((item) => item.path.replace(/\/?SKILL\.md$/, ''))
            .join('、');
          throw new Error(
            `这个仓库里有 ${candidates.length} 个 Skill（${sample}），请换成具体目录链接，例如 ${link.replace(/\/$/, '')}/tree/${ref}/${candidates[0].path.replace(/\/?SKILL\.md$/, '')}`,
          );
        }
        const path = candidates[0].path;
        const dir = path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '';
        files = await downloadGithubDir(github.owner, github.repo, ref, dir);
      }
    }
  } else {
    const content = await fetchText(url.toString());
    const trimmed = content.trimStart().toLowerCase();
    if (trimmed.startsWith('<!doctype html') || trimmed.startsWith('<html')) {
      throw new Error('这个链接打开是网页，不是 SKILL.md；请填 raw 的 .md 链接，或 GitHub 仓库/目录链接');
    }
    files = [{ relativePath: 'SKILL.md', content }];
  }
  const mainFile = files.find((item) => item.relativePath === 'SKILL.md');
  if (!mainFile) throw new Error('这个链接里没找到 SKILL.md');
  const frontmatter = parseFrontmatter(mainFile.content);
  if (!frontmatter) throw new Error('SKILL.md 开头需要有 --- frontmatter，里面写 name 和 description');
  const name = typeof frontmatter.name === 'string' ? frontmatter.name.trim() : '';
  if (!name) throw new Error('SKILL.md 的 frontmatter 里缺少 name');
  if (!SKILL_NAME_RULE.test(name)) throw new Error('Skill 名称只能用小写字母、数字和连字符，例如 my-skill');
  const description = typeof frontmatter.description === 'string' ? frontmatter.description.trim() : '';
  if (!description) throw new Error('SKILL.md 的 frontmatter 里缺少 description');
  const directory = join(resolveDshHome(), 'skills', name);
  const file = join(directory, 'SKILL.md');
  let exists = false;
  try {
    await access(file);
    exists = true;
  } catch {
    // New skill.
  }
  if (exists && body?.overwrite !== true) throw new Error(`已存在同名 Skill：${name}`);
  if (exists) await rm(directory, { recursive: true, force: true });
  await mkdir(directory, { recursive: true });
  for (const item of files) {
    const segments = item.relativePath.split('/');
    if (segments.length === 0 || segments.some((seg) => !seg || seg === '.' || seg === '..')) {
      throw new Error('链接里的文件路径不安全');
    }
    const destination = join(directory, ...segments);
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, item.content, 'utf8');
  }
  return { kind: 'skill', name, path: file, source: link };
}

async function addSkill(body) {
  if (optionalText(body?.url, 'Skill 链接', 4096)) return addSkillFromUrl(body);
  const name = requireText(body?.name, 'Skill 名称', 64);
  if (!SKILL_NAME_RULE.test(name)) throw new Error('Skill 名称只能用小写字母、数字和连字符，例如 my-skill');
  const description = requireText(body?.description, 'Skill 描述', 1024);
  const whenToUse = optionalText(body?.whenToUse, '使用时机', 1024);
  const content = optionalText(body?.body, 'Skill 正文', 20000) ?? SKILL_DEFAULT_BODY.replace('{name}', name);
  const directory = join(resolveDshHome(), 'skills', name);
  const file = join(directory, 'SKILL.md');
  let exists = false;
  try {
    await access(file);
    exists = true;
  } catch {
    // New skill.
  }
  if (exists && body?.overwrite !== true) throw new Error(`已存在同名 Skill：${name}`);
  const lines = ['---', `name: ${name}`, `description: ${JSON.stringify(description)}`];
  if (whenToUse) lines.push(`whenToUse: ${JSON.stringify(whenToUse)}`);
  lines.push('---', '', content, '');
  await mkdir(directory, { recursive: true });
  await writeFile(file, lines.join('\n'), 'utf8');
  return { kind: 'skill', name, path: file };
}

function buildMcpEntry(body) {
  const name = requireText(body?.name, '服务器名称', 32);
  if (!MCP_NAME_RULE.test(name)) throw new Error('MCP 名称只能用字母、数字、下划线和连字符，最长 32 个字符');
  const transport =
    body?.transport === 'streamable-http' ? 'streamable-http' : body?.transport === 'stdio' ? 'stdio' : null;
  if (!transport) throw new Error('请选择传输方式：stdio 或 streamable-http');
  const entry = { transport, enabled: true };
  const token = optionalText(body?.token, 'Token', 4096);
  if (transport === 'stdio') {
    entry.command = requireText(body?.command, '启动命令', 512);
    const args = parseLines(body?.args);
    if (args.length > 0) entry.args = args;
    const env = parseAssignments(body?.env, '环境变量', '=');
    if (token) {
      const envName = optionalText(body?.tokenEnv, 'Token 环境变量名', 128) ?? 'TOKEN';
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(envName)) {
        throw new Error('Token 环境变量名只能包含字母、数字和下划线，且不能以数字开头');
      }
      if (Object.hasOwn(env, envName)) {
        throw new Error(`环境变量里已经有 ${envName}，删掉它再填 Token，或者直接把它写进环境变量`);
      }
      env[envName] = token;
    }
    if (Object.keys(env).length > 0) entry.env = env;
    const cwd = optionalText(body?.cwd, '工作目录', 1024);
    if (cwd) entry.cwd = cwd;
  } else {
    const url = requireText(body?.url, '服务器 URL', 2048);
    if (!/^https?:\/\//i.test(url)) throw new Error('服务器 URL 需要以 http:// 或 https:// 开头');
    entry.url = url;
    const headers = parseAssignments(body?.headers, '请求头', ':');
    if (token) {
      const clash = Object.keys(headers).find((key) => key.toLowerCase() === 'authorization');
      if (clash) throw new Error('请求头里已经有 Authorization，删掉它再填 Token，或者直接用请求头');
      headers.Authorization = `Bearer ${token}`;
    }
    if (Object.keys(headers).length > 0) entry.headers = headers;
  }
  return { name, transport, entry };
}

async function addMcp(ctx, body) {
  const { name, transport, entry } = buildMcpEntry(body);
  const editor = ctx.get?.('configEditor') ?? ctx.configEditor;
  if (!editor || typeof editor.edit !== 'function' || typeof editor.entries !== 'function') {
    throw new Error('配置编辑器（configEditor）不可用，无法写入 MCP 配置');
  }
  const entries = editor.entries();
  const target =
    entries.find((item) => item?.options?.name === '@deepseek-ai/dsh-mcp-manager') ??
    entries.find((item) => item?.options?.id === 'mcp-manager') ??
    entries.find(
      (item) => typeof item?.options?.name === 'string' && item.options.name.endsWith('dsh-mcp-manager'),
    );
  if (!target) throw new Error('找不到 mcp-manager 配置条目，无法写入 MCP 服务器');
  await editor.edit(target, (current, inherited) => {
    const base = current && typeof current === 'object' ? current : {};
    const layers = [inherited, current];
    const servers = {};
    for (const layer of layers) {
      if (!layer || typeof layer !== 'object') continue;
      const map = layer.servers;
      if (!map || typeof map !== 'object' || Array.isArray(map)) continue;
      Object.assign(servers, map);
    }
    if (Object.hasOwn(servers, name)) throw new Error(`已存在同名 MCP 服务器：${name}`);
    return { ...base, servers: { ...servers, [name]: entry } };
  });
  return { kind: 'mcp', name, transport };
}

function looksLikeLocalPath(spec) {
  return (
    spec.startsWith('.') ||
    spec.startsWith('/') ||
    spec.startsWith('\\\\') ||
    /^[A-Za-z]:[\\/]/.test(spec) ||
    spec.includes('\\')
  );
}

async function addBundle(ctx, body) {
  const spec = requireText(body?.spec, '插件包名或地址', 4096);
  if (/[\r\n\t]/.test(spec)) throw new Error('插件来源里不能有换行或制表符');
  if (looksLikeLocalPath(spec) && !isAbsolute(spec)) {
    throw new Error('本地路径请写绝对路径，例如 C:\\path\\to\\my-plugin');
  }
  const manager = ctx.get?.('pluginManager') ?? ctx.pluginManager;
  if (!manager || typeof manager.installBundle !== 'function') {
    throw new Error('插件管理器（pluginManager）不可用');
  }
  const result = await manager.installBundle(spec);
  if (!result || typeof result !== 'object') throw new Error('插件管理器没有返回结果');
  if (result.application === 'failed' || result.application === 'cancelled') {
    let detail = managementErrorText(result.error) || (result.application === 'cancelled' ? '安装已取消' : '安装失败');
    if (Array.isArray(result.pendingBuilds) && result.pendingBuilds.length > 0) {
      detail += `（待批准的构建脚本：${result.pendingBuilds.join('、')}）`;
    }
    throw new Error(detail);
  }
  return {
    kind: 'bundle',
    spec,
    target: typeof result.target === 'string' ? result.target : spec,
    bundle: typeof result.bundle === 'string' ? result.bundle : null,
    version: typeof result.version === 'string' ? result.version : null,
    application: typeof result.application === 'string' ? result.application : null,
    restartReason: typeof result.restartReason === 'string' ? result.restartReason : null,
    changed: !!result.changed,
  };
}

export { buildMcpEntry, parseFrontmatter, parseGithubUrl };

async function addInventory(ctx, body) {
  const kind = typeof body?.kind === 'string' ? body.kind : '';
  if (kind === 'skill') return addSkill(body);
  if (kind === 'mcp') return addMcp(ctx, body);
  if (kind === 'bundle') return addBundle(ctx, body);
  throw new Error('kind 必须是 skill、mcp 或 bundle');
}

/* ------------------------------------------------------------------ */
/* entry                                                               */
/* ------------------------------------------------------------------ */

async function readJson(req, limitBytes = 64 * 1024) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limitBytes) throw new Error('request body too large');
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : null;
}

export function apply(ctx) {
  ctx.effect(() => {
    const disposeSnapshot = ctx.webServer.register({
      kind: 'exact',
      path: ROUTE,
      handler: async (req, res) => {
        if (req.method !== 'GET') {
          res.statusCode = 405;
          res.setHeader('Allow', 'GET');
          res.end();
          return;
        }
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        try {
          const url = new URL(req.url ?? ROUTE, 'http://127.0.0.1');
          const cwd = url.searchParams.get('cwd') || undefined;
          const sessionId = url.searchParams.get('sessionId') || undefined;
          res.statusCode = 200;
          res.end(JSON.stringify(await collect(ctx, cwd, sessionId)));
        } catch (error) {
          res.statusCode = 500;
          res.end(JSON.stringify({ ok: false, error: errorText(error) }));
        }
      },
    });
    const disposeSummarize = ctx.webServer.register({
      kind: 'exact',
      path: SUMMARIZE_ROUTE,
      handler: async (req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Allow', 'POST');
          res.end();
          return;
        }
        try {
          const body = await readJson(req);
          const keys = Array.isArray(body?.keys) ? body.keys.filter((key) => typeof key === 'string') : [];
          if (keys.length === 0) {
            res.statusCode = 400;
            res.end(JSON.stringify({ ok: false, error: 'keys is required' }));
            return;
          }
          const cwd = typeof body?.cwd === 'string' && body.cwd ? body.cwd : undefined;
          const sessionId = typeof body?.sessionId === 'string' && body.sessionId ? body.sessionId : undefined;
          res.statusCode = 200;
          res.end(JSON.stringify(await summarize(ctx, keys, cwd, sessionId)));
        } catch (error) {
          res.statusCode = 500;
          res.end(JSON.stringify({ ok: false, error: errorText(error) }));
        }
      },
    });
    const disposeAdd = ctx.webServer.register({
      kind: 'exact',
      path: ADD_ROUTE,
      handler: async (req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Allow', 'POST');
          res.end();
          return;
        }
        try {
          const body = await readJson(req, 512 * 1024);
          const result = await addInventory(ctx, body);
          res.statusCode = 200;
          res.end(JSON.stringify({ ok: true, ...result }));
        } catch (error) {
          res.statusCode = 200;
          res.end(JSON.stringify({ ok: false, error: errorText(error) }));
        }
      },
    });
    return () => {
      disposeSnapshot();
      disposeSummarize();
      disposeAdd();
    };
  }, 'dsh-inventory: routes');
}
