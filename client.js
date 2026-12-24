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
  height: 46px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 16px;
  user-select: none;
}
.dsh-ft-tank {
  position: relative;
  box-sizing: border-box;
  flex: 0 1 150px;
  min-width: 116px;
  height: 46px;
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
  bottom: 1px;
  width: 60px;
  height: 43px;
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
  46% { left: calc(100% - 64px); transform: scaleX(1) rotate(-1.5deg); }
  50% { left: calc(100% - 64px); transform: scaleX(-1) rotate(1.5deg); }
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
  100% { transform: translateY(-46px) scale(1.15); opacity: 0; }
}
@keyframes dsh-ft-heart {
  0% { transform: translateY(0) rotate(-45deg) scale(.5); opacity: 0; }
  25% { opacity: .95; }
  100% { transform: translateY(-19px) rotate(-45deg) scale(1.05); opacity: 0; }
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
  <stop offset="0" stop-color="#20367f"/>
  <stop offset="0.55" stop-color="#2f4fae"/>
  <stop offset="1" stop-color="#4471dc"/>
  </linearGradient>
  <linearGradient id="dsh-ft-dress-${uid}" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#263b78"/>
  <stop offset="1" stop-color="#141d3f"/>
  </linearGradient>
  <linearGradient id="dsh-ft-iris-${uid}" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#b7dbff"/>
  <stop offset="0.45" stop-color="#4d8dff"/>
  <stop offset="1" stop-color="#1f45b0"/>
  </linearGradient>
  </defs>
  <path d="M44 8 C25 8 14 20 14 35 C14 44 11 51 6 56 C11 57 15 55 19 52 C18 58 22 63 28 64 L60 64 C66 63 70 58 69 52 C73 55 77 57 82 56 C77 51 74 44 74 35 C74 20 63 8 44 8 Z" fill="url(#dsh-ft-hair-${uid})"/>
  <g class="dsh-ft-tail">
  <path d="M70 58 C78 60 85 55 87 46 C83 49 80 48 78 45 C82 43 85 39 87 35 C82 37 77 42 74 48 C75 42 73 38 70 35 C71 43 69 52 64 58 Z" fill="#1e3490"/>
  <path d="M74 54 C78 53 82 49 84 44" stroke="#5f82f0" stroke-width="1" fill="none" stroke-linecap="round" opacity=".9"/>
  </g>
  <path d="M20 26 C13 22 6 23 1 29 C6 32 10 36 13 41 C13 35 15 30 20 26 Z" fill="#2742a6"/>
  <path d="M16 28 C11 26 7 26.5 4 29.5 C7 31 10 34 12 37 C12 34 13 31 16 28 Z" fill="#6f95f4" opacity=".85"/>
  <path d="M68 26 C75 22 82 23 87 29 C82 32 78 36 75 41 C75 35 73 30 68 26 Z" fill="#2742a6"/>
  <path d="M72 28 C77 26 81 26.5 84 29.5 C81 31 78 34 76 37 C76 34 75 31 72 28 Z" fill="#6f95f4" opacity=".85"/>
  <circle cx="17.5" cy="27" r="2.3" fill="#ffffff"/>
  <circle cx="14.3" cy="29.6" r="1.8" fill="#f3f7ff"/>
  <circle cx="19.5" cy="30.8" r="1.6" fill="#f3f7ff"/>
  <circle cx="70.5" cy="27" r="2.3" fill="#ffffff"/>
  <circle cx="73.7" cy="29.6" r="1.8" fill="#f3f7ff"/>
  <circle cx="68.5" cy="30.8" r="1.6" fill="#f3f7ff"/>
  <path d="M22 25.4 L15.5 21.8 L15 29 Z" fill="#3e7bf0"/>
  <path d="M22 25.4 L28.5 21.8 L29 29 Z" fill="#3e7bf0"/>
  <circle cx="22" cy="25.4" r="2" fill="#7fa7ff"/>
  <path d="M66 25.4 L72.5 21.8 L73 29 Z" fill="#3e7bf0"/>
  <path d="M66 25.4 L59.5 21.8 L59 29 Z" fill="#3e7bf0"/>
  <circle cx="66" cy="25.4" r="2" fill="#7fa7ff"/>
  <path d="M26 18 C31 10 57 10 62 18" stroke="#fdfdff" stroke-width="3.2" fill="none" stroke-linecap="round"/>
  <circle cx="27.5" cy="16.6" r="2.1" fill="#ffffff"/>
  <circle cx="32.5" cy="13" r="2.4" fill="#ffffff"/>
  <circle cx="38.5" cy="10.8" r="2.5" fill="#ffffff"/>
  <circle cx="44" cy="10.2" r="2.5" fill="#ffffff"/>
  <circle cx="49.5" cy="10.8" r="2.5" fill="#ffffff"/>
  <circle cx="55.5" cy="13" r="2.4" fill="#ffffff"/>
  <circle cx="60.5" cy="16.6" r="2.1" fill="#ffffff"/>
  <path d="M28 17 C34 12 54 12 60 17" stroke="#d8e2ff" stroke-width=".8" fill="none" stroke-linecap="round"/>
  <path d="M43 17 C39.6 12.4 40.8 6.4 45.2 4.8 C49.8 3.2 53.2 8.2 50.2 11.8 C49.2 13 48.2 13.8 47 14.3" fill="none" stroke="#223a8f" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M42 10.5 C42.8 7.9 44.7 6.1 47 5.8" fill="none" stroke="#6f93ff" stroke-width=".8" stroke-linecap="round"/>
  <path d="M43.6 17.2 C43.8 19 44 20.6 44 21.8" stroke="#223a8f" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M39 45 L49 45 L50 51 L38 51 Z" fill="#ffe9dc"/>
  <path d="M25 49 C30 46 58 46 63 49 L67 64 L21 64 Z" fill="url(#dsh-ft-dress-${uid})"/>
  <path d="M29 49.5 C33 48 37 48.5 44 50 C51 48.5 55 48 59 49.5 L57 54 C52 52.5 48 52.5 44 53.5 C40 52.5 36 52.5 31 54 Z" fill="#fdfdff"/>
  <path d="M31 52 C35 50.5 53 50.5 57 52 L61 64 L27 64 Z" fill="#f7f9ff"/>
  <path d="M31 62.5 C36 64 52 64 57 62.5 L60 64 L28 64 Z" fill="#ffffff"/>
  <path d="M40.5 49.5 L44 50.8 L47.5 49.5 L47 51.8 L44 51 L41 51.8 Z" fill="#2f62cd"/>
  <circle cx="44" cy="50.8" r="1" fill="#eef3ff"/>
  <circle cx="34" cy="54" r="3.1" fill="#ffffff"/>
  <circle cx="34" cy="52.4" r="2.2" fill="#ffe9dc"/>
  <circle cx="54" cy="54" r="3.1" fill="#ffffff"/>
  <circle cx="54" cy="52.4" r="2.2" fill="#ffe9dc"/>
  <ellipse cx="44" cy="58.6" rx="3.2" ry="2" fill="#3e6fd8"/>
  <path d="M46.8 57.8 C48 56.6 49.2 56.2 50 56.1 C49.7 57.6 49.6 58.9 50 60.1 C48.7 59.6 47.6 59 46.8 57.8 Z" fill="#3e6fd8"/>
  <circle cx="42.7" cy="58.1" r=".5" fill="#ffffff"/>
  <ellipse cx="44" cy="31" rx="16.5" ry="15.5" fill="#ffe9dc"/>
  <path d="M27 31 C26 20 33 12 44 12 C55 12 62 20 61 31 C58 27 56 26 54 29 C52 25 50 25 48 29 C46 25 44 25 42 29 C40 25 38 25 36 29 C34 25 32 26 30 30 C29 27 28 28 27 31 Z" fill="url(#dsh-ft-hair-${uid})"/>
  <path d="M26 30 C25 40 22 49 17 56" stroke="#2b459c" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M62 30 C63 40 66 49 71 56" stroke="#2b459c" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M24 34 C22 42 20 48 16 53" stroke="#4471dc" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".7"/>
  <path d="M64 34 C66 42 68 48 72 53" stroke="#4471dc" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".7"/>
  <path d="M33 16 C37 13 41 12 45 12" stroke="#8fb2ff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".8"/>
  <path d="M51 13 C56 15 59 19 61 24" stroke="#6f95f4" stroke-width="1" fill="none" stroke-linecap="round" opacity=".7"/>
  <ellipse cx="36" cy="34" rx="4.4" ry="5" fill="#ffffff"/>
  <ellipse cx="36" cy="34.4" rx="3.8" ry="4.5" fill="url(#dsh-ft-iris-${uid})"/>
  <ellipse cx="36.4" cy="34.6" rx="1.8" ry="2.3" fill="#16225a"/>
  <circle cx="34.8" cy="32.5" r="1.3" fill="#ffffff"/>
  <circle cx="37.6" cy="36.3" r=".65" fill="#ffffff" opacity=".9"/>
  <path d="M31.2 30.7 C33.4 29 38.6 29 40.8 30.7" stroke="#1b2450" stroke-width="1.9" fill="none" stroke-linecap="round"/>
  <path d="M31.4 30.9 L30.2 29.5" stroke="#1b2450" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  <ellipse cx="52" cy="34" rx="4.4" ry="5" fill="#ffffff"/>
  <ellipse cx="52" cy="34.4" rx="3.8" ry="4.5" fill="url(#dsh-ft-iris-${uid})"/>
  <ellipse cx="51.6" cy="34.6" rx="1.8" ry="2.3" fill="#16225a"/>
  <circle cx="50.9" cy="32.5" r="1.3" fill="#ffffff"/>
  <circle cx="53.8" cy="36.3" r=".65" fill="#ffffff" opacity=".9"/>
  <path d="M47.2 30.7 C49.4 29 54.6 29 56.8 30.7" stroke="#1b2450" stroke-width="1.9" fill="none" stroke-linecap="round"/>
  <path d="M56.6 30.9 L57.8 29.5" stroke="#1b2450" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  <ellipse cx="29" cy="41" rx="3.3" ry="2" fill="#ff9aac" opacity=".45"/>
  <ellipse cx="59" cy="41" rx="3.3" ry="2" fill="#ff9aac" opacity=".45"/>
  <circle cx="44" cy="38.6" r=".5" fill="#e6a48d" opacity=".8"/>
  <ellipse cx="44" cy="42.6" rx="1.4" ry="1.6" fill="#c45172"/>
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
                    viewBox: '0 0 88 64',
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
