import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { jsx } from 'react/jsx-runtime'
import { createPortal } from 'react-dom'
import {
  IconBranchOutlineRegular,
  IconCheckOutlineRegular,
  IconChevronDownOutlineRegular,
  IconCopyOutlineRegular,
  IconGaugeOutlineRegular,
  Tooltip,
} from '@deepseek-ai/dsh-client-ui-primitives/client'
import {
  extractAssistantText,
  formatCacheHitPercent,
  formatCompactTokens,
  formatDuration,
  formatExactTokens,
  formatMessageClock,
  formatRunDurationParts,
  formatTokenCount,
  formatTps,
  type TranslateFn,
} from './format.ts'
import {
  promptTokensOf,
  totalTokensOf,
  type GracefulUsageStore,
  type UsageViewSnapshot,
} from './stats.ts'

const MIN_COL_WIDTH = 172
const MAX_COL_WIDTH = 248
const BREATHING_GAP = 14

/**
 * React 19 兼容的纯 TypeScript 元素构造器：自动把 key 提取为 jsx 第 3 参数。
 */
function h(type: any, props: Record<string, any> | null, ...children: any[]): any {
  let key: any = undefined
  const rest: Record<string, any> = {}
  if (props !== null && props !== undefined) {
    for (const k of Object.keys(props)) {
      if (k === 'key') key = props[k]
      else rest[k] = props[k]
    }
  }
  if (children.length === 1) rest.children = children[0]
  else if (children.length > 1) rest.children = children
  return key === undefined ? jsx(type, rest) : jsx(type, rest, key)
}

// 全局弹窗单例互斥：同一时刻最多只展开一个详情弹窗
const dialogCloseListeners = new Set<() => void>()
function notifyDialogOpened(except: () => void): void {
  for (const fn of [...dialogCloseListeners]) {
    if (fn !== except) fn()
  }
}

/**
 * 同步校准聊天流左列宽度（--dsh-graceful-col-width），确保同一会话内
 * 所有「已完成 / 已停止 / 处理失败」行与运行中「深度求索中」行右侧胶囊严格垂直对齐。
 */
function syncColumnWidth(anchorEl: HTMLElement | null, measuredWidth: number): void {
  if (!anchorEl || !Number.isFinite(measuredWidth) || measuredWidth <= 0) return
  const column = anchorEl.closest<HTMLElement>('[data-chat-flow]')
  if (!column) return
  const clamped = Math.max(MIN_COL_WIDTH, Math.min(MAX_COL_WIDTH, Math.ceil(measuredWidth)))
  const prev = Number(column.dataset.dshGupColW || '0')
  if (clamped > prev) {
    column.dataset.dshGupColW = String(clamped)
    column.style.setProperty('--dsh-graceful-col-width', `${clamped}px`)
  } else if (prev === 0) {
    column.dataset.dshGupColW = String(MIN_COL_WIDTH)
    column.style.setProperty('--dsh-graceful-col-width', `${MIN_COL_WIDTH}px`)
  }
}

function resetColumnWidthIfSessionChanged(column: HTMLElement | null, sessionId: string): void {
  if (!column) return
  if (column.dataset.dshGupSession !== sessionId) {
    column.dataset.dshGupSession = sessionId
    column.dataset.dshGupColW = String(MIN_COL_WIDTH)
    column.style.setProperty('--dsh-graceful-col-width', `${MIN_COL_WIDTH}px`)
  }
}

function useViewportReposition(
  open: boolean,
  anchorRef: { current: HTMLElement | null },
  panelRef: { current: HTMLDivElement | null },
): { top: number; left: number } {
  const [pos, setPos] = useState({ top: 80, left: 80 })

  useLayoutEffect(() => {
    if (!open) return
    const compute = (): void => {
      const anchor = anchorRef.current
      const panel = panelRef.current
      if (!anchor) return
      const aRect = anchor.getBoundingClientRect()
      const pRect = panel?.getBoundingClientRect()
      const panelW = pRect?.width ?? 330
      const panelH = pRect?.height ?? 340
      const vw = window.innerWidth
      const vh = window.innerHeight
      const margin = 12
      const gap = 8

      const spaceAbove = aRect.top - margin - gap
      const spaceBelow = vh - aRect.bottom - margin - gap
      let top: number
      if (spaceAbove >= panelH || spaceAbove >= spaceBelow) {
        top = Math.max(margin, aRect.top - gap - panelH)
      } else {
        top = Math.min(vh - margin - panelH, aRect.bottom + gap)
      }
      let left = aRect.left
      if (left + panelW > vw - margin) {
        left = vw - margin - panelW
      }
      left = Math.max(margin, left)
      setPos(prev => (Math.abs(prev.top - top) < 0.5 && Math.abs(prev.left - left) < 0.5 ? prev : { top, left }))
    }
    compute()
    const raf = requestAnimationFrame(compute)
    window.addEventListener('resize', compute)
    window.addEventListener('scroll', compute, true)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', compute)
      window.removeEventListener('scroll', compute, true)
    }
  }, [open, anchorRef, panelRef])

  return pos
}

