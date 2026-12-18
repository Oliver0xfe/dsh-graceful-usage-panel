export const NS = 'graceful-usage'

export const zh = {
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
  'number.million': '{value}M',
} as const

export const en: Record<keyof typeof zh, string> = {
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
  'number.million': '{value}M',
}

export type TranslateFn = (key: string, params?: Record<string, unknown>) => string

export function formatCompactTokens(value: number, t: TranslateFn): string {
  const safe = Math.max(0, Number.isFinite(value) ? value : 0)
  const scaled = (candidate: number): string =>
    candidate >= 100 ? String(Math.round(candidate)) : String(Math.round(candidate * 10) / 10)
  if (safe < 1_000) return String(Math.round(safe))
  if (safe < 1_000_000) return t('token.compactK', { value: scaled(safe / 1_000) })
  return t('token.compactM', { value: scaled(safe / 1_000_000) })
}

export function formatExactTokens(value: number, t: TranslateFn): string {
  const safe = Math.max(0, Math.round(Number.isFinite(value) ? value : 0))
  const digits = String(safe)
  const groups: string[] = []
  for (let end = digits.length; end > 0; end -= 3) {
    groups.unshift(digits.slice(Math.max(0, end - 3), end))
  }
  return t('token.exact', { count: groups.join(t('number.groupSeparator')) })
}

export function formatTokenCount(value: number, t: TranslateFn): string {
  const safe = Math.max(0, Math.round(Number.isFinite(value) ? value : 0))
  const digits = String(safe)
  const groups: string[] = []
  for (let end = digits.length; end > 0; end -= 3) {
    groups.unshift(digits.slice(Math.max(0, end - 3), end))
  }
  return groups.join(t('number.groupSeparator'))
}

export function formatCacheHitPercent(
  cacheReadTokens: number,
  promptTokens: number,
  decimalPlaces: 0 | 1 = 0,
): string | null {
  if (!Number.isFinite(cacheReadTokens) || !Number.isFinite(promptTokens) || promptTokens <= 0) {
    return null
  }
  const clamped = Math.max(0, Math.min(cacheReadTokens, promptTokens))
  const missed = promptTokens - clamped
  if (missed === 0) return '100'
  const factor = decimalPlaces === 0 ? 100 : 1000
  const rounded = Math.floor((clamped * factor) / promptTokens)
  if (rounded < factor) {
    if (decimalPlaces === 0) return String(rounded)
    const whole = Math.floor(rounded / 10)
    const tenths = rounded % 10
    return tenths === 0 ? String(whole) : `${whole}.${tenths}`
  }
  // Never round a partial cache hit up to 100%
  const pct = (clamped / promptTokens) * 100
  return pct.toFixed(2).replace(/\.?0+$/, '')
}

export function formatTps(decodeTokens: number, decodeMs: number): number | null {
  if (!Number.isFinite(decodeTokens) || !Number.isFinite(decodeMs) || decodeTokens <= 0 || decodeMs <= 0) {
    return null
  }
  const raw = decodeTokens / (decodeMs / 1000)
  if (!Number.isFinite(raw) || raw <= 0) return null
  if (raw >= 100) return Math.round(raw)
  return Math.round(raw * 10) / 10
}

export function formatDuration(ms: number, t: TranslateFn): string {
  const safe = Math.max(0, Number.isFinite(ms) ? ms : 0)
  const s = safe / 1000
  if (s < 60) {
    const rounded = Math.round(s * 10) / 10
    return t('duration.seconds', { seconds: rounded })
  }
  const whole = Math.round(s)
  const hours = Math.floor(whole / 3600)
  const minutes = Math.floor((whole % 3600) / 60)
  const seconds = whole % 60
  if (hours > 0) {
    return t('duration.hours', { hours, minutes, seconds })
  }
  return t('duration.minutes', { minutes, seconds })
}

export interface RunDurationPart {
  readonly text: string
  readonly numeric: boolean
}

export function formatRunDurationParts(ms: number, t: TranslateFn): RunDurationPart[] {
  const totalSeconds = Math.max(1, Math.floor(Math.max(0, ms) / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const parts: RunDurationPart[] = []
  if (hours > 0) {
    parts.push({ text: String(hours), numeric: true })
    parts.push({ text: t('duration.hourUnit'), numeric: false })
  }
  if (hours > 0 || minutes > 0) {
    parts.push({ text: String(minutes), numeric: true })
    parts.push({ text: t('duration.minuteUnit'), numeric: false })
  }
  parts.push({ text: String(seconds), numeric: true })
  parts.push({ text: t('duration.secondUnit'), numeric: false })
  return parts
}

export function formatMessageClock(time: number | undefined, t: TranslateFn): string | null {
  if (typeof time !== 'number' || !Number.isFinite(time) || time <= 0) return null
  const date = new Date(time)
  if (Number.isNaN(date.getTime())) return null
  const now = new Date()
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  const sameDay = date.getFullYear() === now.getFullYear()
    && date.getMonth() === now.getMonth()
    && date.getDate() === now.getDate()
  if (sameDay) return `${hh}:${mm}`
  const month = date.getMonth() + 1
  const day = date.getDate()
  if (date.getFullYear() === now.getFullYear()) {
    return `${t('clock.md', { m: month, d: day })} ${hh}:${mm}`
  }
  return `${t('clock.ymd', { y: date.getFullYear(), m: month, d: day })} ${hh}:${mm}`
}

export function extractAssistantText(blocks: readonly { kind?: string; text?: string }[] | undefined): string {
  if (!Array.isArray(blocks)) return ''
  const parts: string[] = []
  for (const block of blocks) {
    if (block && block.kind === 'text' && typeof block.text === 'string' && block.text.trim() !== '') {
      parts.push(block.text)
    }
  }
  return parts.join('\n\n')
}
