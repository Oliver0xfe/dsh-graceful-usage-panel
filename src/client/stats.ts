export interface TokenBuckets {
  uncachedInputTokens: number
  cacheReadTokens: number
  cacheWriteTokens: number
  outputTokens: number
  reasoningTokens: number
  hasCacheRead: boolean
  hasCacheWrite: boolean
  hasReasoning: boolean
  hasAnyTokens: boolean
}

export interface TimingBuckets {
  llmMs: number
  toolMs: number
  ttftMs: number
  ttftSteps: number
  decodeMs: number
  decodeTokens: number
}

export type TurnDisplayStatus = 'completed' | 'running' | 'stopped' | 'error'

export interface TurnDeltaStats {
  turn: number
  status: TurnDisplayStatus
  steps: number
  timing: TimingBuckets
  tokens: TokenBuckets
  routes: readonly string[]
}

export interface CumulativeMetrics {
  turns: number
  /** 本轮步数（每轮重新从 1 计数），用于胶囊文案。 */
  currentTurnSteps: number
  /** 全会话累计总步数。 */
  totalSteps: number
  timing: TimingBuckets
  tokens: TokenBuckets
  routes: readonly string[]
  partialWindow: boolean
}

export interface UsageViewSnapshot {
  turn: number
  isLive: boolean
  turnStats: TurnDeltaStats
  session: CumulativeMetrics
}

interface SessionProjectionStats {
  turns: number
  steps: number
  llmMs: number
  toolMs: number
  ttftMs: number
  ttftSteps: number
  decodeMs: number
  decodeTokens: number
}

interface ProjectionTokenUsage {
  uncachedInputTokens: number
  outputTokens: number
  cacheReadTokens: number
  cacheWriteTokens: number
}

const STORAGE_PREFIX = 'dsh-graceful-usage-v1:'
const MAX_PERSISTED_TURNS = 120

export function emptyTokenBuckets(): TokenBuckets {
  return {
    uncachedInputTokens: 0,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
    outputTokens: 0,
    reasoningTokens: 0,
    hasCacheRead: false,
    hasCacheWrite: false,
    hasReasoning: false,
    hasAnyTokens: false,
  }
}

export function emptyTimingBuckets(): TimingBuckets {
  return {
    llmMs: 0,
    toolMs: 0,
    ttftMs: 0,
    ttftSteps: 0,
    decodeMs: 0,
    decodeTokens: 0,
  }
}

export function totalTokensOf(tokens: TokenBuckets): number {
  return tokens.uncachedInputTokens + tokens.cacheReadTokens + tokens.cacheWriteTokens + tokens.outputTokens
}

export function promptTokensOf(tokens: TokenBuckets): number {
  return tokens.uncachedInputTokens + tokens.cacheReadTokens + tokens.cacheWriteTokens
}

function nonNegFinite(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0
}

function cloneTokens(src: TokenBuckets): TokenBuckets {
  return {
    uncachedInputTokens: src.uncachedInputTokens,
    cacheReadTokens: src.cacheReadTokens,
    cacheWriteTokens: src.cacheWriteTokens,
    outputTokens: src.outputTokens,
    reasoningTokens: src.reasoningTokens,
    hasCacheRead: src.hasCacheRead,
    hasCacheWrite: src.hasCacheWrite,
    hasReasoning: src.hasReasoning,
    hasAnyTokens: src.hasAnyTokens,
  }
}

function cloneTiming(src: TimingBuckets): TimingBuckets {
  return {
    llmMs: src.llmMs,
    toolMs: src.toolMs,
    ttftMs: src.ttftMs,
    ttftSteps: src.ttftSteps,
    decodeMs: src.decodeMs,
    decodeTokens: src.decodeTokens,
  }
}