function renderDetailsRows(
  tokens: UsageViewSnapshot['session']['tokens'],
  timing: UsageViewSnapshot['session']['timing'],
  routes: readonly string[],
  stepsLabel: string | null,
  t: TranslateFn,
  prefix: string,
): any[] {
  const rows: any[] = []
  const total = totalTokensOf(tokens)
  const prompt = promptTokensOf(tokens)
  const cacheHit = tokens.hasCacheRead ? formatCacheHitPercent(tokens.cacheReadTokens, prompt, 1) : null
  const avgTtft = timing.ttftSteps > 0 && timing.ttftMs > 0 ? formatDuration(timing.ttftMs / timing.ttftSteps, t) : null
  const tps = formatTps(timing.decodeTokens, timing.decodeMs)

  if (routes.length > 0) {
    rows.push(
      h('dt', { key: `${prefix}-m-k` }, t('dialog.model')),
      h('dd', { key: `${prefix}-m-v`, className: 'dsh-gup-route' }, routes.join(', ')),
    )
  }
  if (stepsLabel !== null) {
    rows.push(
      h('dt', { key: `${prefix}-s-k` }, t('dialog.steps')),
      h('dd', { key: `${prefix}-s-v` }, stepsLabel),
    )
  }
  if (total > 0) {
    rows.push(
      h('dt', { key: `${prefix}-tot-k` }, t('dialog.totalTokens')),
      h('dd', { key: `${prefix}-tot-v` }, formatExactTokens(total, t)),
    )
  }
  if (cacheHit !== null) {
    rows.push(
      h('dt', { key: `${prefix}-hit-k` }, t('dialog.cacheHit')),
      h('dd', { key: `${prefix}-hit-v` }, `${cacheHit}%`),
    )
  }
  if (tokens.uncachedInputTokens > 0 || total > 0) {
    rows.push(
      h('dt', { key: `${prefix}-in-k` }, t('dialog.input')),
      h('dd', { key: `${prefix}-in-v` }, formatTokenCount(tokens.uncachedInputTokens, t)),
    )
  }
  if (tokens.cacheReadTokens > 0) {
    rows.push(
      h('dt', { key: `${prefix}-cr-k` }, t('dialog.cacheRead')),
      h('dd', { key: `${prefix}-cr-v` }, formatTokenCount(tokens.cacheReadTokens, t)),
    )
  }
  if (tokens.cacheWriteTokens > 0) {
    rows.push(
      h('dt', { key: `${prefix}-cw-k` }, t('dialog.cacheWrite')),
      h('dd', { key: `${prefix}-cw-v` }, formatTokenCount(tokens.cacheWriteTokens, t)),
    )
  }
  if (tokens.outputTokens > 0 || total > 0) {
    const outChildren: any[] = [formatTokenCount(tokens.outputTokens, t)]
    if (tokens.reasoningTokens > 0) {
      outChildren.push(h('span', { className: 'dsh-gup-subnote' }, t('dialog.reasoning', { tokens: formatCompactTokens(tokens.reasoningTokens, t) })))
    }
    rows.push(
      h('dt', { key: `${prefix}-out-k` }, t('dialog.output')),
      h('dd', { key: `${prefix}-out-v` }, ...outChildren),
    )
  }
  if (timing.llmMs > 0) {
    rows.push(
      h('dt', { key: `${prefix}-llm-k` }, t('dialog.llmTime')),
      h('dd', { key: `${prefix}-llm-v` }, formatDuration(timing.llmMs, t)),
    )
  }
  if (timing.toolMs > 0) {
    rows.push(
      h('dt', { key: `${prefix}-tool-k` }, t('dialog.toolTime')),
      h('dd', { key: `${prefix}-tool-v` }, formatDuration(timing.toolMs, t)),
    )
  }
  if (avgTtft !== null) {
    rows.push(
      h('dt', { key: `${prefix}-ttft-k` }, t('dialog.ttft')),
      h('dd', { key: `${prefix}-ttft-v` }, avgTtft),
    )
  }
  if (tps !== null) {
    rows.push(
      h('dt', { key: `${prefix}-tps-k` }, t('dialog.speed')),
      h('dd', { key: `${prefix}-tps-v` }, t('pill.tps', { tps })),
    )
  }
  return rows
}

