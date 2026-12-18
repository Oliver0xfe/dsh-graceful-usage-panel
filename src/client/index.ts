import { GracefulUsageStore } from './stats.ts'
import {
  createUsageResolver,
  DisableNativeActivityPill,
  DisableNativeUsagePill,
  InlineContextMeter,
  LiveRunningBridge,
  TurnProcessRow,
  TurnTailRow,
} from './components.ts'
import { en, NS, zh } from './format.ts'

export const inject = ['slots', 'sessions', 'uiConversation', 'locale']

export function apply(ctx: any): void {
  const store = new GracefulUsageStore()
  const resolveUsage = createUsageResolver(store)

  ctx.effect(
    () => ctx.locale.register(NS, { zh, en }),
    'graceful-usage-panel: locale dictionaries',
  )

  // 1. 禁用输入框下方原生自带的 activity 与 usage 用量胶囊
  ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
    name: 'conversation.composer.dock',
    id: 'activity',
    priority: -100,
  }, DisableNativeActivityPill))

  ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
    name: 'conversation.composer.dock',
    id: 'usage',
    priority: -100,
  }, DisableNativeUsagePill))

  // 2. 覆盖每轮顶部 turn-process（「已完成 / 已停止 / 处理失败」），在正后方渲染对齐的优雅用量指示
  ctx.slots.inject('conversation.chat.node', () => ctx.slots.register({
    name: 'conversation.chat.node',
    key: 'turn-process',
    priority: -100,
    locale: NS,
    inject: () => ({ resolveUsage }),
  }, TurnProcessRow))

  // 3. 覆盖每轮底部 turn-tail，完整保留复制/分支/turnTail/assistant-actions，仅禁用原生「消耗 xx tok」按钮
  ctx.slots.inject('conversation.chat.node', () => ctx.slots.register({
    name: 'conversation.chat.node',
    key: 'turn-tail',
    priority: -100,
    locale: 'chat',
    children: {
      'conversation.chat.turnTail': { kind: 'list', scope: 'session' },
      'conversation.chat.assistant-actions': { kind: 'list', scope: 'session' },
    },
  }, TurnTailRow))

  // 4. 在运行中「深度求索中，用时 xx ···」正后方实时挂载优雅用量指示
  ctx.slots.inject('conversation.input.overlay', () => ctx.slots.register({
    name: 'conversation.input.overlay',
    id: 'graceful-usage-live-bridge',
    priority: -100,
    locale: NS,
    inject: () => ({ resolveUsage }),
  }, LiveRunningBridge))

  // 5. 将上下文用量移至输入框右下角模型选择器左侧（原生底部 ContextMeter 由 styles.css 隐藏）
  ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
    name: 'conversation.input.right',
    id: 'graceful-context-meter',
    order: 100,
    locale: NS,
  }, InlineContextMeter))
}
