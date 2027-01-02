import { Fragment } from 'react'
import { GLYPHS, type GlyphName } from './glyphs'

export type { GlyphName }

/**
 * One flat R2BOT icon. It is decoration: the words beside it carry the meaning,
 * so it is hidden from screen readers.
 * `live` moves by itself while it is on screen. Without it, the icon moves when
 * its button or card is hovered, focused or pressed.
 */
export function Icon({ name, size = 24, live = false, className = '' }: { name: GlyphName; size?: number | string; live?: boolean; className?: string }) {
  return (
    <span className={`r2-i${live ? ' r2-i--live' : ''} ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 48 48" width="100%" height="100%" focusable="false">{GLYPHS[name]}</svg>
    </span>
  )
}

/** An icon on a soft square, for cards and lists. */
export function IconTile({ name, size = 56, className = '' }: { name: GlyphName; size?: number; className?: string }) {
  return <span className={`r2-tile ${className}`} style={{ width: size, height: size }}><Icon name={name} size="68%" live /></span>
}

/** Which flat icon stands in for which emoji. Country flags are left alone. */
const FROM_EMOJI: Record<string, GlyphName> = {
  '🤖': 'robot', '🦾': 'arm', '💪': 'arm', '🏋': 'arm', '👁': 'eye', '👀': 'eye', '🧠': 'brain', '⚙': 'gear', '🔩': 'gear', '🛞': 'gear', '🔧': 'tools', '🛠': 'tools', '🎛': 'sliders',
  '💻': 'laptop', '🖥': 'laptop', '🐍': 'laptop', '🔍': 'lens', '🔎': 'lens', '🔬': 'lens', '🔭': 'lens', '🧭': 'compass', '🗺': 'map', '📍': 'map', '⚡': 'bolt', '🔌': 'plug', '🌐': 'globe', '🌍': 'globe', '🌎': 'globe', '🌏': 'globe',
  '🛡': 'shield', '🎖': 'shield', '🦺': 'shield', '🔒': 'lock', '🏭': 'factory', '🤝': 'hands', '🛰': 'satellite', '📡': 'dish', '🏥': 'medical', '🩺': 'medical', '🌾': 'leaf', '🌱': 'leaf', '🚜': 'leaf', '📚': 'book', '📖': 'book', '💼': 'case', '📅': 'calendar',
  '📏': 'ruler', '📐': 'ruler', '⚖': 'scale', '📦': 'box', '🔋': 'battery', '💵': 'coin', '💰': 'coin', '🏃': 'walker', '🚶': 'walker', '🤸': 'walker', '🦿': 'walker', '🐕': 'dog', '🐶': 'dog', '🐩': 'dog', '🦴': 'dog', '🐆': 'dog', '🪐': 'planet', '🔴': 'planet',
  '🚀': 'rocket', '🧹': 'vacuum', '🚗': 'car', '🚔': 'car', '🚚': 'car', '🚁': 'drone', '🏆': 'trophy', '🏅': 'trophy', '🥇': 'trophy', '👑': 'trophy', '🎯': 'target', '💡': 'bulb', '⭐': 'star', '🌟': 'star', '✅': 'check', '💯': 'check', '❌': 'cross', '🔥': 'flame', '🎲': 'dice', '🔀': 'loop', '⏱': 'clock', '⌚': 'clock', '⏳': 'clock', '🕙': 'clock', '🕒': 'clock', '⏲': 'clock',
  '🎬': 'film', '📹': 'film', '📺': 'film', '🎓': 'cap', '🎒': 'cap', '📝': 'pencil', '🧪': 'flask', '🔁': 'loop', '🔄': 'loop', '❓': 'question', '👩': 'people', '👨': 'people', '👪': 'people', '👥': 'people', '👶': 'people', '🙂': 'robot', '😮': 'robot', '🖐': 'hand', '👋': 'hand', '🏠': 'home', '🛏': 'home', '📰': 'news', '📊': 'chart', '📈': 'chart', '🔗': 'link', '📤': 'link', '🔖': 'bookmark', '💬': 'chat', '🗣': 'chat', '🔊': 'speaker', '🎙': 'speaker', '🔇': 'speaker',
  '🎉': 'spark', '✨': 'spark', '🤯': 'spark', '🧩': 'puzzle', '⚠': 'warning', '☢': 'warning', '🐞': 'warning', '🏢': 'building', '🏬': 'building', '🏫': 'building', '🏛': 'building', '🏨': 'building', '⚔': 'versus', '❤': 'heart', '💜': 'heart', '👍': 'thumb', '👎': 'thumbdown', '📸': 'camera', '📷': 'camera', '📄': 'doc', '📜': 'doc', '📋': 'doc', '💾': 'doc', '🖨': 'doc', '🛤': 'follow', '📱': 'phone', '📲': 'phone', '🛒': 'cart', '⛰': 'flag', '🏁': 'flag', '🔹': 'spark', '🌅': 'bulb', '🌌': 'planet', '🔐': 'lock', '🎮': 'sliders', '😎': 'thumb', '😱': 'warning', '🦩': 'walker', '🐌': 'clock', '🐢': 'clock', '💨': 'bolt', '🟢': 'check', '🦭': 'heart', '🐼': 'robot', '🐂': 'dog',
}
const EMOJI = /(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?)*)/u
const SPLIT = new RegExp(EMOJI.source, 'gu')
const bare = (e: string) => [...e][0]

/** The flat icon for an emoji, if there is one. */
export const iconFor = (emoji: string): GlyphName | undefined => FROM_EMOJI[bare(emoji.trim())]

/**
 * Text that may hold emoji, drawn with flat icons in their place.
 * `<Flat t="🧠 AI" />`. Sizes follow the text unless `size` is given.
 */
export function Flat({ t, size = '1.25em', live = false }: { t: string | undefined | null; size?: number | string; live?: boolean }) {
  if (!t) return null
  if (!EMOJI.test(t)) return <>{t}</>
  return <>{t.split(SPLIT).map((part, i) => {
    const name = i % 2 ? iconFor(part) : undefined
    return name ? <Icon key={i} name={name} size={size} live={live} /> : <Fragment key={i}>{part}</Fragment>
  })}</>
}