export interface GracefulUsagePillProps {
  snapshot: UsageViewSnapshot
  t: TranslateFn
}

export const GracefulUsagePill = memo(function GracefulUsagePill({
  snapshot,
  t,
}: GracefulUsagePillProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLSpanElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const pos = useViewportReposition(open, rootRef, panelRef)

  const closeSelf = useCallback(() => { setOpen(false) }, [])

  useEffect(() => {
    dialogCloseListeners.add(closeSelf)
    return () => { dialogCloseListeners.delete(closeSelf) }
  }, [closeSelf])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent): void => {
      const target = e.target as Node | null
      if (!target) return
      if (rootRef.current?.contains(target) || panelRef.current?.contains(target)) return
      setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const turns = Math.max(1, snapshot.session.turns)
  const steps = snapshot.session.currentTurnSteps
  const countsText = t('pill.counts', { turns, steps })
  const tps = formatTps(snapshot.session.timing.decodeTokens, snapshot.session.timing.decodeMs)
  const tpsText = tps !== null ? t('pill.tps', { tps }) : null
  const fullText = tpsText !== null
    ? t('pill.tooltip', { counts: countsText, tps: tpsText })
    : t('pill.tooltipCounts', { counts: countsText })

  const toggleOpen = useCallback((): void => {
    setOpen(prev => {
      const next = !prev
      if (next) notifyDialogOpened(closeSelf)
      return next
    })
  }, [closeSelf])

  const totalAll = totalTokensOf(snapshot.session.tokens)
  const totalTurn = totalTokensOf(snapshot.turnStats.tokens)
  const turnStatusKey = `dialog.status.${snapshot.turnStats.status}`
  const turnRows = renderDetailsRows(
    snapshot.turnStats.tokens,
    snapshot.turnStats.timing,
    snapshot.turnStats.routes,
    t('dialog.stepsValue', { steps: snapshot.turnStats.steps }),
    t,
    'turn',
  )
  const sessionRows = renderDetailsRows(
    snapshot.session.tokens,
    snapshot.session.timing,
    [],
    t('dialog.stepsTotalValue', { steps: snapshot.session.totalSteps }),
    t,
    'session',
  )

  const labelChildren: any[] = [countsText]
  if (tpsText !== null) {
    labelChildren.push(h('span', { className: 'dsh-gup-sep', 'aria-hidden': 'true' }, '·'))
    labelChildren.push(tpsText)
  }

  const pillButton = h(
    'button',
    {
      type: 'button',
      className: 'dsh-gup-pill',
      'data-live': snapshot.isLive ? '1' : undefined,
      'aria-haspopup': 'dialog',
      'aria-expanded': open,
      'aria-label': fullText,
      onClick: toggleOpen,
    },
    h(IconGaugeOutlineRegular, null),
    h('span', { className: 'dsh-gup-pill-label' }, ...labelChildren),
  )

  const dialogChildren: any[] = [
    h(
      'div',
      { className: 'dsh-gup-dialog-head' },
      h(
        'span',
        { className: 'dsh-gup-dialog-head-label' },
        h(IconGaugeOutlineRegular, null),
        t('dialog.title'),
      ),
      totalAll > 0 ? h('span', { className: 'dsh-gup-dialog-head-value' }, `${formatCompactTokens(totalAll, t)} tok`) : null,
    ),
    h('div', { className: 'dsh-gup-rule', 'aria-hidden': 'true' }),
    h(
      'div',
      null,
      h(
        'div',
        { className: 'dsh-gup-section-head' },
        h('span', null, t('dialog.turnSection', { turn: snapshot.turn })),
        h('span', { className: 'dsh-gup-badge', 'data-status': snapshot.turnStats.status }, t(turnStatusKey)),
      ),
      turnRows.length > 0
        ? h('dl', { className: 'dsh-gup-details' }, ...turnRows)
        : h('div', { className: 'dsh-gup-footnote' }, totalTurn > 0 ? formatExactTokens(totalTurn, t) : t('dialog.stepsValue', { steps: snapshot.turnStats.steps })),
    ),
    h(
      'div',
      { className: 'dsh-gup-section' },
      h(
        'div',
        { className: 'dsh-gup-section-head' },
        h('span', null, t('dialog.sessionSection', { turns })),
      ),
      h('dl', { className: 'dsh-gup-details' }, ...sessionRows),
    ),
  ]

  if (snapshot.session.partialWindow) {
    dialogChildren.push(h('div', { className: 'dsh-gup-footnote' }, t('dialog.partialWindowNote')))
  }

  return h(
    'span',
    { ref: rootRef, className: 'dsh-gup-anchor', 'data-dsh-graceful-usage-turn': snapshot.turn },
    h(Tooltip, { label: fullText, side: 'top', delayMs: 250, disabled: open }, pillButton),
    open ? createPortal(h('div', {
      ref: panelRef,
      className: 'dsh-gup-dialog',
      role: 'dialog',
      'aria-label': t('dialog.title'),
      style: { top: `${pos.top}px`, left: `${pos.left}px` },
    }, ...dialogChildren), document.body) : null,
  )
})

