/**
 * 大肥鱼鱼缸 — a chubby fish living in the composer dock.
 *
 * The fish reads the session status through the framework-provided
 * `useSessionStatus` hook, so it speeds up while the agent works, waits when
 * the user's answer is needed, and cruises when the session is idle. Feeding
 * counts and the golden-fish easter egg are purely local browser state.
 */
window.__ModuleLoader__.load({
  id: '@local/dsh-fatfish-tank',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { Fragment } = React
    const { useEffect, useId, useRef, useState } = React

    const NS = 'fatfishTank'
    const STORAGE_KEY = 'dsh-fatfish-tank.feed.v1'
    const PET_QUIP_COUNT = 8
    const GOLDEN_STREAK = 7
    const QUIP_MS = 4200
    const GOLDEN_MS = 6000
    const BUBBLES = [0, 1, 2, 3, 4]
    const BUBBLE_LEFT = ['14%', '30%', '48%', '64%', '79%']
    const BUBBLE_SIZE = ['4px', '3px', '5px', '3px', '4px']

    const zh = {
      'aria.group': '大肥鱼鱼缸',
      'aria.pet': '摸摸大肥鱼',
      'aria.feed': '投喂大肥鱼',
      'aria.feedCount': '再投喂大肥鱼一次，今天已投喂 {n} 次',
      'mood.idle': '大肥鱼在摸鱼',
      'mood.work': '大肥鱼在加班',
      'mood.wait': '大肥鱼在等你',
      'feed': '投喂',
      'stage.0': '小鱼苗',
      'stage.1': '圆滚滚',
      'stage.2': '大肥鱼本鱼',
      'title': '大肥鱼 · {stage} · 今日被投喂 {n} 次 · 点一下鱼缸摸摸它',
      'quip.feed': '啊呜，今日第 {n} 口，真香。',
      'quip.golden': '金色传说！今天运气 +1。',
      'quip.stage.1': '圆滚滚达成！',
      'quip.stage.2': '进化成大肥鱼本鱼！',
      'quip.pet.0': '鱼生苦短，先摸为敬。',
      'quip.pet.1': '别戳啦，会掉鳞的。',
      'quip.pet.2': '我胖是因为装满了智慧。',
      'quip.pet.3': '今天的泡泡也是努力的味道。',
      'quip.pet.4': '你负责写代码，我负责吐泡泡。',
      'quip.pet.5': '其实我一直在想晚饭。',
      'quip.pet.6': '再戳一下，今天就不加班了。',
      'quip.pet.7': '水很凉，心很热。',
    }

    const en = {
      'aria.group': 'Fat fish tank',
      'aria.pet': 'Pet the fat fish',
      'aria.feed': 'Feed the fat fish',
      'aria.feedCount': 'Feed the fat fish again ({n} today)',
      'mood.idle': 'Fat Fish is slacking',
      'mood.work': 'Fat Fish is grinding',
      'mood.wait': 'Fat Fish is waiting',
      'feed': 'Feed',
      'stage.0': 'Fry',
      'stage.1': 'Round',
      'stage.2': 'The real Fat Fish',
      'title': 'Fat Fish · {stage} · fed {n} times today · click the tank to pet',
      'quip.feed': 'Nom! Bite {n} today.',
      'quip.golden': 'Golden legend! Luck +1.',
      'quip.stage.1': 'Officially round!',
      'quip.stage.2': 'Evolved into the real Fat Fish!',
      'quip.pet.0': 'Life is short. Slack off first.',
      'quip.pet.1': "Careful, you'll lose a scale!",
      'quip.pet.2': "I'm not chubby, I'm wise.",
      'quip.pet.3': 'These bubbles taste like effort.',
      'quip.pet.4': 'You code. I blow bubbles.',
      'quip.pet.5': "I'm mostly thinking about dinner.",
      'quip.pet.6': 'One more poke and I clock out.',
      'quip.pet.7': 'Cold water, warm heart.',
    }

    function pad2(value) {
      return String(value).padStart(2, '0')
    }

    function todayKey() {
      const now = new Date()
      return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`
    }

    function readFeed() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw === null) return 0
        const parsed = JSON.parse(raw)
        if (parsed === null || typeof parsed !== 'object' || parsed.date !== todayKey()) return 0
        const count = Number(parsed.count)
        return Number.isFinite(count) && count > 0 ? Math.min(Math.floor(count), 9999) : 0
      } catch {
        return null
      }
    }

    function saveFeed(count) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: todayKey(), count }))
      } catch {}
    }

    function stageOf(count) {
      if (count >= 10) return 2
      if (count >= 4) return 1
      return 0
    }

    function pickIndex(length, lastRef) {
      if (length <= 0) return 0
      let index = Math.floor(Math.random() * length)
      if (length > 1 && index === lastRef.current) index = (index + 1) % length
      lastRef.current = index
      return index
    }

    const CSS = `
.dsh-ft-root {
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  min-width: 0;
  height: 30px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 16px;
  user-select: none;
}
.dsh-ft-tank {
  position: relative;
  box-sizing: border-box;
  flex: 0 1 130px;
  min-width: 100px;
  height: 30px;
  overflow: hidden;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 999px;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, var(--dsw-alias-bg-layer-1)),
    color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, var(--dsw-alias-bg-layer-1))
  );
}
.dsh-ft-text {
  display: -webkit-box;
  flex: 0 1 118px;
  min-width: 48px;
  max-height: 28px;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 13px;
  word-break: break-word;
}
.dsh-ft-root[data-mood='work'] .dsh-ft-text { color: var(--dsw-alias-label-primary); }
.dsh-ft-root[data-mood='wait'] .dsh-ft-text { color: var(--dsw-alias-brand-primary); }
.dsh-ft-fish {
  position: absolute;
  inset: 0;
  z-index: 2;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  line-height: 0;
  cursor: pointer;
}
.dsh-ft-swimmer {
  position: absolute;
  left: 4%;
  bottom: 1px;
  width: 44px;
  height: 27px;
  animation: dsh-ft-swim 16s linear infinite;
}
.dsh-ft-root[data-mood='work'] .dsh-ft-swimmer { animation-duration: 5s; }
.dsh-ft-root[data-mood='wait'] .dsh-ft-swimmer { animation-play-state: paused; }
.dsh-ft-fish:hover .dsh-ft-swimmer,
.dsh-ft-fish:focus-visible .dsh-ft-swimmer { animation-play-state: paused; }
.dsh-ft-art {
  display: block;
  width: 100%;
  height: 100%;
  transform: scale(var(--ft-scale, 1));
  transform-origin: 50% 100%;
  transition: transform 160ms ease;
}
.dsh-ft-art > svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
  animation: dsh-ft-bob 2.8s ease-in-out infinite;
}
.dsh-ft-fish:hover .dsh-ft-art { transform: scale(calc(var(--ft-scale, 1) * 1.05)); }
.dsh-ft-tail {
  transform-box: fill-box;
  transform-origin: 100% 50%;
  animation: dsh-ft-tail 1s ease-in-out infinite alternate;
}
.dsh-ft-root[data-mood='work'] .dsh-ft-tail { animation-duration: .38s; }
.dsh-ft-bubble {
  position: absolute;
  bottom: 2px;
  z-index: 1;
  border-radius: 50%;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 34%, transparent);
  opacity: 0;
  pointer-events: none;
  animation: dsh-ft-rise 4.6s linear infinite;
}
.dsh-ft-root[data-mood='work'] .dsh-ft-bubble { animation-duration: 2.2s; }
.dsh-ft-root[data-mood='wait'] .dsh-ft-bubble { animation-duration: 6s; }
.dsh-ft-hearts {
  position: absolute;
  right: 30%;
  bottom: 8px;
  z-index: 4;
  width: 0;
  height: 0;
  pointer-events: none;
}
.dsh-ft-hearts i {
  position: absolute;
  top: 0;
  width: 5px;
  height: 5px;
  border-radius: 0 0 1px 0;
  background: var(--dsw-alias-state-error-primary);
  opacity: 0;
  transform: rotate(-45deg);
  animation: dsh-ft-heart 1.15s ease-out forwards;
}
.dsh-ft-hearts i::before,
.dsh-ft-hearts i::after {
  content: '';
  position: absolute;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: inherit;
}
.dsh-ft-hearts i::before { top: -2.5px; left: 0; }
.dsh-ft-hearts i::after { top: 0; left: 2.5px; }
.dsh-ft-hearts i:nth-child(1) { left: -9px; animation-delay: 0s; }
.dsh-ft-hearts i:nth-child(2) { left: 3px; animation-delay: .12s; }
.dsh-ft-hearts i:nth-child(3) { left: 15px; animation-delay: .24s; }
.dsh-ft-sparkles {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
}
.dsh-ft-sparkles i {
  position: absolute;
  width: 5px;
  height: 5px;
  border-radius: 1px;
  background: var(--dsw-alias-state-warn-primary);
  opacity: 0;
  transform: rotate(45deg) scale(.2);
  animation: dsh-ft-sparkle 1.1s ease-in-out infinite;
}
.dsh-ft-sparkles i:nth-child(1) { left: 18%; top: 4px; animation-delay: 0s; }
.dsh-ft-sparkles i:nth-child(2) { left: 46%; top: 2px; animation-delay: .22s; }
.dsh-ft-sparkles i:nth-child(3) { right: 24%; top: 8px; animation-delay: .44s; }
.dsh-ft-sparkles i:nth-child(4) { right: 12%; top: 14px; animation-delay: .66s; }
.dsh-ft-root[data-golden='true'] .dsh-ft-art > svg {
  filter: saturate(1.55) hue-rotate(-16deg) brightness(1.1) drop-shadow(0 0 3px #ffd35c);
}
.dsh-ft-feed {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  line-height: 1;
  cursor: pointer;
  transition: background-color 120ms ease, border-color 120ms ease;
}
.dsh-ft-feed:hover {
  border-color: var(--dsw-alias-border-l2);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, var(--dsw-alias-bg-layer-2));
}
.dsh-ft-feed:active { transform: translateY(.5px); }
.dsh-ft-feed:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}
.dsh-ft-fish:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: -3px;
}
.dsh-ft-badge {
  padding: 0 4px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 15%, transparent);
  color: var(--dsw-alias-label-secondary);
  font-size: 10px;
  line-height: 14px;
}
@keyframes dsh-ft-swim {
  0% { left: 4%; transform: scaleX(1) rotate(-1.5deg); }
  46% { left: calc(100% - 48px); transform: scaleX(1) rotate(-1.5deg); }
  50% { left: calc(100% - 48px); transform: scaleX(-1) rotate(1.5deg); }
  96% { left: 4%; transform: scaleX(-1) rotate(1.5deg); }
  100% { left: 4%; transform: scaleX(1) rotate(-1.5deg); }
}
@keyframes dsh-ft-bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-1.4px); }
}
@keyframes dsh-ft-tail {
  from { transform: rotate(-6deg); }
  to { transform: rotate(7deg); }
}
@keyframes dsh-ft-rise {
  0% { transform: translateY(0) scale(.6); opacity: 0; }
  16% { opacity: .7; }
  100% { transform: translateY(-30px) scale(1.15); opacity: 0; }
}
@keyframes dsh-ft-heart {
  0% { transform: translateY(0) rotate(-45deg) scale(.5); opacity: 0; }
  25% { opacity: .95; }
  100% { transform: translateY(-15px) rotate(-45deg) scale(1.05); opacity: 0; }
}
@keyframes dsh-ft-sparkle {
  0%, 100% { transform: rotate(45deg) scale(.25); opacity: .2; }
  50% { transform: rotate(45deg) scale(1); opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-ft-swimmer,
  .dsh-ft-art > svg,
  .dsh-ft-tail,
  .dsh-ft-bubble,
  .dsh-ft-hearts i,
  .dsh-ft-sparkles i {
    animation: none !important;
  }
  .dsh-ft-swimmer { left: 30%; }
  .dsh-ft-art { transition: none; }
  .dsh-ft-fish:hover .dsh-ft-art { transform: scale(var(--ft-scale, 1)); }
  .dsh-ft-bubble { opacity: .35; }
  .dsh-ft-hearts { display: none; }
}
`

    function FishArt(props) {
      const gradientId = props.gradientId
      return h(
        'svg',
        { viewBox: '0 0 64 40', role: 'presentation', focusable: 'false' },
        h(
          'defs',
          null,
          h(
            'linearGradient',
            { id: gradientId, x1: '0', y1: '0', x2: '0', y2: '1' },
            h('stop', { offset: '0', stopColor: '#ffb85c' }),
            h('stop', { offset: '1', stopColor: '#ef7d2a' }),
          ),
        ),
        h(
          'g',
          { className: 'dsh-ft-tail' },
          h('path', {
            d: 'M13 21 C7 14 4 11 2 10 C4 15 4 27 2 32 C5 30 9 26 13 21 Z',
            fill: '#f1903a',
          }),
        ),
        h('path', {
          d: 'M27 10 C31 2 40 2 45 8 C39 7 33 8 29 12 Z',
          fill: '#f39a45',
        }),
        h('ellipse', { cx: '34', cy: '22', rx: '22', ry: '15', fill: `url(#${gradientId})` }),
        h('path', {
          d: 'M16 27 C24 36 44 36 52 26 C43 31 27 31 16 27 Z',
          fill: '#ffd9a1',
          opacity: '0.65',
        }),
        h('path', { d: 'M30 28 C25 34 30 37 36 33 Z', fill: '#f8a54d' }),
        h('circle', { cx: '46', cy: '18', r: '5.2', fill: '#fff' }),
        h('circle', { cx: '47.5', cy: '18.4', r: '2.7', fill: '#2b1a10' }),
        h('circle', { cx: '48.5', cy: '17.4', r: '0.9', fill: '#fff' }),
        h('ellipse', { cx: '42.5', cy: '26', rx: '3.4', ry: '2', fill: '#ff8a80', opacity: '0.5' }),
        h('path', {
          d: 'M51.5 24 Q54.5 25.8 57 24.2',
          fill: 'none',
          stroke: '#8a4a1e',
          strokeWidth: '1.4',
          strokeLinecap: 'round',
        }),
      )
    }

    function FatFishTank(props) {
      const { t, sessionId, useSessionStatus } = props
      const status = useSessionStatus(snapshot => (
        sessionId === undefined ? undefined : snapshot.get(sessionId)
      ))
      const pending = status?.pendingInteraction != null
      const running = status?.running === true
      const mood = pending ? 'wait' : running ? 'work' : 'idle'

      const [count, setCount] = useState(() => readFeed() ?? 0)
      const [feedDay, setFeedDay] = useState(todayKey)
      const [quip, setQuip] = useState(null)
      const [petTick, setPetTick] = useState(0)
      const [goldenAt, setGoldenAt] = useState(0)
      const lastPetRef = useRef(-1)
      const rapidRef = useRef({ at: 0, count: 0 })
      const gradientId = `dsh-ft-body-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

      useEffect(() => {
        if (quip === null) return undefined
        const timer = setTimeout(() => {
          setQuip(current => (current === quip ? null : current))
        }, QUIP_MS)
        return () => clearTimeout(timer)
      }, [quip])

      useEffect(() => {
        if (goldenAt === 0) return undefined
        const timer = setTimeout(() => setGoldenAt(0), GOLDEN_MS)
        return () => clearTimeout(timer)
      }, [goldenAt])

      useEffect(() => {
        const sync = () => {
          const stored = readFeed()
          if (stored !== null) setCount(stored)
          setFeedDay(todayKey())
        }
        const onStorage = (event) => {
          if (event.key === STORAGE_KEY || event.key === null) sync()
        }
        window.addEventListener('storage', onStorage)
        window.addEventListener('focus', sync)
        document.addEventListener('visibilitychange', sync)
        return () => {
          window.removeEventListener('storage', onStorage)
          window.removeEventListener('focus', sync)
          document.removeEventListener('visibilitychange', sync)
        }
      }, [])

      const pet = () => {
        const now = Date.now()
        const rapid = rapidRef.current
        const streak = now - rapid.at < 1300 ? rapid.count + 1 : 1
        rapidRef.current = { at: now, count: streak }
        setPetTick(value => value + 1)
        if (streak >= GOLDEN_STREAK) {
          rapidRef.current = { at: 0, count: 0 }
          setGoldenAt(now)
          setQuip({ key: 'quip.golden', n: 0, id: now })
          return
        }
        const index = pickIndex(PET_QUIP_COUNT, lastPetRef)
        setQuip({ key: `quip.pet.${index}`, n: 0, id: now })
      }

      const feed = () => {
        const today = todayKey()
        const stored = readFeed()
        let base = count
        if (stored !== null) base = feedDay === today ? Math.max(count, stored) : stored
        const next = base >= 9999 ? base : base + 1
        const previousStage = stageOf(base)
        const nextStage = stageOf(next)
        setFeedDay(today)
        setCount(next)
        saveFeed(next)
        setPetTick(value => value + 1000)
        setQuip({
          key: nextStage > previousStage ? `quip.stage.${nextStage}` : 'quip.feed',
          n: next,
          id: Date.now(),
        })
      }

      const moodLabel = t(`mood.${mood}`)
      const stageKey = stageOf(count)
      const title = t('title', { stage: t(`stage.${stageKey}`), n: count })
      const labelText = quip === null ? moodLabel : t(quip.key, { n: quip.n })
      const scale = 1 + Math.min(count, 10) * 0.007
      const golden = goldenAt > 0

      return h(
        Fragment,
        null,
        h('style', null, CSS),
        h(
          'div',
          {
            className: 'dsh-ft-root',
            role: 'group',
            'aria-label': t('aria.group'),
            title,
            'data-mood': mood,
            'data-golden': golden ? 'true' : undefined,
          },
          h(
            'div',
            { className: 'dsh-ft-tank' },
            BUBBLES.map(index => h('span', {
              key: `bubble-${index}`,
              className: 'dsh-ft-bubble',
              'aria-hidden': 'true',
              style: {
                left: BUBBLE_LEFT[index],
                width: BUBBLE_SIZE[index],
                height: BUBBLE_SIZE[index],
                animationDelay: `${-0.87 * index}s`,
              },
            })),
            h(
              'button',
              {
                type: 'button',
                className: 'dsh-ft-fish',
                'aria-label': t('aria.pet'),
                title,
                onClick: pet,
              },
              h(
                'span',
                { className: 'dsh-ft-swimmer' },
                h(
                  'span',
                  { className: 'dsh-ft-art', style: { '--ft-scale': String(scale) } },
                  h(FishArt, { gradientId }),
                ),
              ),
            ),
            petTick > 0 ? h(
              'span',
              { key: `hearts-${petTick}`, className: 'dsh-ft-hearts', 'aria-hidden': 'true' },
              h('i', null),
              h('i', null),
              h('i', null),
            ) : null,
            golden ? h(
              'span',
              { className: 'dsh-ft-sparkles', 'aria-hidden': 'true' },
              h('i', null),
              h('i', null),
              h('i', null),
              h('i', null),
            ) : null,
          ),
          h(
            'span',
            { className: 'dsh-ft-text', role: 'status', title: labelText },
            labelText,
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dsh-ft-feed',
              'aria-label': count > 0 ? t('aria.feedCount', { n: count }) : t('aria.feed'),
              title: count > 0 ? t('aria.feedCount', { n: count }) : t('aria.feed'),
              onClick: feed,
            },
            t('feed'),
            count > 0 ? h('span', { className: 'dsh-ft-badge', 'aria-hidden': 'true' }, count) : null,
          ),
        ),
      )
    }

    return {
      inject: ['slots', 'locale', 'uiSession', 'uiSession.sessionStatus'],
      apply(ctx) {
        ctx.effect(
          () => ctx.locale.register(NS, { zh, en }),
          'fatfish-tank: dictionaries',
        )
        const t = ctx.locale.bind(NS)
        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'fatfish-tank',
          order: 3,
          locale: NS,
          inject: (sessionId) => ({ t, sessionId }),
        }, FatFishTank))
      },
    }
  },
})