function addTokens(target: TokenBuckets, delta: TokenBuckets): void {
  target.uncachedInputTokens += delta.uncachedInputTokens
  target.cacheReadTokens += delta.cacheReadTokens
  target.cacheWriteTokens += delta.cacheWriteTokens
  target.outputTokens += delta.outputTokens
  target.reasoningTokens += delta.reasoningTokens
  if (delta.hasCacheRead) target.hasCacheRead = true
  if (delta.hasCacheWrite) target.hasCacheWrite = true
  if (delta.hasReasoning) target.hasReasoning = true
  if (delta.hasAnyTokens) target.hasAnyTokens = true
}

function subTokens(base: TokenBuckets, delta: TokenBuckets): TokenBuckets {
  const uncachedInputTokens = Math.max(0, base.uncachedInputTokens - delta.uncachedInputTokens)
  const cacheReadTokens = Math.max(0, base.cacheReadTokens - delta.cacheReadTokens)
  const cacheWriteTokens = Math.max(0, base.cacheWriteTokens - delta.cacheWriteTokens)
  const outputTokens = Math.max(0, base.outputTokens - delta.outputTokens)
  const reasoningTokens = Math.max(0, base.reasoningTokens - delta.reasoningTokens)
  const sum = uncachedInputTokens + cacheReadTokens + cacheWriteTokens + outputTokens
  return {
    uncachedInputTokens,
    cacheReadTokens,
    cacheWriteTokens,
    outputTokens,
    reasoningTokens,
    hasCacheRead: base.hasCacheRead && cacheReadTokens > 0,
    hasCacheWrite: base.hasCacheWrite && cacheWriteTokens > 0,
    hasReasoning: base.hasReasoning && reasoningTokens > 0,
    hasAnyTokens: sum > 0,
  }
}

function addTiming(target: TimingBuckets, delta: TimingBuckets): void {
  target.llmMs += delta.llmMs
  target.toolMs += delta.toolMs
  target.ttftMs += delta.ttftMs
  target.ttftSteps += delta.ttftSteps
  target.decodeMs += delta.decodeMs
  target.decodeTokens += delta.decodeTokens
}

function subTiming(base: TimingBuckets, delta: TimingBuckets): TimingBuckets {
  const ttftSteps = Math.max(0, base.ttftSteps - delta.ttftSteps)
  return {
    llmMs: Math.max(0, base.llmMs - delta.llmMs),
    toolMs: Math.max(0, base.toolMs - delta.toolMs),
    ttftMs: ttftSteps > 0 ? Math.max(0, base.ttftMs - delta.ttftMs) : 0,
    ttftSteps,
    decodeMs: Math.max(0, base.decodeMs - delta.decodeMs),
    decodeTokens: Math.max(0, base.decodeTokens - delta.decodeTokens),
  }
}

function extractUsageBuckets(usage: unknown): TokenBuckets | null {
  if (typeof usage !== 'object' || usage === null) return null
  const u = usage as Record<string, unknown>
  const uncached = nonNegFinite(u.uncachedInputTokens ?? u.inputTokens)
  const output = nonNegFinite(u.outputTokens)
  const hasCacheRead = typeof u.cacheReadTokens === 'number' && Number.isFinite(u.cacheReadTokens)
  const hasCacheWrite = typeof u.cacheWriteTokens === 'number' && Number.isFinite(u.cacheWriteTokens)
  const hasReasoning = typeof u.reasoningTokens === 'number' && Number.isFinite(u.reasoningTokens)
  const cacheRead = hasCacheRead ? nonNegFinite(u.cacheReadTokens) : 0
  const cacheWrite = hasCacheWrite ? nonNegFinite(u.cacheWriteTokens) : 0
  const reasoning = hasReasoning ? Math.min(nonNegFinite(u.reasoningTokens), output) : 0
  const sum = uncached + cacheRead + cacheWrite + output
  if (sum <= 0) return null
  return {
    uncachedInputTokens: uncached,
    cacheReadTokens: cacheRead,
    cacheWriteTokens: cacheWrite,
    outputTokens: output,
    reasoningTokens: reasoning,
    hasCacheRead,
    hasCacheWrite,
    hasReasoning,
    hasAnyTokens: true,
  }
}