/**
 * 覆盖 conversation.chat.node('turn-process')：
 * 完整保留官方折叠按钮、无障碍播报与分隔线，并在正后方渲染对齐的优雅用量指示胶囊。
 */
export const TurnProcessRow = memo(function TurnProcessRow(props: any) {
  const {
    node,
    turnProcess,
    sessionId,
    useChat,
    useSession,
    useProjection,
    t,
    resolveUsage,
  } = props

  const rowRef = useRef<HTMLDivElement | null>(null)
  const labelRef = useRef<HTMLSpanElement | null>(null)

  const turnNum: number = node?.data?.turn ?? 0
  const turnLocation = node?.location?.kind === 'turn' || node?.location?.kind === 'step'
    ? node.location.turn
    : undefined

  const timeline = useChat((s: any) => s.timeline)
  const nodes = useChat((s: any) => s.nodes)
  const running = useSession((s: any) => Boolean(s?.running))
  const sessionStatsProj = useProjection('sessionStats')
  const tokenUsageProj = useProjection('tokenUsage')

  const snapshot = useMemo(() => {
    if (turnLocation?.status !== 'closed') return null
    return resolveUsage(sessionId, turnNum, { timeline, nodes }, sessionStatsProj, tokenUsageProj, running)
  }, [turnLocation?.status, sessionId, turnNum, timeline, nodes, sessionStatsProj, tokenUsageProj, running, resolveUsage])

  useLayoutEffect(() => {
    if (!rowRef.current || !labelRef.current || !snapshot) return
    const canCollapse = Boolean(turnProcess?.foldable && turnProcess?.hasContent)
    const measured = labelRef.current.scrollWidth + (canCollapse ? 18 : 0) + BREATHING_GAP
    syncColumnWidth(rowRef.current, measured)
  }, [snapshot, turnProcess?.foldable, turnProcess?.hasContent, t])

  if (turnProcess === undefined) {
    throw new Error('graceful-usage-panel: turn-process node requires Turn process owner state')
  }
  if (turnLocation?.status !== 'closed' || snapshot === null) return null

  const open = !turnProcess.foldable || turnProcess.open
  const canCollapse = turnProcess.foldable
    && turnProcess.hasContent
    && !node?.data?.inlineReasoning
  const reason = turnLocation.end?.data?.reason?.kind
  const stopped = reason === 'aborted' || reason === 'interrupted'
  const elapsedMs = turnLocation.start === undefined || turnLocation.end === undefined
    ? undefined
    : Math.max(1000, turnLocation.end.time - turnLocation.start.time)
  const duration = elapsedMs === undefined || stopped || reason === 'error'
    ? undefined
    : formatRunDurationParts(elapsedMs, t)
  const label = stopped
    ? t('message.stopped')
    : reason === 'error'
      ? t('message.turnProcess.failed')
      : duration === undefined
        ? t('message.turnProcess.worked')
        : t('message.turnProcess.took')
  const announcement = stopped
    ? t('message.stopped')
    : reason === 'error'
      ? t('message.turnProcess.failed')
      : t('message.turnProcess.worked')

  const labelChildren: any[] = [label]
  if (duration) {
    duration.forEach((part, index) => {
      labelChildren.push(h('span', { key: index, className: part.numeric ? 'dsh-gup-duration-num' : undefined }, part.text))
    })
  }

  return h(
    'span',
    null,
    h('span', { className: 'dsh-gup-sr-only', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, announcement),
    h(
      'div',
      { ref: rowRef, className: 'dsh-gup-process-row', 'data-dsh-gup-process-row': turnNum },
      h(
        'button',
        {
          type: 'button',
          className: 'dsh-gup-process-btn',
          'data-open': open || undefined,
          'data-turn-process': node.data.turn,
          'data-turn-process-messages': node.data.messageCount,
          'data-turn-process-tool-calls': node.data.toolCallCount,
          'data-turn-process-subagents': node.data.subagentCount,
          disabled: !canCollapse,
          'aria-expanded': turnProcess.hasContent ? open : undefined,
          onClick: (event: any) => {
            event.currentTarget.focus()
            turnProcess.setOpen(!open)
          },
        },
        h('span', { ref: labelRef, className: 'dsh-gup-process-label' }, ...labelChildren),
        canCollapse ? h(IconChevronDownOutlineRegular, { className: 'dsh-gup-chevron' }) : null,
      ),
      h(
        'span',
        { className: 'dsh-gup-process-pill-slot' },
        h(GracefulUsagePill, { snapshot, t }),
      ),
    ),
  )
})

/**
 * 覆盖 conversation.chat.node('turn-tail')：
 * 完整保留回复底部 turnTail 插槽、复制、插件操作、分支与时钟，干净移除原生 TurnUsagePanel（「消耗 xx tok」按钮）。
 */
export const TurnTailRow = memo(function TurnTailRow(props: any) {
  const {
    node,
    openFile,
    forkAt,
    renderSlot,
    t,
    useAccess,
    useChat,
  } = props

  const [copied, setCopied] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const forkAllowed = useAccess('session/fork')
  const data = node.data

  const hasLaterChatNode = useChat((snapshot: any) => {
    const keys: readonly string[] = snapshot.locations.getTurn(data.turn)
    let lastNode: any
    for (let i = keys.length - 1; i >= 0; i--) {
      const candidate = snapshot.nodes.get(keys[i])
      if (
        candidate === undefined
        || candidate.kind === 'turn-tail'
        || candidate.kind === 'turn-process'
        || candidate.kind === 'turn-max-tokens'
      ) continue
      lastNode = candidate
      break
    }
    return (lastNode?.anchorSeq ?? -1) > (data.closing?.finalNode?.seq ?? data.seq)
  })

  const endsWithResponse = useChat((snapshot: any) => {
    if (snapshot.timeline.turnOrder.at(-1) !== data.turn) return false
    const keys: readonly string[] = snapshot.locations.getTurn(data.turn)
    let lastNode: any
    for (let i = keys.length - 1; i >= 0; i--) {
      const candidate = snapshot.nodes.get(keys[i])
      if (candidate === undefined || candidate.kind === 'turn-tail' || candidate.kind === 'turn-process') continue
      lastNode = candidate
      break
    }
    const blocks = lastNode?.kind === 'assistant-step' ? lastNode.data?.blocks : undefined
    if (!Array.isArray(blocks)) return false
    const lastBlock = [...blocks].reverse().find((b: any) => (b.kind !== 'text' && b.kind !== 'reasoning') || (b.text ?? '').trim() !== '')
    if (!lastBlock) return false
    return lastBlock.kind !== 'text' || (lastBlock.text ?? '').trim() !== ''
  })

  useEffect(() => () => {
    if (timerRef.current !== null) clearTimeout(timerRef.current)
  }, [])

  const onBranch = useCallback(() => { forkAt(data.seq) }, [data.seq, forkAt])
  const onCopy = useCallback(() => {
    const text = extractAssistantText(data.closing?.blocks)
    if (!text || !navigator.clipboard?.writeText) return
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      if (timerRef.current !== null) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => { setCopied(false) }, 1600)
    }).catch(() => {})
  }, [data.closing])

  const turn = node.location?.kind === 'turn' || node.location?.kind === 'step'
    ? node.location.turn
    : undefined
  if (turn === undefined) return null

  const closing = data.closing
  const owner = { turn, seq: closing?.finalNode?.seq ?? data.seq, openFile }
  const tail = renderSlot('conversation.chat.turnTail', owner)
  if (closing === null) {
    return tail === null ? null : h('div', { className: 'dsh-gup-turn-tail', 'data-turn-tail': data.turn }, tail)
  }

  const messageId = closing.finalNode?.messageId
  const assistantActions = messageId === undefined
    ? null
    : renderSlot('conversation.chat.assistant-actions', { messageId })
  const branchUnavailable = Boolean(data.branchUnavailable || hasLaterChatNode)
  const clockText = formatMessageClock(closing.time, t)

  const actionChildren: any[] = [
    h(
      Tooltip,
      { key: 'copy', label: copied ? t('copied') : t('copy'), side: 'bottom' },
      h(
        'button',
        {
          type: 'button',
          className: 'dsh-gup-msg-action',
          'aria-label': copied ? t('copied') : t('copy'),
          onClick: onCopy,
        },
        copied ? h(IconCheckOutlineRegular, null) : h(IconCopyOutlineRegular, null),
      ),
    ),
  ]
  if (assistantActions) actionChildren.push(assistantActions)
  if (forkAllowed) {
    actionChildren.push(
      h(
        Tooltip,
        {
          key: 'branch',
          label: branchUnavailable ? t('message.branchUnavailable') : t('message.branch'),
          side: 'bottom',
          openOnClick: branchUnavailable,
        },
        h(
          'button',
          {
            type: 'button',
            className: 'dsh-gup-msg-action',
            'aria-label': t('message.branch'),
            'aria-disabled': branchUnavailable || undefined,
            'data-unavailable': branchUnavailable || undefined,
            onClick: branchUnavailable ? undefined : onBranch,
          },
          h(IconBranchOutlineRegular, null),
        ),
      ),
    )
  }
  if (clockText !== null) {
    actionChildren.push(
      h('span', { key: 'clock', className: 'dsh-gup-msg-end-info' }, h('span', { className: 'dsh-gup-msg-clock' }, clockText)),
    )
  }

  return h(
    'div',
    {
      className: 'dsh-gup-turn-tail',
      'data-turn-tail': data.turn,
      'data-actions-reveal': endsWithResponse ? 'always' : 'hover',
    },
    tail,
    h('div', { className: 'dsh-gup-msg-actions', 'data-clock': 'end' }, ...actionChildren),
  )
})

