// Built by scripts/build.mjs for DeepSeek Harness client-modules
window.__ModuleLoader__.load({
  id: "dsh-graceful-usage-panel",
  factory: (require) => {
    const __jsx_runtime__ = require("react/jsx-runtime");
    const __cache = {};
    const __defs = {
      1: function(require, exports, __jsx_runtime__, __mod) {
const NS = 'graceful-usage';
const zh = {
    'pill.counts': '{turns} 轮 {steps} 步',
    'pill.tps': '{tps} tok/s',
    'pill.tooltip': '{counts} · {tps}（点击查看详情）',
    'pill.tooltipCounts': '{counts}（点击查看详情）',
    'dialog.title': '优雅会话用量',
    'dialog.turnSection': '本轮明细 · 第 {turn} 轮',
    'dialog.sessionSection': '会话累计 · 共 {turns} 轮',
    'dialog.status.completed': '已完成',
    'dialog.status.running': '运行中',
    'dialog.status.stopped': '已停止',
    'dialog.status.error': '处理失败',
    'dialog.steps': '步数',
    'dialog.stepsValue': '{steps} 步',
    'dialog.stepsTotalValue': '{steps} 步（全会话）',
    'dialog.model': '模型',
    'dialog.totalTokens': '总 Token',
    'dialog.cacheHit': '缓存命中率',
    'dialog.input': '未缓存输入',
    'dialog.cacheRead': '缓存读取',
    'dialog.cacheWrite': '缓存写入',
    'dialog.output': '输出',
    'dialog.reasoning': '（含推理 {tokens}）',
    'dialog.llmTime': '模型用时',
    'dialog.toolTime': '工具用时',
    'dialog.ttft': '首 Token 平均（TTFT）',
    'dialog.speed': '输出速度（TPS）',
    'dialog.partialWindowNote': '当前为历史分页窗口，早期轮次的会话累计值由已加载记录近似还原，本轮明细始终精确。',
    'token.compactK': '{value}K',
    'token.compactM': '{value}M',
    'token.exact': '{count} tok',
    'duration.seconds': '{seconds} 秒',
    'duration.minutes': '{minutes} 分 {seconds} 秒',
    'duration.hours': '{hours} 小时 {minutes} 分 {seconds} 秒',
    'duration.milliseconds': '{milliseconds} ms',
    'duration.secondUnit': '秒',
    'duration.minuteUnit': '分 ',
    'duration.hourUnit': '小时 ',
    'number.groupSeparator': ',',
    'clock.md': '{m}/{d}',
    'clock.ymd': '{y}-{m}-{d}',
    'message.stopped': '已停止',
    'message.turnProcess.worked': '已完成',
    'message.turnProcess.took': '已完成，用时 ',
    'message.turnProcess.failed': '处理失败',
    'context.aria': '上下文已用 {percent}',
    'context.used': '上下文已用',
    'context.system': '系统提示词',
    'context.tools': '工具定义',
    'context.messages': '对话消息',
    'number.thousand': '{value}K',
    'number.million': '{value}M'
};
const en = {
    'pill.counts': '{turns} turns {steps} steps',
    'pill.tps': '{tps} tok/s',
    'pill.tooltip': '{counts} · {tps} (click for details)',
    'pill.tooltipCounts': '{counts} (click for details)',
    'dialog.title': 'Session Usage',
    'dialog.turnSection': 'This Turn · #{turn}',
    'dialog.sessionSection': 'Session Total · {turns} turns',
    'dialog.status.completed': 'Completed',
    'dialog.status.running': 'Running',
    'dialog.status.stopped': 'Stopped',
    'dialog.status.error': 'Failed',
    'dialog.steps': 'Steps',
    'dialog.stepsValue': '{steps}',
    'dialog.stepsTotalValue': '{steps} total',
    'dialog.model': 'Model',
    'dialog.totalTokens': 'Total tokens',
    'dialog.cacheHit': 'Cache hit',
    'dialog.input': 'Uncached input',
    'dialog.cacheRead': 'Cache read',
    'dialog.cacheWrite': 'Cache write',
    'dialog.output': 'Output',
    'dialog.reasoning': ' (reasoning {tokens})',
    'dialog.llmTime': 'Model time',
    'dialog.toolTime': 'Tool time',
    'dialog.ttft': 'Avg TTFT',
    'dialog.speed': 'Output speed (TPS)',
    'dialog.partialWindowNote': 'Earlier turns are currently unloaded; session totals for older rows are reconstructed from loaded turns while per-turn figures remain exact.',
    'token.compactK': '{value}K',
    'token.compactM': '{value}M',
    'token.exact': '{count} tok',
    'duration.seconds': '{seconds}s',
    'duration.minutes': '{minutes}m {seconds}s',
    'duration.hours': '{hours}h {minutes}m {seconds}s',
    'duration.milliseconds': '{milliseconds}ms',
    'duration.secondUnit': 's',
    'duration.minuteUnit': 'm ',
    'duration.hourUnit': 'h ',
    'number.groupSeparator': ',',
    'clock.md': '{m}/{d}',
    'clock.ymd': '{y}-{m}-{d}',
    'message.stopped': 'Stopped',
    'message.turnProcess.worked': 'Completed',
    'message.turnProcess.took': 'Completed in ',
    'message.turnProcess.failed': 'Failed',
    'context.aria': '{percent} of context used',
    'context.used': 'of context used',
    'context.system': 'System prompt',
    'context.tools': 'Tool definitions',
    'context.messages': 'Messages',
    'number.thousand': '{value}K',
    'number.million': '{value}M'
};
function formatCompactTokens(value, t) {
    const safe = Math.max(0, Number.isFinite(value) ? value : 0);
    const scaled = (candidate)=>candidate >= 100 ? String(Math.round(candidate)) : String(Math.round(candidate * 10) / 10);
    if (safe < 1_000) return String(Math.round(safe));
    if (safe < 1_000_000) return t('token.compactK', {
        value: scaled(safe / 1_000)
    });
    return t('token.compactM', {
        value: scaled(safe / 1_000_000)
    });
}
function formatExactTokens(value, t) {
    const safe = Math.max(0, Math.round(Number.isFinite(value) ? value : 0));
    const digits = String(safe);
    const groups = [];
    for(let end = digits.length; end > 0; end -= 3){
        groups.unshift(digits.slice(Math.max(0, end - 3), end));
    }
    return t('token.exact', {
        count: groups.join(t('number.groupSeparator'))
    });
}
function formatTokenCount(value, t) {
    const safe = Math.max(0, Math.round(Number.isFinite(value) ? value : 0));
    const digits = String(safe);
    const groups = [];
    for(let end = digits.length; end > 0; end -= 3){
        groups.unshift(digits.slice(Math.max(0, end - 3), end));
    }
    return groups.join(t('number.groupSeparator'));
}
function formatCacheHitPercent(cacheReadTokens, promptTokens, decimalPlaces = 0) {
    if (!Number.isFinite(cacheReadTokens) || !Number.isFinite(promptTokens) || promptTokens <= 0) {
        return null;
    }
    const clamped = Math.max(0, Math.min(cacheReadTokens, promptTokens));
    const missed = promptTokens - clamped;
    if (missed === 0) return '100';
    const factor = decimalPlaces === 0 ? 100 : 1000;
    const rounded = Math.floor(clamped * factor / promptTokens);
    if (rounded < factor) {
        if (decimalPlaces === 0) return String(rounded);
        const whole = Math.floor(rounded / 10);
        const tenths = rounded % 10;
        return tenths === 0 ? String(whole) : `${whole}.${tenths}`;
    }
    const pct = clamped / promptTokens * 100;
    return pct.toFixed(2).replace(/\.?0+$/, '');
}
function formatTps(decodeTokens, decodeMs) {
    if (!Number.isFinite(decodeTokens) || !Number.isFinite(decodeMs) || decodeTokens <= 0 || decodeMs <= 0) {
        return null;
    }
    const raw = decodeTokens / (decodeMs / 1000);
    if (!Number.isFinite(raw) || raw <= 0) return null;
    if (raw >= 100) return Math.round(raw);
    return Math.round(raw * 10) / 10;
}
function formatDuration(ms, t) {
    const safe = Math.max(0, Number.isFinite(ms) ? ms : 0);
    const s = safe / 1000;
    if (s < 60) {
        const rounded = Math.round(s * 10) / 10;
        return t('duration.seconds', {
            seconds: rounded
        });
    }
    const whole = Math.round(s);
    const hours = Math.floor(whole / 3600);
    const minutes = Math.floor(whole % 3600 / 60);
    const seconds = whole % 60;
    if (hours > 0) {
        return t('duration.hours', {
            hours,
            minutes,
            seconds
        });
    }
    return t('duration.minutes', {
        minutes,
        seconds
    });
}
function formatRunDurationParts(ms, t) {
    const totalSeconds = Math.max(1, Math.floor(Math.max(0, ms) / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor(totalSeconds % 3600 / 60);
    const seconds = totalSeconds % 60;
    const parts = [];
    if (hours > 0) {
        parts.push({
            text: String(hours),
            numeric: true
        });
        parts.push({
            text: t('duration.hourUnit'),
            numeric: false
        });
    }
    if (hours > 0 || minutes > 0) {
        parts.push({
            text: String(minutes),
            numeric: true
        });
        parts.push({
            text: t('duration.minuteUnit'),
            numeric: false
        });
    }
    parts.push({
        text: String(seconds),
        numeric: true
    });
    parts.push({
        text: t('duration.secondUnit'),
        numeric: false
    });
    return parts;
}
function formatMessageClock(time, t) {
    if (typeof time !== 'number' || !Number.isFinite(time) || time <= 0) return null;
    const date = new Date(time);
    if (Number.isNaN(date.getTime())) return null;
    const now = new Date();
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    const sameDay = date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate();
    if (sameDay) return `${hh}:${mm}`;
    const month = date.getMonth() + 1;
    const day = date.getDate();
    if (date.getFullYear() === now.getFullYear()) {
        return `${t('clock.md', {
            m: month,
            d: day
        })} ${hh}:${mm}`;
    }
    return `${t('clock.ymd', {
        y: date.getFullYear(),
        m: month,
        d: day
    })} ${hh}:${mm}`;
}
function extractAssistantText(blocks) {
    if (!Array.isArray(blocks)) return '';
    const parts = [];
    for (const block of blocks){
        if (block && block.kind === 'text' && typeof block.text === 'string' && block.text.trim() !== '') {
            parts.push(block.text);
        }
    }
    return parts.join('\n\n');
}


//# sourceURL=format.ts
exports.NS = NS;
exports.zh = zh;
exports.en = en;
exports.formatCompactTokens = formatCompactTokens;
exports.formatExactTokens = formatExactTokens;
exports.formatTokenCount = formatTokenCount;
exports.formatCacheHitPercent = formatCacheHitPercent;
exports.formatTps = formatTps;
exports.formatDuration = formatDuration;
exports.formatRunDurationParts = formatRunDurationParts;
exports.formatMessageClock = formatMessageClock;
exports.extractAssistantText = extractAssistantText;

},
      2: function(require, exports, __jsx_runtime__, __mod) {
const STORAGE_PREFIX = 'dsh-graceful-usage-v1:';
const MAX_PERSISTED_TURNS = 120;
function emptyTokenBuckets() {
    return {
        uncachedInputTokens: 0,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
        outputTokens: 0,
        reasoningTokens: 0,
        hasCacheRead: false,
        hasCacheWrite: false,
        hasReasoning: false,
        hasAnyTokens: false
    };
}
function emptyTimingBuckets() {
    return {
        llmMs: 0,
        toolMs: 0,
        ttftMs: 0,
        ttftSteps: 0,
        decodeMs: 0,
        decodeTokens: 0
    };
}
function totalTokensOf(tokens) {
    return tokens.uncachedInputTokens + tokens.cacheReadTokens + tokens.cacheWriteTokens + tokens.outputTokens;
}
function promptTokensOf(tokens) {
    return tokens.uncachedInputTokens + tokens.cacheReadTokens + tokens.cacheWriteTokens;
}
function nonNegFinite(value) {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0;
}
function cloneTokens(src) {
    return {
        uncachedInputTokens: src.uncachedInputTokens,
        cacheReadTokens: src.cacheReadTokens,
        cacheWriteTokens: src.cacheWriteTokens,
        outputTokens: src.outputTokens,
        reasoningTokens: src.reasoningTokens,
        hasCacheRead: src.hasCacheRead,
        hasCacheWrite: src.hasCacheWrite,
        hasReasoning: src.hasReasoning,
        hasAnyTokens: src.hasAnyTokens
    };
}
function cloneTiming(src) {
    return {
        llmMs: src.llmMs,
        toolMs: src.toolMs,
        ttftMs: src.ttftMs,
        ttftSteps: src.ttftSteps,
        decodeMs: src.decodeMs,
        decodeTokens: src.decodeTokens
    };
}
function addTokens(target, delta) {
    target.uncachedInputTokens += delta.uncachedInputTokens;
    target.cacheReadTokens += delta.cacheReadTokens;
    target.cacheWriteTokens += delta.cacheWriteTokens;
    target.outputTokens += delta.outputTokens;
    target.reasoningTokens += delta.reasoningTokens;
    if (delta.hasCacheRead) target.hasCacheRead = true;
    if (delta.hasCacheWrite) target.hasCacheWrite = true;
    if (delta.hasReasoning) target.hasReasoning = true;
    if (delta.hasAnyTokens) target.hasAnyTokens = true;
}
function subTokens(base, delta) {
    const uncachedInputTokens = Math.max(0, base.uncachedInputTokens - delta.uncachedInputTokens);
    const cacheReadTokens = Math.max(0, base.cacheReadTokens - delta.cacheReadTokens);
    const cacheWriteTokens = Math.max(0, base.cacheWriteTokens - delta.cacheWriteTokens);
    const outputTokens = Math.max(0, base.outputTokens - delta.outputTokens);
    const reasoningTokens = Math.max(0, base.reasoningTokens - delta.reasoningTokens);
    const sum = uncachedInputTokens + cacheReadTokens + cacheWriteTokens + outputTokens;
    return {
        uncachedInputTokens,
        cacheReadTokens,
        cacheWriteTokens,
        outputTokens,
        reasoningTokens,
        hasCacheRead: base.hasCacheRead && cacheReadTokens > 0,
        hasCacheWrite: base.hasCacheWrite && cacheWriteTokens > 0,
        hasReasoning: base.hasReasoning && reasoningTokens > 0,
        hasAnyTokens: sum > 0
    };
}
function addTiming(target, delta) {
    target.llmMs += delta.llmMs;
    target.toolMs += delta.toolMs;
    target.ttftMs += delta.ttftMs;
    target.ttftSteps += delta.ttftSteps;
    target.decodeMs += delta.decodeMs;
    target.decodeTokens += delta.decodeTokens;
}
function subTiming(base, delta) {
    const ttftSteps = Math.max(0, base.ttftSteps - delta.ttftSteps);
    return {
        llmMs: Math.max(0, base.llmMs - delta.llmMs),
        toolMs: Math.max(0, base.toolMs - delta.toolMs),
        ttftMs: ttftSteps > 0 ? Math.max(0, base.ttftMs - delta.ttftMs) : 0,
        ttftSteps,
        decodeMs: Math.max(0, base.decodeMs - delta.decodeMs),
        decodeTokens: Math.max(0, base.decodeTokens - delta.decodeTokens)
    };
}
function extractUsageBuckets(usage) {
    if (typeof usage !== 'object' || usage === null) return null;
    const u = usage;
    const uncached = nonNegFinite(u.uncachedInputTokens ?? u.inputTokens);
    const output = nonNegFinite(u.outputTokens);
    const hasCacheRead = typeof u.cacheReadTokens === 'number' && Number.isFinite(u.cacheReadTokens);
    const hasCacheWrite = typeof u.cacheWriteTokens === 'number' && Number.isFinite(u.cacheWriteTokens);
    const hasReasoning = typeof u.reasoningTokens === 'number' && Number.isFinite(u.reasoningTokens);
    const cacheRead = hasCacheRead ? nonNegFinite(u.cacheReadTokens) : 0;
    const cacheWrite = hasCacheWrite ? nonNegFinite(u.cacheWriteTokens) : 0;
    const reasoning = hasReasoning ? Math.min(nonNegFinite(u.reasoningTokens), output) : 0;
    const sum = uncached + cacheRead + cacheWrite + output;
    if (sum <= 0) return null;
    return {
        uncachedInputTokens: uncached,
        cacheReadTokens: cacheRead,
        cacheWriteTokens: cacheWrite,
        outputTokens: output,
        reasoningTokens: reasoning,
        hasCacheRead,
        hasCacheWrite,
        hasReasoning,
        hasAnyTokens: true
    };
}
function collectToolMsFromBlock(block) {
    if (typeof block !== 'object' || block === null) return 0;
    const b = block;
    if (b.kind === 'tool-result') {
        let total = 0;
        if (typeof b.time === 'number' && typeof b.callTime === 'number' && Number.isFinite(b.time) && Number.isFinite(b.callTime)) {
            total += Math.max(0, b.time - b.callTime);
        }
        if (Array.isArray(b.subCalls)) {
            for (const child of b.subCalls)total += collectToolMsFromBlock(child);
        }
        return total;
    }
    return 0;
}
function deriveTurnStatus(turnLocation) {
    if (!turnLocation) return 'completed';
    if (turnLocation.status === 'open') return 'running';
    const reasonKind = turnLocation.end?.data?.reason?.kind;
    if (reasonKind === 'aborted' || reasonKind === 'interrupted') return 'stopped';
    if (reasonKind === 'error') return 'error';
    return 'completed';
}
function computeTurnDelta(chatSnapshot, turnNum) {
    const timing = emptyTimingBuckets();
    const tokens = emptyTokenBuckets();
    const routes = new Set();
    const turnLocation = chatSnapshot?.timeline?.turns?.get(turnNum);
    const status = deriveTurnStatus(turnLocation);
    const stepsList = Array.isArray(turnLocation?.steps) ? turnLocation.steps : [];
    let steps = 0;
    for (const step of stepsList){
        const assistant = step?.data?.get?.('assistant-step');
        const finalNode = assistant?.finalNode;
        const hasStarted = step?.status === 'closed' || step?.start !== undefined || assistant !== undefined;
        if (hasStarted) steps += 1;
        if (finalNode) {
            const t = finalNode.timing;
            if (t && typeof t.stepStartTime === 'number' && typeof t.completedTime === 'number') {
                timing.llmMs += Math.max(0, t.completedTime - t.stepStartTime);
            }
            if (t && typeof t.stepStartTime === 'number' && typeof t.firstTokenTime === 'number') {
                timing.ttftMs += Math.max(0, t.firstTokenTime - t.stepStartTime);
                timing.ttftSteps += 1;
                const stepUsage = extractUsageBuckets(finalNode.usage ?? assistant?.usage);
                if (t.firstTokenTime !== null && stepUsage && stepUsage.outputTokens > 0) {
                    timing.decodeMs += Math.max(0, t.completedTime - t.firstTokenTime);
                    timing.decodeTokens += stepUsage.outputTokens;
                }
            }
            const meta = finalNode.providerMetadata ?? finalNode.requestConfig;
            if (meta && typeof meta.provider === 'string' && typeof meta.model === 'string' && meta.provider && meta.model) {
                routes.add(`${meta.provider}/${meta.model}`);
            }
        } else if (assistant && step?.status === 'open' && typeof step?.start?.time === 'number') {
            const elapsed = Math.max(0, Date.now() - step.start.time);
            if (elapsed > 0 && elapsed < 3_600_000) {
                timing.llmMs += elapsed;
            }
        }
    }
    const nodeKeys = chatSnapshot?.locations?.getTurn?.(turnNum) ?? [];
    const nodeStore = chatSnapshot?.nodes;
    for (const key of nodeKeys){
        const node = nodeStore?.get?.(key);
        if (!node) continue;
        if (node.kind === 'tool-call') {
            timing.toolMs += collectToolMsFromBlock(node.data?.root);
        } else if (node.kind === 'assistant-step' && !node.data?.finalNode) {
            const meta = node.data?.requestConfig;
            if (meta && typeof meta.provider === 'string' && typeof meta.model === 'string' && meta.provider && meta.model) {
                routes.add(`${meta.provider}/${meta.model}`);
            }
        }
    }
    const officialTurnUsage = turnLocation?.data?.get?.('turn-tail')?.tokenUsage;
    const officialBuckets = extractUsageBuckets(officialTurnUsage);
    if (officialBuckets) {
        Object.assign(tokens, officialBuckets);
        if (Array.isArray(officialTurnUsage.routes)) {
            for (const r of officialTurnUsage.routes){
                if (r && typeof r.provider === 'string' && typeof r.model === 'string' && r.provider && r.model) {
                    routes.add(`${r.provider}/${r.model}`);
                }
            }
        }
    } else {
        for (const step of stepsList){
            const assistant = step?.data?.get?.('assistant-step');
            const stepBuckets = extractUsageBuckets(assistant?.finalNode?.usage ?? assistant?.usage);
            if (stepBuckets) addTokens(tokens, stepBuckets);
        }
    }
    return {
        turn: turnNum,
        status,
        steps,
        timing,
        tokens,
        routes: [
            ...routes
        ]
    };
}
function projectToTokens(proj) {
    if (!proj) return emptyTokenBuckets();
    const uncachedInputTokens = nonNegFinite(proj.uncachedInputTokens);
    const cacheReadTokens = nonNegFinite(proj.cacheReadTokens);
    const cacheWriteTokens = nonNegFinite(proj.cacheWriteTokens);
    const outputTokens = nonNegFinite(proj.outputTokens);
    const sum = uncachedInputTokens + cacheReadTokens + cacheWriteTokens + outputTokens;
    return {
        uncachedInputTokens,
        cacheReadTokens,
        cacheWriteTokens,
        outputTokens,
        reasoningTokens: 0,
        hasCacheRead: cacheReadTokens > 0,
        hasCacheWrite: cacheWriteTokens > 0,
        hasReasoning: false,
        hasAnyTokens: sum > 0
    };
}
function projectToTiming(proj) {
    if (!proj) return emptyTimingBuckets();
    return {
        llmMs: nonNegFinite(proj.llmMs),
        toolMs: nonNegFinite(proj.toolMs),
        ttftMs: nonNegFinite(proj.ttftMs),
        ttftSteps: nonNegFinite(proj.ttftSteps),
        decodeMs: nonNegFinite(proj.decodeMs),
        decodeTokens: nonNegFinite(proj.decodeTokens)
    };
}
class GracefulUsageStore {
    cache = new Map();
    readPersisted(sessionId) {
        let map = this.cache.get(sessionId);
        if (map) return map;
        map = new Map();
        this.cache.set(sessionId, map);
        try {
            const raw = window.sessionStorage.getItem(STORAGE_PREFIX + sessionId);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) {
                    for (const [turnNum, snap] of parsed){
                        if (typeof turnNum === 'number' && snap && typeof snap.turns === 'number') {
                            map.set(turnNum, snap);
                        }
                    }
                }
            }
        } catch  {}
        return map;
    }
    persist(sessionId, map) {
        try {
            const entries = [
                ...map.entries()
            ].sort((a, b)=>a[0] - b[0]).slice(-MAX_PERSISTED_TURNS);
            window.sessionStorage.setItem(STORAGE_PREFIX + sessionId, JSON.stringify(entries));
        } catch  {}
    }
    resolve(sessionId, targetTurn, chatSnapshot, sessionStatsProj, tokenUsageProj, isRunning) {
        const persisted = this.readPersisted(sessionId);
        const turnOrder = Array.isArray(chatSnapshot?.timeline?.turnOrder) && chatSnapshot.timeline.turnOrder.length > 0 ? chatSnapshot.timeline.turnOrder : [
            targetTurn
        ];
        const deltas = new Map();
        let closedTurnsSum = 0;
        let closedStepsSum = 0;
        const closedTiming = emptyTimingBuckets();
        const closedTokens = emptyTokenBuckets();
        const closedRoutes = new Set();
        for (const tNum of turnOrder){
            const delta = computeTurnDelta(chatSnapshot, tNum);
            deltas.set(tNum, delta);
            if (delta.status !== 'running') {
                closedTurnsSum += 1;
                closedStepsSum += delta.steps;
                addTiming(closedTiming, delta.timing);
                addTokens(closedTokens, delta.tokens);
                for (const r of delta.routes)closedRoutes.add(r);
            }
        }
        const lastTurnNum = turnOrder[turnOrder.length - 1];
        let openTurnNum;
        for(let i = turnOrder.length - 1; i >= 0; i--){
            if (chatSnapshot?.timeline?.turns?.get(turnOrder[i])?.status === 'open') {
                openTurnNum = turnOrder[i];
                break;
            }
        }
        const hasOpenTurn = openTurnNum !== undefined;
        const targetDelta = deltas.get(targetTurn) ?? computeTurnDelta(chatSnapshot, targetTurn);
        const isLive = targetDelta.status === 'running' || targetTurn === openTurnNum;
        const wholeTurns = Math.max(typeof sessionStatsProj?.turns === 'number' ? sessionStatsProj.turns : 0, closedTurnsSum, lastTurnNum);
        const wholeTiming = projectToTiming(sessionStatsProj);
        const wholeTokens = projectToTokens(tokenUsageProj);
        const liveTiming = cloneTiming(wholeTiming);
        const liveTokens = cloneTokens(wholeTokens);
        let liveTotalSteps = Math.max(typeof sessionStatsProj?.steps === 'number' ? sessionStatsProj.steps : 0, closedStepsSum);
        let liveTurns = wholeTurns;
        if (hasOpenTurn && openTurnNum !== undefined) {
            const openDelta = deltas.get(openTurnNum) ?? computeTurnDelta(chatSnapshot, openTurnNum);
            const openTurn = chatSnapshot?.timeline?.turns?.get(openTurnNum);
            const openSteps = Array.isArray(openTurn?.steps) ? openTurn.steps : [];
            let openClosedSteps = 0;
            const openClosedTiming = emptyTimingBuckets();
            const openClosedTokens = emptyTokenBuckets();
            let pendingLlmMs = 0;
            for (const s of openSteps){
                if (s?.status === 'closed') {
                    openClosedSteps += 1;
                    const a = s?.data?.get?.('assistant-step')?.finalNode;
                    if (a?.timing && typeof a.timing.stepStartTime === 'number' && typeof a.timing.completedTime === 'number') {
                        openClosedTiming.llmMs += Math.max(0, a.timing.completedTime - a.timing.stepStartTime);
                    }
                    if (a?.timing && typeof a.timing.stepStartTime === 'number' && typeof a.timing.firstTokenTime === 'number') {
                        openClosedTiming.ttftMs += Math.max(0, a.timing.firstTokenTime - a.timing.stepStartTime);
                        openClosedTiming.ttftSteps += 1;
                        const u = extractUsageBuckets(a.usage);
                        if (a.timing.firstTokenTime !== null && u && u.outputTokens > 0) {
                            openClosedTiming.decodeMs += Math.max(0, a.timing.completedTime - a.timing.firstTokenTime);
                            openClosedTiming.decodeTokens += u.outputTokens;
                        }
                    }
                    const u = extractUsageBuckets(s?.data?.get?.('assistant-step')?.usage);
                    if (u) addTokens(openClosedTokens, u);
                } else if (s?.status === 'open') {
                    if (typeof s?.start?.time === 'number') {
                        pendingLlmMs += Math.max(0, Math.min(3_600_000, Date.now() - s.start.time));
                    }
                }
            }
            const openInProgressStep = openSteps.some((s)=>s?.status === 'open');
            liveTurns = Math.max(wholeTurns, closedTurnsSum + 1, openTurnNum);
            liveTotalSteps = Math.max((typeof sessionStatsProj?.steps === 'number' ? sessionStatsProj.steps : 0) + (openInProgressStep ? 1 : 0), closedStepsSum + Math.max(1, openDelta.steps));
            liveTiming.llmMs = Math.max(wholeTiming.llmMs + pendingLlmMs, closedTiming.llmMs + openDelta.timing.llmMs);
            liveTiming.toolMs = Math.max(wholeTiming.toolMs, closedTiming.toolMs + openDelta.timing.toolMs);
            liveTiming.ttftMs = Math.max(wholeTiming.ttftMs, closedTiming.ttftMs + openDelta.timing.ttftMs);
            liveTiming.ttftSteps = Math.max(wholeTiming.ttftSteps, closedTiming.ttftSteps + openDelta.timing.ttftSteps);
            liveTiming.decodeMs = Math.max(wholeTiming.decodeMs, closedTiming.decodeMs + openDelta.timing.decodeMs);
            liveTiming.decodeTokens = Math.max(wholeTiming.decodeTokens, closedTiming.decodeTokens + openDelta.timing.decodeTokens);
            if (totalTokensOf(openDelta.tokens) > totalTokensOf(openClosedTokens)) {
                const stepDiff = subTokens(openDelta.tokens, openClosedTokens);
                const withPending = cloneTokens(wholeTokens);
                addTokens(withPending, stepDiff);
                Object.assign(liveTokens, withPending);
            } else {
                const merged = cloneTokens(wholeTokens);
                if (totalTokensOf(closedTokens) + totalTokensOf(openDelta.tokens) > totalTokensOf(merged)) {
                    Object.assign(merged, closedTokens);
                    addTokens(merged, openDelta.tokens);
                }
                Object.assign(liveTokens, merged);
            }
            if (openClosedSteps > 0 && sessionStatsProj && sessionStatsProj.steps < closedStepsSum + openClosedSteps) {
                addTiming(liveTiming, openClosedTiming);
                addTokens(liveTokens, openClosedTokens);
            }
        } else {
            if (totalTokensOf(closedTokens) > totalTokensOf(liveTokens)) {
                Object.assign(liveTokens, closedTokens);
            }
            if (closedTiming.llmMs > liveTiming.llmMs) liveTiming.llmMs = closedTiming.llmMs;
            if (closedTiming.toolMs > liveTiming.toolMs) liveTiming.toolMs = closedTiming.toolMs;
            if (closedTiming.ttftSteps > liveTiming.ttftSteps) {
                liveTiming.ttftSteps = closedTiming.ttftSteps;
                liveTiming.ttftMs = closedTiming.ttftMs;
            }
            if (closedTiming.decodeTokens > liveTiming.decodeTokens) {
                liveTiming.decodeTokens = closedTiming.decodeTokens;
                liveTiming.decodeMs = closedTiming.decodeMs;
            }
        }
        const routesUnion = new Set(closedRoutes);
        for (const d of deltas.values()){
            for (const r of d.routes)routesUnion.add(r);
        }
        const partialWindow = turnOrder[0] > 1 && closedTurnsSum < wholeTurns;
        const latestDelta = deltas.get(lastTurnNum) ?? targetDelta;
        const latestSnap = {
            turns: liveTurns,
            currentTurnSteps: Math.max(latestDelta.steps, hasOpenTurn && lastTurnNum === openTurnNum ? 1 : 0),
            totalSteps: Math.max(liveTotalSteps, latestDelta.steps),
            timing: liveTiming,
            tokens: liveTokens,
            routes: [
                ...routesUnion
            ],
            partialWindow
        };
        const computed = new Map();
        let cursor = latestSnap;
        for(let i = turnOrder.length - 1; i >= 0; i--){
            const tNum = turnOrder[i];
            const delta = deltas.get(tNum);
            if (i === turnOrder.length - 1) {
                computed.set(tNum, cursor);
            } else {
                const prevCached = persisted.get(tNum);
                if (prevCached && prevCached.turns === cursor.turns - 1 && prevCached.totalSteps <= cursor.totalSteps) {
                    computed.set(tNum, prevCached);
                    cursor = prevCached;
                } else {
                    const reconstructed = {
                        turns: Math.max(1, cursor.turns - 1),
                        currentTurnSteps: delta.steps,
                        totalSteps: Math.max(delta.steps, cursor.totalSteps - (deltas.get(turnOrder[i + 1])?.steps ?? 0)),
                        timing: subTiming(cursor.timing, deltas.get(turnOrder[i + 1])?.timing ?? emptyTimingBuckets()),
                        tokens: subTokens(cursor.tokens, deltas.get(turnOrder[i + 1])?.tokens ?? emptyTokenBuckets()),
                        routes: delta.routes,
                        partialWindow
                    };
                    computed.set(tNum, reconstructed);
                    cursor = reconstructed;
                }
            }
        }
        let dirty = false;
        for (const [tNum, snap] of computed.entries()){
            const d = deltas.get(tNum);
            if (d && d.status !== 'running') {
                const existing = persisted.get(tNum);
                if (!existing || existing.turns !== snap.turns || existing.totalSteps !== snap.totalSteps || totalTokensOf(existing.tokens) !== totalTokensOf(snap.tokens)) {
                    persisted.set(tNum, snap);
                    dirty = true;
                }
            }
        }
        if (dirty) this.persist(sessionId, persisted);
        const session = computed.get(targetTurn) ?? latestSnap;
        return {
            turn: targetTurn,
            isLive,
            turnStats: targetDelta,
            session
        };
    }
}


//# sourceURL=stats.ts
exports.emptyTokenBuckets = emptyTokenBuckets;
exports.emptyTimingBuckets = emptyTimingBuckets;
exports.totalTokensOf = totalTokensOf;
exports.promptTokensOf = promptTokensOf;
exports.computeTurnDelta = computeTurnDelta;
exports.GracefulUsageStore = GracefulUsageStore;

},
      3: function(require, exports, __jsx_runtime__, __mod) {
const {memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState} = require("react");
const {jsx} = __jsx_runtime__;
const {createPortal} = require("react-dom");
const {IconBranchOutlineRegular, IconCheckOutlineRegular, IconChevronDownOutlineRegular, IconCopyOutlineRegular, IconGaugeOutlineRegular, Tooltip} = require("@deepseek-ai/dsh-client-ui-primitives/client");
const {extractAssistantText, formatCacheHitPercent, formatCompactTokens, formatDuration, formatExactTokens, formatMessageClock, formatRunDurationParts, formatTokenCount, formatTps} = __mod(1);
const {promptTokensOf, totalTokensOf} = __mod(2);
const MIN_COL_WIDTH = 172;
const MAX_COL_WIDTH = 248;
const BREATHING_GAP = 14;
function h(type, props, ...children) {
    let key = undefined;
    const rest = {};
    if (props !== null && props !== undefined) {
        for (const k of Object.keys(props)){
            if (k === 'key') key = props[k];
            else rest[k] = props[k];
        }
    }
    if (children.length === 1) rest.children = children[0];
    else if (children.length > 1) rest.children = children;
    return key === undefined ? jsx(type, rest) : jsx(type, rest, key);
}
const dialogCloseListeners = new Set();
function notifyDialogOpened(except) {
    for (const fn of [
        ...dialogCloseListeners
    ]){
        if (fn !== except) fn();
    }
}
function syncColumnWidth(anchorEl, measuredWidth) {
    if (!anchorEl || !Number.isFinite(measuredWidth) || measuredWidth <= 0) return;
    const column = anchorEl.closest('[data-chat-flow]');
    if (!column) return;
    const clamped = Math.max(MIN_COL_WIDTH, Math.min(MAX_COL_WIDTH, Math.ceil(measuredWidth)));
    const prev = Number(column.dataset.dshGupColW || '0');
    if (clamped > prev) {
        column.dataset.dshGupColW = String(clamped);
        column.style.setProperty('--dsh-graceful-col-width', `${clamped}px`);
    } else if (prev === 0) {
        column.dataset.dshGupColW = String(MIN_COL_WIDTH);
        column.style.setProperty('--dsh-graceful-col-width', `${MIN_COL_WIDTH}px`);
    }
}
function resetColumnWidthIfSessionChanged(column, sessionId) {
    if (!column) return;
    if (column.dataset.dshGupSession !== sessionId) {
        column.dataset.dshGupSession = sessionId;
        column.dataset.dshGupColW = String(MIN_COL_WIDTH);
        column.style.setProperty('--dsh-graceful-col-width', `${MIN_COL_WIDTH}px`);
    }
}
function useViewportReposition(open, anchorRef, panelRef) {
    const [pos, setPos] = useState({
        top: 80,
        left: 80
    });
    useLayoutEffect(()=>{
        if (!open) return;
        const compute = ()=>{
            const anchor = anchorRef.current;
            const panel = panelRef.current;
            if (!anchor) return;
            const aRect = anchor.getBoundingClientRect();
            const pRect = panel?.getBoundingClientRect();
            const panelW = pRect?.width ?? 330;
            const panelH = pRect?.height ?? 340;
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const margin = 12;
            const gap = 8;
            const spaceAbove = aRect.top - margin - gap;
            const spaceBelow = vh - aRect.bottom - margin - gap;
            let top;
            if (spaceAbove >= panelH || spaceAbove >= spaceBelow) {
                top = Math.max(margin, aRect.top - gap - panelH);
            } else {
                top = Math.min(vh - margin - panelH, aRect.bottom + gap);
            }
            let left = aRect.left;
            if (left + panelW > vw - margin) {
                left = vw - margin - panelW;
            }
            left = Math.max(margin, left);
            setPos((prev)=>Math.abs(prev.top - top) < 0.5 && Math.abs(prev.left - left) < 0.5 ? prev : {
                    top,
                    left
                });
        };
        compute();
        const raf = requestAnimationFrame(compute);
        window.addEventListener('resize', compute);
        window.addEventListener('scroll', compute, true);
        return ()=>{
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', compute);
            window.removeEventListener('scroll', compute, true);
        };
    }, [
        open,
        anchorRef,
        panelRef
    ]);
    return pos;
}
function renderDetailsRows(tokens, timing, routes, stepsLabel, t, prefix) {
    const rows = [];
    const total = totalTokensOf(tokens);
    const prompt = promptTokensOf(tokens);
    const cacheHit = tokens.hasCacheRead ? formatCacheHitPercent(tokens.cacheReadTokens, prompt, 1) : null;
    const avgTtft = timing.ttftSteps > 0 && timing.ttftMs > 0 ? formatDuration(timing.ttftMs / timing.ttftSteps, t) : null;
    const tps = formatTps(timing.decodeTokens, timing.decodeMs);
    if (routes.length > 0) {
        rows.push(h('dt', {
            key: `${prefix}-m-k`
        }, t('dialog.model')), h('dd', {
            key: `${prefix}-m-v`,
            className: 'dsh-gup-route'
        }, routes.join(', ')));
    }
    if (stepsLabel !== null) {
        rows.push(h('dt', {
            key: `${prefix}-s-k`
        }, t('dialog.steps')), h('dd', {
            key: `${prefix}-s-v`
        }, stepsLabel));
    }
    if (total > 0) {
        rows.push(h('dt', {
            key: `${prefix}-tot-k`
        }, t('dialog.totalTokens')), h('dd', {
            key: `${prefix}-tot-v`
        }, formatExactTokens(total, t)));
    }
    if (cacheHit !== null) {
        rows.push(h('dt', {
            key: `${prefix}-hit-k`
        }, t('dialog.cacheHit')), h('dd', {
            key: `${prefix}-hit-v`
        }, `${cacheHit}%`));
    }
    if (tokens.uncachedInputTokens > 0 || total > 0) {
        rows.push(h('dt', {
            key: `${prefix}-in-k`
        }, t('dialog.input')), h('dd', {
            key: `${prefix}-in-v`
        }, formatTokenCount(tokens.uncachedInputTokens, t)));
    }
    if (tokens.cacheReadTokens > 0) {
        rows.push(h('dt', {
            key: `${prefix}-cr-k`
        }, t('dialog.cacheRead')), h('dd', {
            key: `${prefix}-cr-v`
        }, formatTokenCount(tokens.cacheReadTokens, t)));
    }
    if (tokens.cacheWriteTokens > 0) {
        rows.push(h('dt', {
            key: `${prefix}-cw-k`
        }, t('dialog.cacheWrite')), h('dd', {
            key: `${prefix}-cw-v`
        }, formatTokenCount(tokens.cacheWriteTokens, t)));
    }
    if (tokens.outputTokens > 0 || total > 0) {
        const outChildren = [
            formatTokenCount(tokens.outputTokens, t)
        ];
        if (tokens.reasoningTokens > 0) {
            outChildren.push(h('span', {
                className: 'dsh-gup-subnote'
            }, t('dialog.reasoning', {
                tokens: formatCompactTokens(tokens.reasoningTokens, t)
            })));
        }
        rows.push(h('dt', {
            key: `${prefix}-out-k`
        }, t('dialog.output')), h('dd', {
            key: `${prefix}-out-v`
        }, ...outChildren));
    }
    if (timing.llmMs > 0) {
        rows.push(h('dt', {
            key: `${prefix}-llm-k`
        }, t('dialog.llmTime')), h('dd', {
            key: `${prefix}-llm-v`
        }, formatDuration(timing.llmMs, t)));
    }
    if (timing.toolMs > 0) {
        rows.push(h('dt', {
            key: `${prefix}-tool-k`
        }, t('dialog.toolTime')), h('dd', {
            key: `${prefix}-tool-v`
        }, formatDuration(timing.toolMs, t)));
    }
    if (avgTtft !== null) {
        rows.push(h('dt', {
            key: `${prefix}-ttft-k`
        }, t('dialog.ttft')), h('dd', {
            key: `${prefix}-ttft-v`
        }, avgTtft));
    }
    if (tps !== null) {
        rows.push(h('dt', {
            key: `${prefix}-tps-k`
        }, t('dialog.speed')), h('dd', {
            key: `${prefix}-tps-v`
        }, t('pill.tps', {
            tps
        })));
    }
    return rows;
}
const GracefulUsagePill = memo(function GracefulUsagePill({ snapshot, t }) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    const panelRef = useRef(null);
    const pos = useViewportReposition(open, rootRef, panelRef);
    const closeSelf = useCallback(()=>{
        setOpen(false);
    }, []);
    useEffect(()=>{
        dialogCloseListeners.add(closeSelf);
        return ()=>{
            dialogCloseListeners.delete(closeSelf);
        };
    }, [
        closeSelf
    ]);
    useEffect(()=>{
        if (!open) return;
        const onPointerDown = (e)=>{
            const target = e.target;
            if (!target) return;
            if (rootRef.current?.contains(target) || panelRef.current?.contains(target)) return;
            setOpen(false);
        };
        const onKeyDown = (e)=>{
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('pointerdown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown);
        return ()=>{
            document.removeEventListener('pointerdown', onPointerDown, true);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [
        open
    ]);
    const turns = Math.max(1, snapshot.session.turns);
    const steps = snapshot.session.currentTurnSteps;
    const countsText = t('pill.counts', {
        turns,
        steps
    });
    const tps = formatTps(snapshot.session.timing.decodeTokens, snapshot.session.timing.decodeMs);
    const tpsText = tps !== null ? t('pill.tps', {
        tps
    }) : null;
    const fullText = tpsText !== null ? t('pill.tooltip', {
        counts: countsText,
        tps: tpsText
    }) : t('pill.tooltipCounts', {
        counts: countsText
    });
    const toggleOpen = useCallback(()=>{
        setOpen((prev)=>{
            const next = !prev;
            if (next) notifyDialogOpened(closeSelf);
            return next;
        });
    }, [
        closeSelf
    ]);
    const totalAll = totalTokensOf(snapshot.session.tokens);
    const totalTurn = totalTokensOf(snapshot.turnStats.tokens);
    const turnStatusKey = `dialog.status.${snapshot.turnStats.status}`;
    const turnRows = renderDetailsRows(snapshot.turnStats.tokens, snapshot.turnStats.timing, snapshot.turnStats.routes, t('dialog.stepsValue', {
        steps: snapshot.turnStats.steps
    }), t, 'turn');
    const sessionRows = renderDetailsRows(snapshot.session.tokens, snapshot.session.timing, [], t('dialog.stepsTotalValue', {
        steps: snapshot.session.totalSteps
    }), t, 'session');
    const labelChildren = [
        countsText
    ];
    if (tpsText !== null) {
        labelChildren.push(h('span', {
            className: 'dsh-gup-sep',
            'aria-hidden': 'true'
        }, '·'));
        labelChildren.push(tpsText);
    }
    const pillButton = h('button', {
        type: 'button',
        className: 'dsh-gup-pill',
        'data-live': snapshot.isLive ? '1' : undefined,
        'aria-haspopup': 'dialog',
        'aria-expanded': open,
        'aria-label': fullText,
        onClick: toggleOpen
    }, h(IconGaugeOutlineRegular, null), h('span', {
        className: 'dsh-gup-pill-label'
    }, ...labelChildren));
    const dialogChildren = [
        h('div', {
            className: 'dsh-gup-dialog-head'
        }, h('span', {
            className: 'dsh-gup-dialog-head-label'
        }, h(IconGaugeOutlineRegular, null), t('dialog.title')), totalAll > 0 ? h('span', {
            className: 'dsh-gup-dialog-head-value'
        }, `${formatCompactTokens(totalAll, t)} tok`) : null),
        h('div', {
            className: 'dsh-gup-rule',
            'aria-hidden': 'true'
        }),
        h('div', null, h('div', {
            className: 'dsh-gup-section-head'
        }, h('span', null, t('dialog.turnSection', {
            turn: snapshot.turn
        })), h('span', {
            className: 'dsh-gup-badge',
            'data-status': snapshot.turnStats.status
        }, t(turnStatusKey))), turnRows.length > 0 ? h('dl', {
            className: 'dsh-gup-details'
        }, ...turnRows) : h('div', {
            className: 'dsh-gup-footnote'
        }, totalTurn > 0 ? formatExactTokens(totalTurn, t) : t('dialog.stepsValue', {
            steps: snapshot.turnStats.steps
        }))),
        h('div', {
            className: 'dsh-gup-section'
        }, h('div', {
            className: 'dsh-gup-section-head'
        }, h('span', null, t('dialog.sessionSection', {
            turns
        }))), h('dl', {
            className: 'dsh-gup-details'
        }, ...sessionRows))
    ];
    if (snapshot.session.partialWindow) {
        dialogChildren.push(h('div', {
            className: 'dsh-gup-footnote'
        }, t('dialog.partialWindowNote')));
    }
    return h('span', {
        ref: rootRef,
        className: 'dsh-gup-anchor',
        'data-dsh-graceful-usage-turn': snapshot.turn
    }, h(Tooltip, {
        label: fullText,
        side: 'top',
        delayMs: 250,
        disabled: open
    }, pillButton), open ? createPortal(h('div', {
        ref: panelRef,
        className: 'dsh-gup-dialog',
        role: 'dialog',
        'aria-label': t('dialog.title'),
        style: {
            top: `${pos.top}px`,
            left: `${pos.left}px`
        }
    }, ...dialogChildren), document.body) : null);
});
const TurnProcessRow = memo(function TurnProcessRow(props) {
    const { node, turnProcess, sessionId, useChat, useSession, useProjection, t, resolveUsage } = props;
    const rowRef = useRef(null);
    const labelRef = useRef(null);
    const turnNum = node?.data?.turn ?? 0;
    const turnLocation = node?.location?.kind === 'turn' || node?.location?.kind === 'step' ? node.location.turn : undefined;
    const timeline = useChat((s)=>s.timeline);
    const nodes = useChat((s)=>s.nodes);
    const running = useSession((s)=>Boolean(s?.running));
    const sessionStatsProj = useProjection('sessionStats');
    const tokenUsageProj = useProjection('tokenUsage');
    const snapshot = useMemo(()=>{
        if (turnLocation?.status !== 'closed') return null;
        return resolveUsage(sessionId, turnNum, {
            timeline,
            nodes
        }, sessionStatsProj, tokenUsageProj, running);
    }, [
        turnLocation?.status,
        sessionId,
        turnNum,
        timeline,
        nodes,
        sessionStatsProj,
        tokenUsageProj,
        running,
        resolveUsage
    ]);
    useLayoutEffect(()=>{
        if (!rowRef.current || !labelRef.current || !snapshot) return;
        const canCollapse = Boolean(turnProcess?.foldable && turnProcess?.hasContent);
        const measured = labelRef.current.scrollWidth + (canCollapse ? 18 : 0) + BREATHING_GAP;
        syncColumnWidth(rowRef.current, measured);
    }, [
        snapshot,
        turnProcess?.foldable,
        turnProcess?.hasContent,
        t
    ]);
    if (turnProcess === undefined) {
        throw new Error('graceful-usage-panel: turn-process node requires Turn process owner state');
    }
    if (turnLocation?.status !== 'closed' || snapshot === null) return null;
    const open = !turnProcess.foldable || turnProcess.open;
    const canCollapse = turnProcess.foldable && turnProcess.hasContent && !node?.data?.inlineReasoning;
    const reason = turnLocation.end?.data?.reason?.kind;
    const stopped = reason === 'aborted' || reason === 'interrupted';
    const elapsedMs = turnLocation.start === undefined || turnLocation.end === undefined ? undefined : Math.max(1000, turnLocation.end.time - turnLocation.start.time);
    const duration = elapsedMs === undefined || stopped || reason === 'error' ? undefined : formatRunDurationParts(elapsedMs, t);
    const label = stopped ? t('message.stopped') : reason === 'error' ? t('message.turnProcess.failed') : duration === undefined ? t('message.turnProcess.worked') : t('message.turnProcess.took');
    const announcement = stopped ? t('message.stopped') : reason === 'error' ? t('message.turnProcess.failed') : t('message.turnProcess.worked');
    const labelChildren = [
        label
    ];
    if (duration) {
        duration.forEach((part, index)=>{
            labelChildren.push(h('span', {
                key: index,
                className: part.numeric ? 'dsh-gup-duration-num' : undefined
            }, part.text));
        });
    }
    return h('span', null, h('span', {
        className: 'dsh-gup-sr-only',
        role: 'status',
        'aria-live': 'polite',
        'aria-atomic': 'true'
    }, announcement), h('div', {
        ref: rowRef,
        className: 'dsh-gup-process-row',
        'data-dsh-gup-process-row': turnNum
    }, h('button', {
        type: 'button',
        className: 'dsh-gup-process-btn',
        'data-open': open || undefined,
        'data-turn-process': node.data.turn,
        'data-turn-process-messages': node.data.messageCount,
        'data-turn-process-tool-calls': node.data.toolCallCount,
        'data-turn-process-subagents': node.data.subagentCount,
        disabled: !canCollapse,
        'aria-expanded': turnProcess.hasContent ? open : undefined,
        onClick: (event)=>{
            event.currentTarget.focus();
            turnProcess.setOpen(!open);
        }
    }, h('span', {
        ref: labelRef,
        className: 'dsh-gup-process-label'
    }, ...labelChildren), canCollapse ? h(IconChevronDownOutlineRegular, {
        className: 'dsh-gup-chevron'
    }) : null), h('span', {
        className: 'dsh-gup-process-pill-slot'
    }, h(GracefulUsagePill, {
        snapshot,
        t
    }))));
});
const TurnTailRow = memo(function TurnTailRow(props) {
    const { node, openFile, forkAt, renderSlot, t, useAccess, useChat } = props;
    const [copied, setCopied] = useState(false);
    const timerRef = useRef(null);
    const forkAllowed = useAccess('session/fork');
    const data = node.data;
    const hasLaterChatNode = useChat((snapshot)=>{
        const keys = snapshot.locations.getTurn(data.turn);
        let lastNode;
        for(let i = keys.length - 1; i >= 0; i--){
            const candidate = snapshot.nodes.get(keys[i]);
            if (candidate === undefined || candidate.kind === 'turn-tail' || candidate.kind === 'turn-process' || candidate.kind === 'turn-max-tokens') continue;
            lastNode = candidate;
            break;
        }
        return (lastNode?.anchorSeq ?? -1) > (data.closing?.finalNode?.seq ?? data.seq);
    });
    const endsWithResponse = useChat((snapshot)=>{
        if (snapshot.timeline.turnOrder.at(-1) !== data.turn) return false;
        const keys = snapshot.locations.getTurn(data.turn);
        let lastNode;
        for(let i = keys.length - 1; i >= 0; i--){
            const candidate = snapshot.nodes.get(keys[i]);
            if (candidate === undefined || candidate.kind === 'turn-tail' || candidate.kind === 'turn-process') continue;
            lastNode = candidate;
            break;
        }
        const blocks = lastNode?.kind === 'assistant-step' ? lastNode.data?.blocks : undefined;
        if (!Array.isArray(blocks)) return false;
        const lastBlock = [
            ...blocks
        ].reverse().find((b)=>b.kind !== 'text' && b.kind !== 'reasoning' || (b.text ?? '').trim() !== '');
        if (!lastBlock) return false;
        return lastBlock.kind !== 'text' || (lastBlock.text ?? '').trim() !== '';
    });
    useEffect(()=>()=>{
            if (timerRef.current !== null) clearTimeout(timerRef.current);
        }, []);
    const onBranch = useCallback(()=>{
        forkAt(data.seq);
    }, [
        data.seq,
        forkAt
    ]);
    const onCopy = useCallback(()=>{
        const text = extractAssistantText(data.closing?.blocks);
        if (!text || !navigator.clipboard?.writeText) return;
        void navigator.clipboard.writeText(text).then(()=>{
            setCopied(true);
            if (timerRef.current !== null) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(()=>{
                setCopied(false);
            }, 1600);
        }).catch(()=>{});
    }, [
        data.closing
    ]);
    const turn = node.location?.kind === 'turn' || node.location?.kind === 'step' ? node.location.turn : undefined;
    if (turn === undefined) return null;
    const closing = data.closing;
    const owner = {
        turn,
        seq: closing?.finalNode?.seq ?? data.seq,
        openFile
    };
    const tail = renderSlot('conversation.chat.turnTail', owner);
    if (closing === null) {
        return tail === null ? null : h('div', {
            className: 'dsh-gup-turn-tail',
            'data-turn-tail': data.turn
        }, tail);
    }
    const messageId = closing.finalNode?.messageId;
    const assistantActions = messageId === undefined ? null : renderSlot('conversation.chat.assistant-actions', {
        messageId
    });
    const branchUnavailable = Boolean(data.branchUnavailable || hasLaterChatNode);
    const clockText = formatMessageClock(closing.time, t);
    const actionChildren = [
        h(Tooltip, {
            key: 'copy',
            label: copied ? t('copied') : t('copy'),
            side: 'bottom'
        }, h('button', {
            type: 'button',
            className: 'dsh-gup-msg-action',
            'aria-label': copied ? t('copied') : t('copy'),
            onClick: onCopy
        }, copied ? h(IconCheckOutlineRegular, null) : h(IconCopyOutlineRegular, null)))
    ];
    if (assistantActions) actionChildren.push(assistantActions);
    if (forkAllowed) {
        actionChildren.push(h(Tooltip, {
            key: 'branch',
            label: branchUnavailable ? t('message.branchUnavailable') : t('message.branch'),
            side: 'bottom',
            openOnClick: branchUnavailable
        }, h('button', {
            type: 'button',
            className: 'dsh-gup-msg-action',
            'aria-label': t('message.branch'),
            'aria-disabled': branchUnavailable || undefined,
            'data-unavailable': branchUnavailable || undefined,
            onClick: branchUnavailable ? undefined : onBranch
        }, h(IconBranchOutlineRegular, null))));
    }
    if (clockText !== null) {
        actionChildren.push(h('span', {
            key: 'clock',
            className: 'dsh-gup-msg-end-info'
        }, h('span', {
            className: 'dsh-gup-msg-clock'
        }, clockText)));
    }
    return h('div', {
        className: 'dsh-gup-turn-tail',
        'data-turn-tail': data.turn,
        'data-actions-reveal': endsWithResponse ? 'always' : 'hover'
    }, tail, h('div', {
        className: 'dsh-gup-msg-actions',
        'data-clock': 'end'
    }, ...actionChildren));
});
function DisableNativeActivityPill() {
    return null;
}
function DisableNativeUsagePill() {
    return null;
}
const CTX_RING_RADIUS = 5.5;
const CTX_RING_CIRCUMFERENCE = 2 * Math.PI * CTX_RING_RADIUS;
const CTX_READING_SLOT = '\u0000';
const CTX_BREAKDOWN_ROWS = [
    {
        key: 'systemTokens',
        label: 'context.system',
        tone: 'system'
    },
    {
        key: 'toolsTokens',
        label: 'context.tools',
        tone: 'tools'
    },
    {
        key: 'messageTokens',
        label: 'context.messages',
        tone: 'messages'
    }
];
function resolveContextOccupancy(pressure) {
    const usedTokens = pressure?.projectedTokens ?? pressure?.pressureTokens;
    const contextWindow = pressure?.contextWindow;
    if (typeof usedTokens !== 'number' || !Number.isFinite(usedTokens)) return null;
    if (typeof contextWindow !== 'number' || !Number.isFinite(contextWindow) || contextWindow <= 0) return null;
    return {
        percent: Math.min(100, Math.max(0, Math.round(usedTokens / contextWindow * 100))),
        usedTokens: Math.max(0, usedTokens),
        contextWindow
    };
}
function formatContextTokens(value, t) {
    const safe = Math.max(0, Number.isFinite(value) ? value : 0);
    const scaled = (candidate)=>candidate >= 100 ? String(Math.round(candidate)) : String(Math.round(candidate * 10) / 10);
    if (safe < 1_000) return String(Math.round(safe));
    if (safe < 1_000_000) return t('number.thousand', {
        value: scaled(safe / 1_000)
    });
    return t('number.million', {
        value: scaled(safe / 1_000_000)
    });
}
const InlineContextMeter = memo(function InlineContextMeter(props) {
    const { useProjection, t } = props;
    const pressure = typeof useProjection === 'function' ? useProjection('contextPressure') : undefined;
    const breakdown = typeof useProjection === 'function' ? useProjection('contextBreakdown') : undefined;
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    const panelRef = useRef(null);
    const context = resolveContextOccupancy(pressure);
    const available = context !== null;
    const pos = useViewportReposition(open && available, rootRef, panelRef);
    const closeSelf = useCallback(()=>{
        setOpen(false);
    }, []);
    const toggleOpen = useCallback(()=>{
        setOpen((prev)=>!prev);
    }, []);
    useEffect(()=>{
        dialogCloseListeners.add(closeSelf);
        return ()=>{
            dialogCloseListeners.delete(closeSelf);
        };
    }, [
        closeSelf
    ]);
    useEffect(()=>{
        if (open) notifyDialogOpened(closeSelf);
    }, [
        open,
        closeSelf
    ]);
    useEffect(()=>{
        if (!available && open) setOpen(false);
    }, [
        available,
        open
    ]);
    useEffect(()=>{
        if (!open) return;
        const onPointerDown = (e)=>{
            const target = e.target;
            if (!target) return;
            if (rootRef.current?.contains(target) || panelRef.current?.contains(target)) return;
            setOpen(false);
        };
        const onKeyDown = (e)=>{
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('pointerdown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown);
        return ()=>{
            document.removeEventListener('pointerdown', onPointerDown, true);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [
        open
    ]);
    if (context === null || typeof t !== 'function') return null;
    const percent = context.percent;
    const reading = `${percent}%`;
    const [headBefore = '', headAfter = ''] = t('context.aria', {
        percent: CTX_READING_SLOT
    }).split(CTX_READING_SLOT).map((part)=>part.trim());
    const breakdownValues = breakdown === undefined ? undefined : {
        systemTokens: Number.isFinite(breakdown.systemTokens) ? Math.max(0, breakdown.systemTokens) : 0,
        toolsTokens: Number.isFinite(breakdown.toolsTokens) ? Math.max(0, breakdown.toolsTokens) : 0,
        messageTokens: Number.isFinite(breakdown.messageTokens) ? Math.max(0, breakdown.messageTokens) : 0
    };
    const breakdownTotal = breakdownValues === undefined ? 0 : breakdownValues.systemTokens + breakdownValues.toolsTokens + breakdownValues.messageTokens;
    const parts = breakdownValues === undefined || breakdownTotal <= 0 ? [
        {
            key: 'total',
            tone: undefined,
            width: percent
        }
    ] : CTX_BREAKDOWN_ROWS.map((row)=>({
            key: row.key,
            tone: row.tone,
            width: percent * breakdownValues[row.key] / breakdownTotal
        }));
    const segments = parts.filter((part)=>part.width > 0);
    const triggerButton = h('button', {
        type: 'button',
        className: 'dsh-gup-ctx-trigger',
        'aria-label': t('context.aria', {
            percent: reading
        }),
        'aria-haspopup': 'dialog',
        'aria-expanded': open,
        onClick: toggleOpen
    }, h('svg', {
        viewBox: '0 0 14 14',
        width: '14',
        height: '14',
        'aria-hidden': 'true'
    }, h('circle', {
        className: 'dsh-gup-ctx-track',
        cx: '7',
        cy: '7',
        r: CTX_RING_RADIUS
    }), h('circle', {
        className: 'dsh-gup-ctx-fill',
        cx: '7',
        cy: '7',
        r: CTX_RING_RADIUS,
        strokeDasharray: `${CTX_RING_CIRCUMFERENCE * percent / 100} ${CTX_RING_CIRCUMFERENCE}`,
        transform: 'rotate(-90 7 7)'
    })), h('span', {
        className: 'dsh-gup-ctx-reading'
    }, reading));
    const dialogBodyChildren = [
        h('div', {
            className: 'dsh-gup-ctx-header'
        }, h('span', {
            className: 'dsh-gup-ctx-headline'
        }, headBefore), h('span', {
            className: 'dsh-gup-ctx-percent'
        }, reading), h('span', {
            className: 'dsh-gup-ctx-headline'
        }, headAfter), h('span', {
            className: 'dsh-gup-ctx-figures'
        }, `~${formatContextTokens(context.usedTokens, t)} / ${formatContextTokens(context.contextWindow, t)}`)),
        h('div', {
            className: 'dsh-gup-ctx-bar'
        }, ...segments.map((segment)=>h('div', {
                key: segment.key,
                className: segment.tone === undefined ? 'dsh-gup-ctx-segment' : `dsh-gup-ctx-segment dsh-gup-ctx-tone-${segment.tone}`,
                style: {
                    width: `${segment.width}%`
                }
            })))
    ];
    if (breakdownValues !== undefined) {
        dialogBodyChildren.push(h('dl', {
            className: 'dsh-gup-ctx-rows'
        }, ...CTX_BREAKDOWN_ROWS.map((row)=>h('div', {
                key: row.key,
                className: 'dsh-gup-ctx-row'
            }, h('dt', null, h('span', {
                className: `dsh-gup-ctx-swatch dsh-gup-ctx-tone-${row.tone}`,
                'aria-hidden': 'true'
            }), t(row.label)), h('dd', null, `~${formatContextTokens(breakdownValues[row.key], t)}`)))));
    }
    return h('span', {
        ref: rootRef,
        className: 'dsh-gup-ctx-root',
        'data-dsh-gup-context-meter': '1'
    }, h(Tooltip, {
        label: t('context.aria', {
            percent: reading
        }),
        side: 'top',
        delayMs: 200,
        disabled: open,
        portal: true
    }, triggerButton), open ? createPortal(h('div', {
        ref: panelRef,
        className: 'dsh-gup-ctx-dialog',
        role: 'dialog',
        'aria-label': t('context.used'),
        style: {
            top: `${pos.top}px`,
            left: `${pos.left}px`
        }
    }, ...dialogBodyChildren), document.body) : null);
});
const LiveRunningBridge = memo(function LiveRunningBridge(props) {
    const { sessionId, useSession, useChat, useProjection, t, resolveUsage } = props;
    const running = useSession((s)=>Boolean(s?.running));
    const timeline = useChat((s)=>s.timeline);
    const nodes = useChat((s)=>s.nodes);
    const sessionStatsProj = useProjection('sessionStats');
    const tokenUsageProj = useProjection('tokenUsage');
    const [hostEl, setHostEl] = useState(null);
    const [liveTick, setLiveTick] = useState(0);
    const hostRef = useRef(null);
    const markedRunningRef = useRef(null);
    useEffect(()=>{
        if (!running) return;
        setLiveTick((v)=>v + 1);
        const id = setInterval(()=>{
            setLiveTick((v)=>v + 1);
        }, 450);
        return ()=>{
            clearInterval(id);
        };
    }, [
        running
    ]);
    useEffect(()=>{
        const container = document.querySelector(`[data-conversation-session="${CSS.escape(sessionId)}"]`);
        const column = container?.querySelector('[data-chat-flow]') ?? null;
        resetColumnWidthIfSessionChanged(column, sessionId);
    }, [
        sessionId
    ]);
    const activeTurn = timeline?.turnOrder?.at(-1);
    const snapshot = useMemo(()=>{
        if (!running || activeTurn === undefined) return null;
        void liveTick;
        return resolveUsage(sessionId, activeTurn, {
            timeline,
            nodes
        }, sessionStatsProj, tokenUsageProj, true);
    }, [
        running,
        activeTurn,
        liveTick,
        sessionId,
        timeline,
        nodes,
        sessionStatsProj,
        tokenUsageProj,
        resolveUsage
    ]);
    useEffect(()=>{
        if (!running || !snapshot) {
            if (hostRef.current) {
                hostRef.current.remove();
                hostRef.current = null;
            }
            if (markedRunningRef.current) {
                markedRunningRef.current.removeAttribute('data-dsh-gup-live');
                markedRunningRef.current = null;
            }
            setHostEl(null);
            return;
        }
        const selector = `[data-conversation-session="${CSS.escape(sessionId)}"] [data-chat-running]`;
        const syncHost = ()=>{
            const runningEl = document.querySelector(selector);
            if (!runningEl || runningEl.hasAttribute('data-holding')) {
                if (hostRef.current) {
                    hostRef.current.remove();
                    hostRef.current = null;
                }
                if (markedRunningRef.current && markedRunningRef.current !== runningEl) {
                    markedRunningRef.current.removeAttribute('data-dsh-gup-live');
                }
                markedRunningRef.current = runningEl ?? null;
                if (runningEl) runningEl.removeAttribute('data-dsh-gup-live');
                setHostEl(null);
                return;
            }
            const contentEl = runningEl.querySelector('[class*="runningContent"]');
            if (!contentEl) return;
            runningEl.setAttribute('data-dsh-gup-live', '1');
            markedRunningRef.current = runningEl;
            let host = hostRef.current;
            if (!host || host.parentElement !== contentEl || !host.isConnected) {
                if (host) host.remove();
                host = document.createElement('span');
                host.setAttribute('data-dsh-gup-live-host', '1');
                contentEl.appendChild(host);
                hostRef.current = host;
                setHostEl(host);
            }
            const textEl = contentEl.querySelector('[class*="runningText"]');
            const iconEl = contentEl.querySelector('[class*="runningIcon"]');
            const textW = textEl ? textEl.scrollWidth : 0;
            const iconW = iconEl ? iconEl.getBoundingClientRect().width : 14;
            syncColumnWidth(runningEl, iconW + 6 + textW + BREATHING_GAP);
        };
        syncHost();
        const container = document.querySelector(`[data-conversation-session="${CSS.escape(sessionId)}"]`);
        const observer = new MutationObserver(()=>{
            syncHost();
        });
        if (container) {
            observer.observe(container, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: [
                    'data-holding',
                    'class'
                ]
            });
        }
        return ()=>{
            observer.disconnect();
        };
    }, [
        running,
        snapshot,
        sessionId,
        liveTick
    ]);
    useEffect(()=>()=>{
            if (hostRef.current) {
                hostRef.current.remove();
                hostRef.current = null;
            }
            if (markedRunningRef.current) {
                markedRunningRef.current.removeAttribute('data-dsh-gup-live');
                markedRunningRef.current = null;
            }
        }, []);
    if (!hostEl || !snapshot) return null;
    return createPortal(h(GracefulUsagePill, {
        snapshot,
        t
    }), hostEl);
});
function createUsageResolver(store) {
    return (sessionId, turn, chatSnapshot, sessionStatsProj, tokenUsageProj, isRunning)=>store.resolve(sessionId, turn, chatSnapshot, sessionStatsProj, tokenUsageProj, isRunning);
}


//# sourceURL=components.ts
exports.GracefulUsagePill = GracefulUsagePill;
exports.TurnProcessRow = TurnProcessRow;
exports.TurnTailRow = TurnTailRow;
exports.InlineContextMeter = InlineContextMeter;
exports.LiveRunningBridge = LiveRunningBridge;
exports.DisableNativeActivityPill = DisableNativeActivityPill;
exports.DisableNativeUsagePill = DisableNativeUsagePill;
exports.createUsageResolver = createUsageResolver;

},
      4: function(require, exports, __jsx_runtime__, __mod) {
const {GracefulUsageStore} = __mod(2);
const {createUsageResolver, DisableNativeActivityPill, DisableNativeUsagePill, InlineContextMeter, LiveRunningBridge, TurnProcessRow, TurnTailRow} = __mod(3);
const {en, NS, zh} = __mod(1);
const inject = [
    'slots',
    'sessions',
    'uiConversation',
    'locale'
];
function apply(ctx) {
    const store = new GracefulUsageStore();
    const resolveUsage = createUsageResolver(store);
    ctx.effect(()=>ctx.locale.register(NS, {
            zh,
            en
        }), 'graceful-usage-panel: locale dictionaries');
    ctx.slots.inject('conversation.composer.dock', ()=>ctx.slots.register({
            name: 'conversation.composer.dock',
            id: 'activity',
            priority: -100
        }, DisableNativeActivityPill));
    ctx.slots.inject('conversation.composer.dock', ()=>ctx.slots.register({
            name: 'conversation.composer.dock',
            id: 'usage',
            priority: -100
        }, DisableNativeUsagePill));
    ctx.slots.inject('conversation.chat.node', ()=>ctx.slots.register({
            name: 'conversation.chat.node',
            key: 'turn-process',
            priority: -100,
            locale: NS,
            inject: ()=>({
                    resolveUsage
                })
        }, TurnProcessRow));
    ctx.slots.inject('conversation.chat.node', ()=>ctx.slots.register({
            name: 'conversation.chat.node',
            key: 'turn-tail',
            priority: -100,
            locale: 'chat',
            children: {
                'conversation.chat.turnTail': {
                    kind: 'list',
                    scope: 'session'
                },
                'conversation.chat.assistant-actions': {
                    kind: 'list',
                    scope: 'session'
                }
            }
        }, TurnTailRow));
    ctx.slots.inject('conversation.input.overlay', ()=>ctx.slots.register({
            name: 'conversation.input.overlay',
            id: 'graceful-usage-live-bridge',
            priority: -100,
            locale: NS,
            inject: ()=>({
                    resolveUsage
                })
        }, LiveRunningBridge));
    ctx.slots.inject('conversation.input.right', ()=>ctx.slots.register({
            name: 'conversation.input.right',
            id: 'graceful-context-meter',
            order: 100,
            locale: NS
        }, InlineContextMeter));
}


//# sourceURL=index.ts
exports.inject = inject;
exports.apply = apply;

}
    };
    function __mod(id) {
      if (__cache[id]) return __cache[id].exports;
      const m = { exports: {} };
      __cache[id] = m;
      __defs[id](require, m.exports, __jsx_runtime__, __mod);
      return m.exports;
    }
    const __entry = __mod(4);
    return {
      inject: __entry.inject,
      apply: __entry.apply,
    };
  },
  meta: () => ({
    stylesheets: {
      "src/client/styles.css": {
        text: () => "/* 优雅会话用量指示（Graceful Usage Panel）样式表\n * 完全复用 DeepSeek Harness 原生设计令牌（--dsw-* / --dsh-*），\n * 自动适配亮色/暗色主题与自定义字号，插件卸载时由 DocumentStyles 自动移除。\n */\n\n/* ── 已完成 / 已停止 / 处理失败行：固定左列 + 底部贯通分隔线 ── */\n.dsh-gup-process-row {\n  box-sizing: border-box;\n  display: flex;\n  align-items: center;\n  gap: 0;\n  width: 100%;\n  min-width: 0;\n  height: calc(33px + var(--dsh-content-font-delta, 0px));\n  padding: 0 0 8px;\n  border-bottom: 0.5px solid var(--dsw-alias-border-l2);\n}\n\n.dsh-gup-process-btn {\n  box-sizing: border-box;\n  flex: 0 0 var(--dsh-graceful-col-width, 172px);\n  width: var(--dsh-graceful-col-width, 172px);\n  min-width: var(--dsh-graceful-col-width, 172px);\n  height: auto;\n  padding: 0;\n  border: none;\n  border-bottom: none;\n  background: none;\n  color: var(--dsw-alias-label-tertiary);\n  font: inherit;\n  font-size: var(--dsh-content-font-size, 14px);\n  line-height: calc(24px + var(--dsh-content-font-delta, 0px));\n  cursor: pointer;\n  text-align: left;\n  display: flex;\n  align-items: center;\n  transition: color 100ms ease;\n}\n\n.dsh-gup-process-btn:disabled {\n  cursor: default;\n}\n\n@media (hover: hover) {\n  .dsh-gup-process-btn:hover:not(:disabled) {\n    color: var(--dsw-alias-label-secondary);\n  }\n}\n\n.dsh-gup-process-label {\n  min-width: 0;\n  overflow: hidden;\n  font-size: inherit;\n  line-height: calc(24px + var(--dsh-content-font-delta, 0px));\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.dsh-gup-duration-num {\n  font-family: var(--ds-font-family-code);\n  font-variant-numeric: tabular-nums;\n}\n\n.dsh-gup-chevron {\n  flex: none;\n  width: 14px;\n  height: 14px;\n  margin-left: 4px;\n  color: inherit;\n  transition: transform 100ms ease;\n}\n\n.dsh-gup-process-btn[data-open] .dsh-gup-chevron {\n  transform: rotate(180deg);\n}\n\n.dsh-gup-process-pill-slot {\n  flex: 1 1 0%;\n  min-width: 0;\n  display: inline-flex;\n  align-items: center;\n  overflow: hidden;\n}\n\n/* ── 运行中「深度求索中」行：零破坏官方结构，绝对定位实现 0px 垂直对齐 ── */\n[data-chat-running][data-dsh-gup-live=\"1\"] [class*=\"runningContent\"] {\n  position: relative !important;\n  width: 100% !important;\n}\n\n[data-dsh-gup-live-host=\"1\"] {\n  position: absolute !important;\n  left: var(--dsh-graceful-col-width, 172px) !important;\n  top: 50% !important;\n  transform: translateY(-50%) !important;\n  display: inline-flex !important;\n  align-items: center !important;\n  min-width: 0 !important;\n  max-width: calc(100% - var(--dsh-graceful-col-width, 172px)) !important;\n  z-index: 2 !important;\n}\n\n/* ── 优雅会话用量指示胶囊 ── */\n.dsh-gup-anchor {\n  display: inline-flex;\n  align-items: center;\n  min-width: 0;\n  max-width: 100%;\n  font-size: calc(var(--dsh-content-font-size-secondary, 13px) - 1px);\n  line-height: calc(20px + var(--dsh-content-font-delta-secondary, 0px));\n}\n\n.dsh-gup-pill {\n  box-sizing: border-box;\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  min-width: 0;\n  max-width: 100%;\n  height: calc(22px + var(--dsh-content-font-delta-secondary, 0px));\n  padding: 1px 8px;\n  border: none;\n  border-radius: var(--dsw-radius-sm);\n  background: transparent;\n  color: var(--dsw-alias-label-tertiary);\n  font: inherit;\n  font-variant-numeric: tabular-nums;\n  line-height: inherit;\n  white-space: nowrap;\n  cursor: pointer;\n  transition: background-color 120ms ease, color 120ms ease;\n}\n\n.dsh-gup-pill svg {\n  width: 14px;\n  height: 14px;\n  flex: none;\n}\n\n.dsh-gup-pill[data-live=\"1\"] {\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dsh-gup-pill[aria-expanded=\"true\"] {\n  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-secondary);\n}\n\n@media (hover: hover) {\n  .dsh-gup-pill:hover {\n    background: var(--dsw-alias-interactive-bg-hover);\n    color: var(--dsw-alias-label-secondary);\n  }\n}\n\n.dsh-gup-pill-label {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.dsh-gup-sep {\n  color: var(--dsw-alias-separator-primary);\n  margin: 0 5px;\n}\n\n/* ── 复刻官方 TurnTailNodeView / MessageIconActions（仅去除原生消耗按钮） ── */\n.dsh-gup-turn-tail {\n  display: flex;\n  flex-direction: column;\n  gap: 16px;\n}\n\n.dsh-gup-msg-actions {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  margin-top: 4px;\n  margin-left: -6px;\n  min-height: 28px;\n}\n\n.dsh-gup-msg-action {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: calc(28px + var(--dsh-content-font-delta, 0px));\n  height: calc(28px + var(--dsh-content-font-delta, 0px));\n  padding: 6px;\n  border: none;\n  border-radius: var(--dsw-radius-sm);\n  background: transparent;\n  color: var(--dsw-alias-label-tertiary);\n  cursor: pointer;\n  transition: background-color 100ms ease, color 100ms ease;\n}\n\n.dsh-gup-msg-action svg {\n  width: calc(15px + var(--dsh-content-font-delta, 0px));\n  height: calc(15px + var(--dsh-content-font-delta, 0px));\n  flex: none;\n}\n\n.dsh-gup-msg-action[data-unavailable] {\n  opacity: 0.45;\n  cursor: default;\n}\n\n@media (hover: hover) {\n  .dsh-gup-msg-action:hover:not([data-unavailable]) {\n    background: var(--dsw-alias-interactive-bg-hover);\n    color: var(--dsw-alias-label-secondary);\n  }\n}\n\n.dsh-gup-msg-end-info {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  margin-left: 4px;\n}\n\n.dsh-gup-msg-clock {\n  color: var(--dsw-alias-label-tertiary);\n  font-size: calc(var(--dsh-content-font-size-secondary, 13px) - 1px);\n  font-variant-numeric: tabular-nums;\n  line-height: calc(20px + var(--dsh-content-font-delta-secondary, 0px));\n  white-space: nowrap;\n  user-select: none;\n}\n\n.dsh-gup-sr-only {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  padding: 0;\n  margin: -1px;\n  overflow: hidden;\n  clip: rect(0, 0, 0, 0);\n  white-space: nowrap;\n  border: 0;\n}\n\n/* ── 优雅会话用量详情弹窗（贴合官方 stat-dialog 视觉语言） ── */\n.dsh-gup-dialog {\n  position: fixed;\n  z-index: 1100;\n  box-sizing: border-box;\n  width: max-content;\n  min-width: min(312px, calc(100vw - 24px));\n  max-width: min(440px, calc(100vw - 24px));\n  max-height: calc(100dvh - 24px);\n  overflow-x: hidden;\n  overflow-y: auto;\n  padding: 15px 16px;\n  border: 0.5px solid var(--dsw-alias-border-l1);\n  border-radius: var(--dsw-radius-lg);\n  background: var(--dsw-specific-menu);\n  backdrop-filter: var(--dsw-menu-backdrop-filter);\n  box-shadow: var(--dsw-elevation-prominent);\n  font-size: 12px;\n  line-height: 18px;\n  color: var(--dsw-alias-label-secondary);\n  cursor: default;\n}\n\n.dsh-gup-dialog-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n  color: var(--dsw-alias-label-primary);\n  font-weight: 500;\n}\n\n.dsh-gup-dialog-head-label {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n}\n\n.dsh-gup-dialog-head-label svg {\n  width: 14px;\n  height: 14px;\n  flex: none;\n}\n\n.dsh-gup-dialog-head-value {\n  font-variant-numeric: tabular-nums;\n  white-space: nowrap;\n}\n\n.dsh-gup-rule {\n  margin: 8px 0 10px;\n  border-top: 0.5px solid var(--dsw-alias-border-l2);\n}\n\n.dsh-gup-section {\n  margin-top: 12px;\n  padding-top: 10px;\n  border-top: 0.5px solid var(--dsw-alias-border-l2);\n}\n\n.dsh-gup-section-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  margin-bottom: 7px;\n  color: var(--dsw-alias-label-primary);\n  font-weight: 500;\n}\n\n.dsh-gup-badge {\n  display: inline-flex;\n  align-items: center;\n  padding: 0 6px;\n  height: 18px;\n  border-radius: 999px;\n  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11px;\n  font-weight: 400;\n  line-height: 18px;\n  white-space: nowrap;\n}\n\n.dsh-gup-badge[data-status=\"running\"] {\n  color: var(--dsw-alias-label-deep-diving, #3b82f6);\n}\n\n.dsh-gup-badge[data-status=\"stopped\"],\n.dsh-gup-badge[data-status=\"error\"] {\n  color: var(--dsw-alias-state-error-primary, #d97706);\n}\n\n.dsh-gup-details {\n  display: grid;\n  grid-template-columns: minmax(78px, auto) minmax(0, 1fr);\n  gap: 5px 16px;\n  margin: 0;\n  color: var(--dsw-alias-label-tertiary);\n}\n\n.dsh-gup-details dt,\n.dsh-gup-details dd {\n  min-width: 0;\n  margin: 0;\n}\n\n.dsh-gup-details dd {\n  color: var(--dsw-alias-label-secondary);\n  font-variant-numeric: tabular-nums;\n  text-align: right;\n}\n\n.dsh-gup-route {\n  overflow-wrap: anywhere;\n}\n\n.dsh-gup-subnote {\n  color: var(--dsw-alias-label-tertiary);\n  white-space: nowrap;\n}\n\n.dsh-gup-footnote {\n  margin-top: 10px;\n  padding-top: 8px;\n  border-top: 0.5px solid var(--dsw-alias-border-l2);\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 11px;\n  line-height: 16px;\n}\n\n/* ── 上下文用量指示器（移至输入框内模型选择器左侧） ── */\n.dsh-gup-ctx-root {\n  display: inline-flex;\n  align-items: center;\n  flex: none;\n}\n\n.dsh-gup-ctx-trigger {\n  box-sizing: border-box;\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  flex: none;\n  height: 28px;\n  padding: 0 8px;\n  border: none;\n  border-radius: var(--dsw-radius-sm);\n  background: transparent;\n  color: var(--dsw-alias-label-tertiary);\n  font-family: inherit;\n  font-size: calc(var(--dsh-content-font-size-secondary, 13px) - 1px);\n  font-weight: 400;\n  font-variant-numeric: tabular-nums;\n  line-height: calc(20px + var(--dsh-content-font-delta-secondary, 0px));\n  white-space: nowrap;\n  cursor: pointer;\n  transition: background-color 120ms ease, color 120ms ease;\n}\n\n.dsh-gup-ctx-trigger svg {\n  width: 14px;\n  height: 14px;\n  flex: none;\n}\n\n.dsh-gup-ctx-trigger[aria-expanded=\"true\"] {\n  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-secondary);\n}\n\n@media (hover: hover) {\n  .dsh-gup-ctx-trigger:hover {\n    background: var(--dsw-alias-interactive-bg-hover);\n    color: var(--dsw-alias-label-secondary);\n  }\n}\n\n.dsh-gup-ctx-reading {\n  white-space: nowrap;\n}\n\n.dsh-gup-ctx-track {\n  fill: none;\n  stroke: var(--dsw-alias-border-l3);\n  stroke-width: 2;\n}\n\n.dsh-gup-ctx-fill {\n  fill: none;\n  stroke: var(--dsw-alias-label-tertiary);\n  stroke-width: 2;\n  stroke-linecap: round;\n}\n\n.dsh-gup-ctx-dialog {\n  position: fixed;\n  z-index: 1100;\n  box-sizing: border-box;\n  width: min(264px, calc(100vw - 24px));\n  max-width: calc(100vw - 24px);\n  max-height: calc(100dvh - 12px - max(12px, var(--dsh-frame-overlay-top, 12px)));\n  overflow-x: hidden;\n  overflow-y: auto;\n  padding: 12px;\n  border: 0;\n  border-radius: var(--dsw-radius-lg);\n  background: var(--dsw-specific-menu);\n  backdrop-filter: var(--dsw-menu-backdrop-filter);\n  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);\n  box-shadow: var(--dsw-elevation-prominent);\n  --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);\n  --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);\n  font-size: 12px;\n  line-height: 20px;\n  color: var(--dsw-alias-label-secondary);\n  cursor: default;\n}\n\n.dsh-gup-ctx-header {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.dsh-gup-ctx-headline {\n  color: var(--dsw-alias-label-tertiary);\n}\n\n.dsh-gup-ctx-headline:empty {\n  display: none;\n}\n\n.dsh-gup-ctx-percent {\n  font-weight: 500;\n  color: var(--dsw-alias-label-primary);\n}\n\n.dsh-gup-ctx-figures {\n  margin-left: auto;\n  font-weight: 500;\n  font-variant-numeric: tabular-nums;\n  color: var(--dsw-alias-label-primary);\n}\n\n.dsh-gup-ctx-bar {\n  display: flex;\n  gap: 1px;\n  margin: 10px 0 12px;\n  height: 4px;\n  border-radius: 999px;\n  background: var(--dsw-alias-interactive-bg-hover);\n  overflow: hidden;\n}\n\n.dsh-gup-ctx-segment {\n  flex: none;\n  min-width: 2px;\n  height: 100%;\n  border-radius: 1px;\n  background: var(--meter-tint, var(--dsw-alias-label-tertiary));\n}\n\n.dsh-gup-ctx-swatch {\n  display: inline-block;\n  margin-right: 6px;\n  width: 8px;\n  height: 8px;\n  border-radius: 2px;\n  background: var(--meter-tint);\n  vertical-align: baseline;\n}\n\n.dsh-gup-ctx-tone-system {\n  --meter-tint: var(--dsw-alias-chart-system);\n}\n\n.dsh-gup-ctx-tone-tools {\n  --meter-tint: var(--dsw-alias-chart-tools);\n}\n\n.dsh-gup-ctx-tone-messages {\n  --meter-tint: var(--dsw-alias-chart-messages);\n}\n\n.dsh-gup-ctx-rows {\n  margin: 6px 0 0;\n}\n\n.dsh-gup-ctx-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 2px 0;\n}\n\n.dsh-gup-ctx-row dt {\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dsh-gup-ctx-row dd {\n  margin: 0;\n  font-variant-numeric: tabular-nums;\n  color: var(--dsw-alias-label-primary);\n}\n\n/* ── 隐藏原生底部 ContextMeter，收起空 dock 并略微下移输入框 ── */\n[data-composer-dock] > :not([data-slot]) {\n  display: none !important;\n}\n\n[data-composer-dock]:not(:has(> [data-slot]:not(:empty))) {\n  padding-top: 0 !important;\n  min-height: 0 !important;\n  height: 0 !important;\n  overflow: hidden !important;\n}\n\n/* 原生底栏占 26px + 4px 底边距 = 30px；收起空 dock 后给卡片保留 8px 底边距（净下移 22px） */\n[data-conversation-content]:not([data-content-phase=\"hero\"]) [data-composer-seat]:has([data-composer-dock]:not(:has(> [data-slot]:not(:empty)))) [data-composer-card] {\n  margin-bottom: 4px;\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .dsh-gup-process-btn,\n  .dsh-gup-chevron,\n  .dsh-gup-pill,\n  .dsh-gup-msg-action,\n  .dsh-gup-ctx-trigger {\n    transition: none;\n  }\n}\n"
      }
    }
  })
});
