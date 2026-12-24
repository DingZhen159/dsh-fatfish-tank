/**
 * 大肥鱼鱼缸 — a chubby blue-haired "Fat Fish" (fan-style whale girl) living in the composer dock.
 *
 * The character reads the session status through the framework-provided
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
      'stage.0': '小肥鱼',
      'stage.1': '圆滚滚',
      'stage.2': '大肥鱼本鱼',
      'title': '大肥鱼 · {stage} · 今日被投喂 {n} 次 · 点一下鱼缸摸摸它',
      'quip.feed': '啊呜，今日第 {n} 碗白饭，真香。',
      'quip.golden': '金色传说！今天运气 +1。',
      'quip.stage.1': '圆滚滚达成！',
      'quip.stage.2': '进化成大肥鱼本鱼！',
      'quip.pet.0': '鱼生苦短，先摸为敬。',
      'quip.pet.1': '别戳啦，呆毛要歪了。',
      'quip.pet.2': '我不是胖，是装满了白饭。',
      'quip.pet.3': '我就是那条蓝色大肥鱼。',
      'quip.pet.4': '你负责写代码，我负责吃白饭。',
      'quip.pet.5': '没吃饱，游不动。',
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
      'stage.0': 'Little Fat Fish',
      'stage.1': 'Round',
      'stage.2': 'The real Fat Fish',
      'title': 'Fat Fish · {stage} · fed {n} times today · click the tank to pet',
      'quip.feed': 'Nom! Rice bowl {n} today.',
      'quip.golden': 'Golden legend! Luck +1.',
      'quip.stage.1': 'Officially round!',
      'quip.stage.2': 'Evolved into the real Fat Fish!',
      'quip.pet.0': 'Life is short. Slack off first.',
      'quip.pet.1': "Careful, you'll bend my ahoge!",
      'quip.pet.2': "I'm not chubby, I'm full of rice.",
      'quip.pet.3': "I'm that famous blue Fat Fish.",
      'quip.pet.4': 'You write the code; I eat the rice.',
      'quip.pet.5': 'Too hungry to swim.',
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
  height: 38px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 16px;
  user-select: none;
}
.dsh-ft-tank {
  position: relative;
  box-sizing: border-box;
  flex: 0 1 138px;
  min-width: 108px;
  height: 38px;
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
  max-height: 30px;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 14px;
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
  bottom: 0;
  width: 50px;
  height: 37px;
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
.dsh-ft-fish:hover .dsh-ft-art { transform: scale(calc(var(--ft-scale, 1) * 1.03)); }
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
  filter: saturate(1.35) hue-rotate(155deg) brightness(1.12) drop-shadow(0 0 3px #ffd35c);
}
.dsh-ft-feed {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 26px;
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
  46% { left: calc(100% - 52px); transform: scaleX(1) rotate(-1.5deg); }
  50% { left: calc(100% - 52px); transform: scaleX(-1) rotate(1.5deg); }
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
  100% { transform: translateY(-38px) scale(1.15); opacity: 0; }
}
@keyframes dsh-ft-heart {
  0% { transform: translateY(0) rotate(-45deg) scale(.5); opacity: 0; }
  25% { opacity: .95; }
  100% { transform: translateY(-17px) rotate(-45deg) scale(1.05); opacity: 0; }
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

    /**
     * Static artwork for the blue-haired "Fat Fish" (a fan-style whale girl).
     * The markup is a fixed constant apart from the sanitized gradient uid, so
     * setting it as SVG innerHTML never touches user input.
     */
    function artMarkup(uid) {
      return `
  <defs>
    <linearGradient id="dsh-ft-hair-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7f9cff"/>
      <stop offset="0.55" stop-color="#4f6df5"/>
      <stop offset="1" stop-color="#3348c8"/>
    </linearGradient>
    <linearGradient id="dsh-ft-dress-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#35479f"/>
      <stop offset="1" stop-color="#1d2a66"/>
    </linearGradient>
    <linearGradient id="dsh-ft-iris-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#bfe4ff"/>
      <stop offset="0.45" stop-color="#6f9bff"/>
      <stop offset="1" stop-color="#3457df"/>
    </linearGradient>
  </defs>
  <path d="M38 3 C21 3 10 13 11 27 C11.5 35 9 44 4 50 C10 50 16 47 20 42 C21 48 27 52 32 54 L38 54 L44 54 C49 52 55 48 56 42 C60 47 66 50 72 50 C67 44 64.5 35 65 27 C66 13 55 3 38 3 Z" fill="url(#dsh-ft-hair-${uid})"/>
  <g class="dsh-ft-tail">
    <path d="M29 51 C21 54 12 53 8 48 C5 45 2.5 41 1.5 37 C6 38 9.5 40.5 12.5 43.5 C11.5 38 12.5 34 15.5 31 C16.5 37 18.5 42.5 22.5 46.5 C24.5 48.5 26.5 50 29 51 Z" fill="#2b3ea8"/>
    <path d="M11.5 44.5 C15 47 19 49.5 23 51" stroke="#6f8bff" stroke-width="1" fill="none" stroke-linecap="round" opacity=".85"/>
  </g>
  <path d="M15 24 C9 21 4 22 1 27 C5 29 9 32 12 36 C11 31 12 27 15 24 Z" fill="#2f47c4"/>
  <path d="M11 26 C7 25 4 25.5 2.5 27.5 C5 29 7.5 31 9.5 33 C9 30.5 9.5 28 11 26 Z" fill="#6d89ff" opacity=".85"/>
  <path d="M61 24 C67 21 72 22 75 27 C71 29 67 32 64 36 C65 31 64 27 61 24 Z" fill="#2f47c4"/>
  <path d="M65 26 C69 25 72 25.5 73.5 27.5 C71 29 68.5 31 66.5 33 C67 30.5 66.5 28 65 26 Z" fill="#6d89ff" opacity=".85"/>
  <circle cx="16" cy="25.5" r="2.2" fill="#ffffff"/>
  <circle cx="13.6" cy="28" r="1.5" fill="#f2f6ff"/>
  <circle cx="60" cy="25.5" r="2.2" fill="#ffffff"/>
  <circle cx="62.4" cy="28" r="1.5" fill="#f2f6ff"/>
  <path d="M33.5 41 L42.5 41 L43.5 47 L32.5 47 Z" fill="#ffe9dc"/>
  <path d="M25 46 C30 43 46 43 51 46 L54 56 L22 56 Z" fill="url(#dsh-ft-dress-${uid})"/>
  <path d="M26 46.5 C29 44.5 34 44.5 38 46 C42 44.5 47 44.5 50 46.5 L48 50 C44 48.5 41 48.5 38 49.5 C35 48.5 32 48.5 28 50 Z" fill="#fdfdff"/>
  <path d="M31 49 C34 47.5 42 47.5 45 49 L48 56 L28 56 Z" fill="#f7f9ff"/>
  <ellipse cx="38" cy="53.4" rx="2.7" ry="1.7" fill="#4d6bfe"/>
  <path d="M40.5 52.4 C41.5 51.4 42.5 51 43.4 50.8 C43.2 52 43 53.2 43.4 54.2 C42.3 53.8 41.3 53.4 40.5 52.4 Z" fill="#4d6bfe"/>
  <path d="M34.2 46 L38 47.3 L41.8 46 L41.2 48.6 L38 47.7 L34.8 48.6 Z" fill="#27347f"/>
  <circle cx="38" cy="47.3" r="1.1" fill="#eef3ff"/>
  <ellipse cx="38" cy="27" rx="16" ry="15" fill="#ffe9dc"/>
  <path d="M22 27 C21 16 28 8 38 8 C48 8 55 16 54 27 C51.5 24 50 23 48.5 26 C46.5 22 45 22 43.5 26 C41.5 22 40 22 38 26 C36 22 34.5 22 32.5 26 C31 22 29.5 22 27.5 26 C26 23 24.5 24 22 27 Z" fill="url(#dsh-ft-hair-${uid})"/>
  <path d="M19 26 C20 36 18 43 14 49" stroke="#4a67ee" stroke-width="4.6" fill="none" stroke-linecap="round"/>
  <path d="M57 26 C56 36 58 43 62 49" stroke="#4a67ee" stroke-width="4.6" fill="none" stroke-linecap="round"/>
  <path d="M28 12 C31 9.5 35 8.5 39 8.5" stroke="#b8c9ff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".85"/>
  <path d="M46 10 C50 12 52 15 53 19" stroke="#8fa9ff" stroke-width="1" fill="none" stroke-linecap="round" opacity=".7"/>
  <path d="M39 8 C39 3.2 42.5 0.8 47.5 2 C44 2.5 42.5 4.7 42.5 8 Z" fill="#3c55d8"/>
  <path d="M21 14 C26 6.5 50 6.5 55 14" stroke="#fdfdff" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <circle cx="22" cy="12.6" r="2" fill="#ffffff"/>
  <circle cx="27" cy="9.3" r="2.2" fill="#ffffff"/>
  <circle cx="32.5" cy="7.3" r="2.3" fill="#ffffff"/>
  <circle cx="38" cy="6.6" r="2.3" fill="#ffffff"/>
  <circle cx="43.5" cy="7.3" r="2.3" fill="#ffffff"/>
  <circle cx="49" cy="9.3" r="2.2" fill="#ffffff"/>
  <circle cx="54" cy="12.6" r="2" fill="#ffffff"/>
  <path d="M23 15 C29 9 47 9 53 15" stroke="#d8e2ff" stroke-width=".7" fill="none" stroke-linecap="round"/>
  <ellipse cx="31.5" cy="29.7" rx="4.1" ry="5.2" fill="#ffffff"/>
  <ellipse cx="31.5" cy="30" rx="3.5" ry="4.6" fill="url(#dsh-ft-iris-${uid})"/>
  <ellipse cx="31.8" cy="30.2" rx="1.7" ry="2.4" fill="#16225a"/>
  <circle cx="30.3" cy="28" r="1.25" fill="#ffffff"/>
  <circle cx="32.8" cy="32" r=".65" fill="#ffffff" opacity=".9"/>
  <path d="M27.4 26.6 C29 24.7 34 24.7 35.7 26.6" stroke="#1c2458" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <ellipse cx="44.5" cy="29.7" rx="4.1" ry="5.2" fill="#ffffff"/>
  <ellipse cx="44.5" cy="30" rx="3.5" ry="4.6" fill="url(#dsh-ft-iris-${uid})"/>
  <ellipse cx="44.2" cy="30.2" rx="1.7" ry="2.4" fill="#16225a"/>
  <circle cx="43.1" cy="28" r="1.25" fill="#ffffff"/>
  <circle cx="45.6" cy="32" r=".65" fill="#ffffff" opacity=".9"/>
  <path d="M40.3 26.6 C42 24.7 47 24.7 48.6 26.6" stroke="#1c2458" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <ellipse cx="26.5" cy="36.4" rx="3.3" ry="1.9" fill="#ff9aac" opacity=".5"/>
  <ellipse cx="49.5" cy="36.4" rx="3.3" ry="1.9" fill="#ff9aac" opacity=".5"/>
  <circle cx="38" cy="34.2" r=".55" fill="#e6a48d" opacity=".8"/>
  <path d="M34.7 37.1 Q38 40.6 41.3 37.1 Q38 38.4 34.7 37.1 Z" fill="#c45172"/>
  <path d="M36.4 38.8 Q38 40.3 39.6 38.8" stroke="#ffa3b6" stroke-width="1" fill="none" stroke-linecap="round"/>
`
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
      const artUid = useId().replace(/[^a-zA-Z0-9_-]/g, '')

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
      const scale = 1 + Math.min(count, 10) * 0.002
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
                  h('svg', {
                    viewBox: '0 0 76 56',
                    'aria-hidden': 'true',
                    focusable: 'false',
                    dangerouslySetInnerHTML: { __html: artMarkup(artUid) },
                  }),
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