/** 替换输入框下方原生 activity 胶囊为空，干净禁用原生统计。 */
export function DisableNativeActivityPill(): null {
  return null
}

/** 禁用输入框下方原生 usage 胶囊为空，干净禁用原生统计。 */
export function DisableNativeUsagePill(): null {
  return null
}

const CTX_RING_RADIUS = 5.5
const CTX_RING_CIRCUMFERENCE = 2 * Math.PI * CTX_RING_RADIUS
const CTX_READING_SLOT = '\u0000'

const CTX_BREAKDOWN_ROWS = [
  { key: 'systemTokens', label: 'context.system', tone: 'system' },
  { key: 'toolsTokens', label: 'context.tools', tone: 'tools' },
  { key: 'messageTokens', label: 'context.messages', tone: 'messages' },
] as const

interface ContextOccupancy {
  percent: number
  usedTokens: number
  contextWindow: number
}

function resolveContextOccupancy(pressure: any): ContextOccupancy | null {
  const usedTokens = pressure?.projectedTokens ?? pressure?.pressureTokens
  const contextWindow = pressure?.contextWindow
  if (typeof usedTokens !== 'number' || !Number.isFinite(usedTokens)) return null
  if (typeof contextWindow !== 'number' || !Number.isFinite(contextWindow) || contextWindow <= 0) return null
  return {
    percent: Math.min(100, Math.max(0, Math.round((usedTokens / contextWindow) * 100))),
    usedTokens: Math.max(0, usedTokens),
    contextWindow,
  }
}