function collectToolMsFromBlock(block: unknown): number {
  if (typeof block !== 'object' || block === null) return 0
  const b = block as Record<string, unknown>
  if (b.kind === 'tool-result') {
    let total = 0
    if (typeof b.time === 'number' && typeof b.callTime === 'number' && Number.isFinite(b.time) && Number.isFinite(b.callTime)) {
      total += Math.max(0, b.time - b.callTime)
    }
    if (Array.isArray(b.subCalls)) {
      for (const child of b.subCalls) total += collectToolMsFromBlock(child)
    }
    return total
  }
  return 0
}

function deriveTurnStatus(turnLocation: any): TurnDisplayStatus {
  if (!turnLocation) return 'completed'
  if (turnLocation.status === 'open') return 'running'
  const reasonKind = turnLocation.end?.data?.reason?.kind
  if (reasonKind === 'aborted' || reasonKind === 'interrupted') return 'stopped'
  if (reasonKind === 'error') return 'error'
  return 'completed'
}

/**
 * 计算单轮精确增量统计（同时支持已完成、运行中、已停止、处理失败）。
 */
export function computeTurnDelta(chatSnapshot: any, turnNum: number): TurnDeltaStats {
  const timing = emptyTimingBuckets()
  const tokens = emptyTokenBuckets()
  const routes = new Set<string>()
  const turnLocation = chatSnapshot?.timeline?.turns?.get(turnNum)
  const status = deriveTurnStatus(turnLocation)
  const stepsList: any[] = Array.isArray(turnLocation?.steps) ? turnLocation.steps : []

  let steps = 0
  for (const step of stepsList) {
    const assistant = step?.data?.get?.('assistant-step')
    const finalNode = assistant?.finalNode
    const hasStarted = step?.status === 'closed' || step?.start !== undefined || assistant !== undefined
    if (hasStarted) steps += 1

    if (finalNode) {
      const t = finalNode.timing
      if (t && typeof t.stepStartTime === 'number' && typeof t.completedTime === 'number') {
        timing.llmMs += Math.max(0, t.completedTime - t.stepStartTime)
      }
      if (t && typeof t.stepStartTime === 'number' && typeof t.firstTokenTime === 'number') {
        timing.ttftMs += Math.max(0, t.firstTokenTime - t.stepStartTime)
        timing.ttftSteps += 1
        const stepUsage = extractUsageBuckets(finalNode.usage ?? assistant?.usage)
        if (t.firstTokenTime !== null && stepUsage && stepUsage.outputTokens > 0) {
          timing.decodeMs += Math.max(0, t.completedTime - t.firstTokenTime)
          timing.decodeTokens += stepUsage.outputTokens
        }
      }
      const meta = finalNode.providerMetadata ?? finalNode.requestConfig
      if (meta && typeof meta.provider === 'string' && typeof meta.model === 'string' && meta.provider && meta.model) {
        routes.add(`${meta.provider}/${meta.model}`)
      }
    } else if (assistant && step?.status === 'open' && typeof step?.start?.time === 'number') {
      // 运行中的当前步：先计入已流逝的模型思考/生成时间
      const elapsed = Math.max(0, Date.now() - step.start.time)
      if (elapsed > 0 && elapsed < 3_600_000) {
        timing.llmMs += elapsed
      }
    }
  }

  // 工具耗时：遍历本轮已物化的 tool-call 节点
  const nodeKeys: readonly string[] = chatSnapshot?.locations?.getTurn?.(turnNum) ?? []
  const nodeStore = chatSnapshot?.nodes
  for (const key of nodeKeys) {
    const node = nodeStore?.get?.(key)
    if (!node) continue
    if (node.kind === 'tool-call') {
      timing.toolMs += collectToolMsFromBlock(node.data?.root)
    } else if (node.kind === 'assistant-step' && !node.data?.finalNode) {
      const meta = node.data?.requestConfig
      if (meta && typeof meta.provider === 'string' && typeof meta.model === 'string' && meta.provider && meta.model) {
        routes.add(`${meta.provider}/${meta.model}`)
      }
    }
  }

  // Token 分桶：已结束轮优先采用官方 deriveTurnTokenUsage 精确结果
  const officialTurnUsage = turnLocation?.data?.get?.('turn-tail')?.tokenUsage
  const officialBuckets = extractUsageBuckets(officialTurnUsage)
  if (officialBuckets) {
    Object.assign(tokens, officialBuckets)
    if (Array.isArray(officialTurnUsage.routes)) {
      for (const r of officialTurnUsage.routes) {
        if (r && typeof r.provider === 'string' && typeof r.model === 'string' && r.provider && r.model) {
          routes.add(`${r.provider}/${r.model}`)
        }
      }
    }
  } else {
    for (const step of stepsList) {
      const assistant = step?.data?.get?.('assistant-step')
      const stepBuckets = extractUsageBuckets(assistant?.finalNode?.usage ?? assistant?.usage)
      if (stepBuckets) addTokens(tokens, stepBuckets)
    }
  }

  return {
    turn: turnNum,
    status,
    steps,
    timing,
    tokens,
    routes: [...routes],
  }
}