function formatContextTokens(value: number, t: TranslateFn): string {
  const safe = Math.max(0, Number.isFinite(value) ? value : 0)
  const scaled = (candidate: number): string =>
    candidate >= 100 ? String(Math.round(candidate)) : String(Math.round(candidate * 10) / 10)
  if (safe < 1_000) return String(Math.round(safe))
  if (safe < 1_000_000) return t('number.thousand', { value: scaled(safe / 1_000) })
  return t('number.million', { value: scaled(safe / 1_000_000) })
}

/**
 * 挂载在 conversation.input.right（模型选择器左侧）的上下文用量指示器：
 * 复用官方 contextPressure / contextBreakdown 投影与视觉语言，点击弹出上下文明细面板。
 */
export const InlineContextMeter = memo(function InlineContextMeter(props: any) {
  const { useProjection, t } = props
  const pressure = typeof useProjection === 'function' ? useProjection('contextPressure') : undefined
  const breakdown = typeof useProjection === 'function' ? useProjection('contextBreakdown') : undefined
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLSpanElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const context = resolveContextOccupancy(pressure)
  const available = context !== null
  const pos = useViewportReposition(open && available, rootRef, panelRef)

  const closeSelf = useCallback(() => { setOpen(false) }, [])
  const toggleOpen = useCallback(() => { setOpen(prev => !prev) }, [])

  useEffect(() => {
    dialogCloseListeners.add(closeSelf)
    return () => { dialogCloseListeners.delete(closeSelf) }
  }, [closeSelf])

  useEffect(() => {
    if (open) notifyDialogOpened(closeSelf)
  }, [open, closeSelf])

  useEffect(() => {
    if (!available && open) setOpen(false)
  }, [available, open])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent): void => {
      const target = e.target as Node | null
      if (!target) return
      if (rootRef.current?.contains(target) || panelRef.current?.contains(target)) return
      setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (context === null || typeof t !== 'function') return null

  const percent = context.percent
  const reading = `${percent}%`
  const [headBefore = '', headAfter = ''] = t('context.aria', { percent: CTX_READING_SLOT })
    .split(CTX_READING_SLOT)
    .map((part: string) => part.trim())

  const breakdownValues = breakdown === undefined
    ? undefined
    : {
      systemTokens: Number.isFinite(breakdown.systemTokens) ? Math.max(0, breakdown.systemTokens) : 0,
      toolsTokens: Number.isFinite(breakdown.toolsTokens) ? Math.max(0, breakdown.toolsTokens) : 0,
      messageTokens: Number.isFinite(breakdown.messageTokens) ? Math.max(0, breakdown.messageTokens) : 0,
    }
  const breakdownTotal = breakdownValues === undefined
    ? 0
    : breakdownValues.systemTokens + breakdownValues.toolsTokens + breakdownValues.messageTokens
  const parts = breakdownValues === undefined || breakdownTotal <= 0
    ? [{ key: 'total', tone: undefined as string | undefined, width: percent }]
    : CTX_BREAKDOWN_ROWS.map(row => ({
      key: row.key,
      tone: row.tone,
      width: (percent * breakdownValues[row.key]) / breakdownTotal,
    }))
  const segments = parts.filter(part => part.width > 0)

  const triggerButton = h(
    'button',
    {
      type: 'button',
      className: 'dsh-gup-ctx-trigger',
      'aria-label': t('context.aria', { percent: reading }),
      'aria-haspopup': 'dialog',
      'aria-expanded': open,
      onClick: toggleOpen,
    },
    h(
      'svg',
      { viewBox: '0 0 14 14', width: '14', height: '14', 'aria-hidden': 'true' },
      h('circle', { className: 'dsh-gup-ctx-track', cx: '7', cy: '7', r: CTX_RING_RADIUS }),
      h('circle', {
        className: 'dsh-gup-ctx-fill',
        cx: '7',
        cy: '7',
        r: CTX_RING_RADIUS,
        strokeDasharray: `${(CTX_RING_CIRCUMFERENCE * percent) / 100} ${CTX_RING_CIRCUMFERENCE}`,
        transform: 'rotate(-90 7 7)',
      }),
    ),
    h('span', { className: 'dsh-gup-ctx-reading' }, reading),
  )

  const dialogBodyChildren: any[] = [
    h(
      'div',
      { className: 'dsh-gup-ctx-header' },
      h('span', { className: 'dsh-gup-ctx-headline' }, headBefore),
      h('span', { className: 'dsh-gup-ctx-percent' }, reading),
      h('span', { className: 'dsh-gup-ctx-headline' }, headAfter),
      h(
        'span',
        { className: 'dsh-gup-ctx-figures' },
        `~${formatContextTokens(context.usedTokens, t)} / ${formatContextTokens(context.contextWindow, t)}`,
      ),
    ),
    h(
      'div',
      { className: 'dsh-gup-ctx-bar' },
      ...segments.map(segment =>
        h('div', {
          key: segment.key,
          className: segment.tone === undefined
            ? 'dsh-gup-ctx-segment'
            : `dsh-gup-ctx-segment dsh-gup-ctx-tone-${segment.tone}`,
          style: { width: `${segment.width}%` },
        }),
      ),
    ),
  ]

  if (breakdownValues !== undefined) {
    dialogBodyChildren.push(
      h(
        'dl',
        { className: 'dsh-gup-ctx-rows' },
        ...CTX_BREAKDOWN_ROWS.map(row =>
          h(
            'div',
            { key: row.key, className: 'dsh-gup-ctx-row' },
            h(
              'dt',
              null,
              h('span', { className: `dsh-gup-ctx-swatch dsh-gup-ctx-tone-${row.tone}`, 'aria-hidden': 'true' }),
              t(row.label),
            ),
            h('dd', null, `~${formatContextTokens(breakdownValues[row.key], t)}`),
          ),
        ),
      ),
    )
  }

  return h(
    'span',
    { ref: rootRef, className: 'dsh-gup-ctx-root', 'data-dsh-gup-context-meter': '1' },
    h(
      Tooltip,
      { label: t('context.aria', { percent: reading }), side: 'top', delayMs: 200, disabled: open, portal: true },
      triggerButton,
    ),
    open
      ? createPortal(
        h(
          'div',
          {
            ref: panelRef,
            className: 'dsh-gup-ctx-dialog',
            role: 'dialog',
            'aria-label': t('context.used'),
            style: { top: `${pos.top}px`, left: `${pos.left}px` },
          },
          ...dialogBodyChildren,
        ),
        document.body,
      )
      : null,
  )
})