function projectToTokens(proj: ProjectionTokenUsage | undefined): TokenBuckets {
  if (!proj) return emptyTokenBuckets()
  const uncachedInputTokens = nonNegFinite(proj.uncachedInputTokens)
  const cacheReadTokens = nonNegFinite(proj.cacheReadTokens)
  const cacheWriteTokens = nonNegFinite(proj.cacheWriteTokens)
  const outputTokens = nonNegFinite(proj.outputTokens)
  const sum = uncachedInputTokens + cacheReadTokens + cacheWriteTokens + outputTokens
  return {
    uncachedInputTokens,
    cacheReadTokens,
    cacheWriteTokens,
    outputTokens,
    reasoningTokens: 0,
    hasCacheRead: cacheReadTokens > 0,
    hasCacheWrite: cacheWriteTokens > 0,
    hasReasoning: false,
    hasAnyTokens: sum > 0,
  }
}

function projectToTiming(proj: SessionProjectionStats | undefined): TimingBuckets {
  if (!proj) return emptyTimingBuckets()
  return {
    llmMs: nonNegFinite(proj.llmMs),
    toolMs: nonNegFinite(proj.toolMs),
    ttftMs: nonNegFinite(proj.ttftMs),
    ttftSteps: nonNegFinite(proj.ttftSteps),
    decodeMs: nonNegFinite(proj.decodeMs),
    decodeTokens: nonNegFinite(proj.decodeTokens),
  }
}

/**
 * 会话级历史快照持久化与每轮累计还原管理器。
 */
export class GracefulUsageStore {
  private readonly cache = new Map<string, Map<number, CumulativeMetrics>>()

  private readPersisted(sessionId: string): Map<number, CumulativeMetrics> {
    let map = this.cache.get(sessionId)
    if (map) return map
    map = new Map()
    this.cache.set(sessionId, map)
    try {
      const raw = window.sessionStorage.getItem(STORAGE_PREFIX + sessionId)
      if (raw) {
        const parsed = JSON.parse(raw) as Array<[number, CumulativeMetrics]>
        if (Array.isArray(parsed)) {
          for (const [turnNum, snap] of parsed) {
            if (typeof turnNum === 'number' && snap && typeof snap.turns === 'number') {
              map.set(turnNum, snap)
            }
          }
        }
      }
    } catch {
      // 忽略隐私模式或存储限额异常
    }
    return map
  }