/**
 * 挂载在 conversation.input.overlay 的实时桥接组件：
 * 在当前会话的 [data-chat-running]（「深度求索中，用时 xx ···」）正后方挂入 Portal 宿主，
 * 与所有「已完成 / 已停止」行共享 --dsh-graceful-col-width 实现 0px 误差垂直对齐。
 */
export const LiveRunningBridge = memo(function LiveRunningBridge(props: any) {
  const {
    sessionId,
    useSession,
    useChat,
    useProjection,
    t,
    resolveUsage,
  } = props

  const running = useSession((s: any) => Boolean(s?.running))
  const timeline = useChat((s: any) => s.timeline)
  const nodes = useChat((s: any) => s.nodes)
  const sessionStatsProj = useProjection('sessionStats')
  const tokenUsageProj = useProjection('tokenUsage')

  const [hostEl, setHostEl] = useState<HTMLElement | null>(null)
  const [liveTick, setLiveTick] = useState(0)
  const hostRef = useRef<HTMLElement | null>(null)
  const markedRunningRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!running) return
    setLiveTick(v => v + 1)
    const id = setInterval(() => { setLiveTick(v => v + 1) }, 450)
    return () => { clearInterval(id) }
  }, [running])

  useEffect(() => {
    const container = document.querySelector<HTMLElement>(
      `[data-conversation-session="${CSS.escape(sessionId)}"]`,
    )
    const column = container?.querySelector<HTMLElement>('[data-chat-flow]') ?? null
    resetColumnWidthIfSessionChanged(column, sessionId)
  }, [sessionId])

  const activeTurn = timeline?.turnOrder?.at(-1) as number | undefined
  const snapshot = useMemo(() => {
    if (!running || activeTurn === undefined) return null
    void liveTick
    return resolveUsage(sessionId, activeTurn, { timeline, nodes }, sessionStatsProj, tokenUsageProj, true)
  }, [running, activeTurn, liveTick, sessionId, timeline, nodes, sessionStatsProj, tokenUsageProj, resolveUsage])

  useEffect(() => {
    if (!running || !snapshot) {
      if (hostRef.current) {
        hostRef.current.remove()
        hostRef.current = null
      }
      if (markedRunningRef.current) {
        markedRunningRef.current.removeAttribute('data-dsh-gup-live')
        markedRunningRef.current = null
      }
      setHostEl(null)
      return
    }

    const selector = `[data-conversation-session="${CSS.escape(sessionId)}"] [data-chat-running]`
    const syncHost = (): void => {
      const runningEl = document.querySelector<HTMLElement>(selector)
      if (!runningEl || runningEl.hasAttribute('data-holding')) {
        if (hostRef.current) {
          hostRef.current.remove()
          hostRef.current = null
        }
        if (markedRunningRef.current && markedRunningRef.current !== runningEl) {
          markedRunningRef.current.removeAttribute('data-dsh-gup-live')
        }
        markedRunningRef.current = runningEl ?? null
        if (runningEl) runningEl.removeAttribute('data-dsh-gup-live')
        setHostEl(null)
        return
      }

      const contentEl = runningEl.querySelector<HTMLElement>('[class*="runningContent"]')
      if (!contentEl) return

      runningEl.setAttribute('data-dsh-gup-live', '1')
      markedRunningRef.current = runningEl

      let host = hostRef.current
      if (!host || host.parentElement !== contentEl || !host.isConnected) {
        if (host) host.remove()
        host = document.createElement('span')
        host.setAttribute('data-dsh-gup-live-host', '1')
        contentEl.appendChild(host)
        hostRef.current = host
        setHostEl(host)
      }

      const textEl = contentEl.querySelector<HTMLElement>('[class*="runningText"]')
      const iconEl = contentEl.querySelector<HTMLElement>('[class*="runningIcon"]')
      const textW = textEl ? textEl.scrollWidth : 0
      const iconW = iconEl ? iconEl.getBoundingClientRect().width : 14
      syncColumnWidth(runningEl, iconW + 6 + textW + BREATHING_GAP)
    }

    syncHost()
    const container = document.querySelector<HTMLElement>(
      `[data-conversation-session="${CSS.escape(sessionId)}"]`,
    )
    const observer = new MutationObserver(() => { syncHost() })
    if (container) {
      observer.observe(container, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-holding', 'class'] })
    }
    return () => {
      observer.disconnect()
    }
  }, [running, snapshot, sessionId, liveTick])

  useEffect(() => () => {
    if (hostRef.current) {
      hostRef.current.remove()
      hostRef.current = null
    }
    if (markedRunningRef.current) {
      markedRunningRef.current.removeAttribute('data-dsh-gup-live')
      markedRunningRef.current = null
    }
  }, [])

  if (!hostEl || !snapshot) return null
  return createPortal(h(GracefulUsagePill, { snapshot, t }), hostEl)
})

export function createUsageResolver(store: GracefulUsageStore) {
  return (
    sessionId: string,
    turn: number,
    chatSnapshot: any,
    sessionStatsProj: any,
    tokenUsageProj: any,
    isRunning: boolean,
  ): UsageViewSnapshot => store.resolve(sessionId, turn, chatSnapshot, sessionStatsProj, tokenUsageProj, isRunning)
}