  private persist(sessionId: string, map: Map<number, CumulativeMetrics>): void {
    try {
      const entries = [...map.entries()]
        .sort((a, b) => a[0] - b[0])
        .slice(-MAX_PERSISTED_TURNS)
      window.sessionStorage.setItem(STORAGE_PREFIX + sessionId, JSON.stringify(entries))
    } catch {
      // 忽略写入失败
    }
  }

  /**
   * 为指定轮次生成（或命中定格缓存）优雅用量视图快照。
   */
  resolve(
    sessionId: string,
    targetTurn: number,
    chatSnapshot: any,
    sessionStatsProj: SessionProjectionStats | undefined,
    tokenUsageProj: ProjectionTokenUsage | undefined,
    isRunning: boolean,
  ): UsageViewSnapshot {
    const persisted = this.readPersisted(sessionId)
    const turnOrder: number[] = Array.isArray(chatSnapshot?.timeline?.turnOrder) && chatSnapshot.timeline.turnOrder.length > 0
      ? chatSnapshot.timeline.turnOrder
      : [targetTurn]

    const deltas = new Map<number, TurnDeltaStats>()
    let closedTurnsSum = 0
    let closedStepsSum = 0
    const closedTiming = emptyTimingBuckets()
    const closedTokens = emptyTokenBuckets()
    const closedRoutes = new Set<string>()

    for (const tNum of turnOrder) {
      const delta = computeTurnDelta(chatSnapshot, tNum)
      deltas.set(tNum, delta)
      if (delta.status !== 'running') {
        closedTurnsSum += 1
        closedStepsSum += delta.steps
        addTiming(closedTiming, delta.timing)
        addTokens(closedTokens, delta.tokens)
        for (const r of delta.routes) closedRoutes.add(r)
      }
    }

    const lastTurnNum = turnOrder[turnOrder.length - 1]
    let openTurnNum: number | undefined
    for (let i = turnOrder.length - 1; i >= 0; i--) {
      if (chatSnapshot?.timeline?.turns?.get(turnOrder[i])?.status === 'open') {
        openTurnNum = turnOrder[i]
        break
      }
    }
    const hasOpenTurn = openTurnNum !== undefined

    const targetDelta = deltas.get(targetTurn) ?? computeTurnDelta(chatSnapshot, targetTurn)
    const isLive = targetDelta.status === 'running' || targetTurn === openTurnNum

    // 全会话权威基准（来自 Host 的 whole-log 投影，与 targetTurn 无关，确保各轮快照一致）
    const wholeTurns = Math.max(
      typeof sessionStatsProj?.turns === 'number' ? sessionStatsProj.turns : 0,
      closedTurnsSum,
      lastTurnNum,
    )
    const wholeTiming = projectToTiming(sessionStatsProj)
    const wholeTokens = projectToTokens(tokenUsageProj)

    // 合并当前运行中未闭合轮次的实时增量（让“深度求索中”实时推进，同时不影响历史轮锚点）
    const liveTiming = cloneTiming(wholeTiming)
    const liveTokens = cloneTokens(wholeTokens)
    let liveTotalSteps = Math.max(
      typeof sessionStatsProj?.steps === 'number' ? sessionStatsProj.steps : 0,
      closedStepsSum,
    )
    let liveTurns = wholeTurns

    if (hasOpenTurn && openTurnNum !== undefined) {
      const openDelta = deltas.get(openTurnNum) ?? computeTurnDelta(chatSnapshot, openTurnNum)
      const openTurn = chatSnapshot?.timeline?.turns?.get(openTurnNum)
      const openSteps: any[] = Array.isArray(openTurn?.steps) ? openTurn.steps : []
      let openClosedSteps = 0
      const openClosedTiming = emptyTimingBuckets()
      const openClosedTokens = emptyTokenBuckets()
      let pendingLlmMs = 0
      for (const s of openSteps) {
        if (s?.status === 'closed') {
          openClosedSteps += 1
          const a = s?.data?.get?.('assistant-step')?.finalNode
          if (a?.timing && typeof a.timing.stepStartTime === 'number' && typeof a.timing.completedTime === 'number') {
            openClosedTiming.llmMs += Math.max(0, a.timing.completedTime - a.timing.stepStartTime)
          }
          if (a?.timing && typeof a.timing.stepStartTime === 'number' && typeof a.timing.firstTokenTime === 'number') {
            openClosedTiming.ttftMs += Math.max(0, a.timing.firstTokenTime - a.timing.stepStartTime)
            openClosedTiming.ttftSteps += 1
            const u = extractUsageBuckets(a.usage)
            if (a.timing.firstTokenTime !== null && u && u.outputTokens > 0) {
              openClosedTiming.decodeMs += Math.max(0, a.timing.completedTime - a.timing.firstTokenTime)
              openClosedTiming.decodeTokens += u.outputTokens
            }
          }
          const u = extractUsageBuckets(s?.data?.get?.('assistant-step')?.usage)
          if (u) addTokens(openClosedTokens, u)
        } else if (s?.status === 'open') {
          if (typeof s?.start?.time === 'number') {
            pendingLlmMs += Math.max(0, Math.min(3_600_000, Date.now() - s.start.time))
          }
        }
      }

      // 已闭合步通常已进入 sessionStats/tokenUsage；未闭合的当前步需要实时叠加
      const openInProgressStep = openSteps.some(s => s?.status === 'open')
      liveTurns = Math.max(wholeTurns, closedTurnsSum + 1, openTurnNum)
      liveTotalSteps = Math.max(
        (typeof sessionStatsProj?.steps === 'number' ? sessionStatsProj.steps : 0) + (openInProgressStep ? 1 : 0),
        closedStepsSum + Math.max(1, openDelta.steps),
      )
      liveTiming.llmMs = Math.max(wholeTiming.llmMs + pendingLlmMs, closedTiming.llmMs + openDelta.timing.llmMs)
      liveTiming.toolMs = Math.max(wholeTiming.toolMs, closedTiming.toolMs + openDelta.timing.toolMs)
      liveTiming.ttftMs = Math.max(wholeTiming.ttftMs, closedTiming.ttftMs + openDelta.timing.ttftMs)
      liveTiming.ttftSteps = Math.max(wholeTiming.ttftSteps, closedTiming.ttftSteps + openDelta.timing.ttftSteps)
      liveTiming.decodeMs = Math.max(wholeTiming.decodeMs, closedTiming.decodeMs + openDelta.timing.decodeMs)
      liveTiming.decodeTokens = Math.max(wholeTiming.decodeTokens, closedTiming.decodeTokens + openDelta.timing.decodeTokens)

      // 若当前步在流式过程中已提前收到 usage（尚未计入 tokenUsage），则补足差值
      if (totalTokensOf(openDelta.tokens) > totalTokensOf(openClosedTokens)) {
        const stepDiff = subTokens(openDelta.tokens, openClosedTokens)
        const withPending = cloneTokens(wholeTokens)
        addTokens(withPending, stepDiff)
        Object.assign(liveTokens, withPending)
      } else {
        const merged = cloneTokens(wholeTokens)
        if (totalTokensOf(closedTokens) + totalTokensOf(openDelta.tokens) > totalTokensOf(merged)) {
          Object.assign(merged, closedTokens)
          addTokens(merged, openDelta.tokens)
        }
        Object.assign(liveTokens, merged)
      }
      // 防止某些 closed 步骤刚落盘但 projection 尚未到达造成的小延迟
      if (openClosedSteps > 0 && sessionStatsProj && sessionStatsProj.steps < closedStepsSum + openClosedSteps) {
        addTiming(liveTiming, openClosedTiming)
        addTokens(liveTokens, openClosedTokens)
      }
    } else {
      // 已结束会话：确保至少不低于已加载各轮之和
      if (totalTokensOf(closedTokens) > totalTokensOf(liveTokens)) {
        Object.assign(liveTokens, closedTokens)
      }
      if (closedTiming.llmMs > liveTiming.llmMs) liveTiming.llmMs = closedTiming.llmMs
      if (closedTiming.toolMs > liveTiming.toolMs) liveTiming.toolMs = closedTiming.toolMs
      if (closedTiming.ttftSteps > liveTiming.ttftSteps) {
        liveTiming.ttftSteps = closedTiming.ttftSteps
        liveTiming.ttftMs = closedTiming.ttftMs
      }
      if (closedTiming.decodeTokens > liveTiming.decodeTokens) {
        liveTiming.decodeTokens = closedTiming.decodeTokens
        liveTiming.decodeMs = closedTiming.decodeMs
      }
    }

    const routesUnion = new Set<string>(closedRoutes)
    for (const d of deltas.values()) {
      for (const r of d.routes) routesUnion.add(r)
    }

    const partialWindow = turnOrder[0] > 1 && closedTurnsSum < wholeTurns
    const latestDelta = deltas.get(lastTurnNum) ?? targetDelta
    const latestSnap: CumulativeMetrics = {
      turns: liveTurns,
      currentTurnSteps: Math.max(latestDelta.steps, hasOpenTurn && lastTurnNum === openTurnNum ? 1 : 0),
      totalSteps: Math.max(liveTotalSteps, latestDelta.steps),
      timing: liveTiming,
      tokens: liveTokens,
      routes: [...routesUnion],
      partialWindow,
    }

    // 从最新轮往回逐轮构建精确累计快照，并更新缓存
    const computed = new Map<number, CumulativeMetrics>()
    let cursor: CumulativeMetrics = latestSnap
    for (let i = turnOrder.length - 1; i >= 0; i--) {
      const tNum = turnOrder[i]
      const delta = deltas.get(tNum)!
      if (i === turnOrder.length - 1) {
        computed.set(tNum, cursor)
      } else {
        const prevCached = persisted.get(tNum)
        if (prevCached && prevCached.turns === cursor.turns - 1 && prevCached.totalSteps <= cursor.totalSteps) {
          computed.set(tNum, prevCached)
          cursor = prevCached
        } else {
          const reconstructed: CumulativeMetrics = {
            turns: Math.max(1, cursor.turns - 1),
            currentTurnSteps: delta.steps,
            totalSteps: Math.max(delta.steps, cursor.totalSteps - (deltas.get(turnOrder[i + 1])?.steps ?? 0)),
            timing: subTiming(cursor.timing, deltas.get(turnOrder[i + 1])?.timing ?? emptyTimingBuckets()),
            tokens: subTokens(cursor.tokens, deltas.get(turnOrder[i + 1])?.tokens ?? emptyTokenBuckets()),
            routes: delta.routes,
            partialWindow,
          }
          computed.set(tNum, reconstructed)
          cursor = reconstructed
        }
      }
    }

    // 只把已结束的轮次持久化到 sessionStorage，运行中轮实时计算不提前写死
    let dirty = false
    for (const [tNum, snap] of computed.entries()) {
      const d = deltas.get(tNum)
      if (d && d.status !== 'running') {
        const existing = persisted.get(tNum)
        if (!existing || existing.turns !== snap.turns || existing.totalSteps !== snap.totalSteps || totalTokensOf(existing.tokens) !== totalTokensOf(snap.tokens)) {
          persisted.set(tNum, snap)
          dirty = true
        }
      }
    }
    if (dirty) this.persist(sessionId, persisted)

    const session = computed.get(targetTurn) ?? latestSnap
    return {
      turn: targetTurn,
      isLive,
      turnStats: targetDelta,
      session,
    }
  }
}
