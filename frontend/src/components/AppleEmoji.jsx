import { Fragment, useEffect, useMemo, useState } from 'react'

const JSDELIVR_APPLE_64_BASE =
  'https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.1.2/img/apple/64'
const UNPKG_APPLE_64_BASE =
  'https://unpkg.com/emoji-datasource-apple@15.1.2/img/apple/64'

// Verified codepoint map matching emoji-datasource-apple@15.1.2/img/apple/64/*.png
const APPLE_EMOJI_CODEPOINTS = {
  '😊': '1f60a',
  '🙏': '1f64f',
  '🙃': '1f643',
  '🤨': '1f928',
  '💢': '1f4a2',
  '🤬': '1f92c',
  '⚠️': '26a0-fe0f',
  '⚠': '26a0-fe0f',
  '😩': '1f629',
  '🔁': '1f501',
  '😅': '1f605',
  '🙂': '1f642',
  '🔥': '1f525',
  '👍': '1f44d',
  '⚡': '26a1',
  '🎯': '1f3af',
  '🗣️': '1f5e3-fe0f',
  '🗣': '1f5e3-fe0f',
  '🎉': '1f389',
  '🔒': '1f512',
  '😭': '1f62d',
  '🏆': '1f3c6',
  '✨': '2728',
}

const EMOJI_SEGMENT_REGEX = /(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)/gu
const preloadedUrls = new Set()

export function emojiToCodepoint(emoji) {
  if (!emoji) return ''
  const trimmed = String(emoji).trim()
  if (APPLE_EMOJI_CODEPOINTS[trimmed]) {
    return APPLE_EMOJI_CODEPOINTS[trimmed]
  }
  const points = []
  for (const ch of Array.from(trimmed)) {
    const cp = ch.codePointAt(0)
    if (cp !== undefined) {
      points.push(cp.toString(16))
    }
  }
  return points.join('-')
}

export function getAppleEmojiUrl(codepoint) {
  return `${JSDELIVR_APPLE_64_BASE}/${codepoint}.png`
}

function buildCandidateUrls(primaryCode) {
  if (!primaryCode) return []
  const altCode = primaryCode.includes('-fe0f')
    ? primaryCode.replace(/-fe0f/g, '')
    : `${primaryCode}-fe0f`

  const urls = [
    `${JSDELIVR_APPLE_64_BASE}/${primaryCode}.png`,
    ...(altCode && altCode !== primaryCode ? [`${JSDELIVR_APPLE_64_BASE}/${altCode}.png`] : []),
    `${UNPKG_APPLE_64_BASE}/${primaryCode}.png`,
    ...(altCode && altCode !== primaryCode ? [`${UNPKG_APPLE_64_BASE}/${altCode}.png`] : []),
  ]
  return urls
}

/**
 * Eagerly preloads and decodes Apple Emoji 64px PNGs into browser cache
 * so transitions paint on the first frame with zero blank flash.
 */
export function preloadAppleEmojis(emojis = []) {
  if (typeof window === 'undefined' || typeof Image === 'undefined') return
  for (const emoji of emojis) {
    const code = emojiToCodepoint(emoji)
    if (!code) continue
    const url = getAppleEmojiUrl(code)
    if (preloadedUrls.has(url)) continue
    preloadedUrls.add(url)
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.decoding = 'sync'
    img.src = url
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {})
    }
  }
}

/**
 * Renders a crisp macOS/Apple-style 64px PNG emoji from emoji-datasource-apple@15.1.2,
 * with smart fallback chain (jsDelivr -> alt -fe0f -> unpkg mirror -> native emoji text).
 */
export default function AppleEmoji({
  emoji,
  sizeClassName = 'h-[1.12em] w-[1.12em]',
  className = 'align-[-0.18em]',
  alt,
}) {
  const primaryCode = emojiToCodepoint(emoji)
  const candidateUrls = useMemo(() => buildCandidateUrls(primaryCode), [primaryCode])
  const [urlIndex, setUrlIndex] = useState(0)

  useEffect(() => {
    setUrlIndex(0)
  }, [primaryCode])

  if (!emoji) return null

  const activeUrl = candidateUrls[urlIndex]

  if (!activeUrl) {
    return (
      <span
        className={`inline-block select-none ${sizeClassName} ${className}`.trim()}
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
      >
        {emoji}
      </span>
    )
  }

  return (
    <img
      src={activeUrl}
      alt={alt ?? emoji}
      crossOrigin="anonymous"
      draggable={false}
      decoding="sync"
      loading="eager"
      onError={() => {
        setUrlIndex((prev) => prev + 1)
      }}
      className={`inline-block aspect-square object-contain select-none ${sizeClassName} ${className}`.trim()}
    />
  )
}

/**
 * Splits a string and replaces any Unicode emoji segments with <AppleEmoji />.
 */
export function renderTextWithAppleEmoji(
  text,
  {
    sizeClassName = 'h-[1.12em] w-[1.12em]',
    emojiClassName = 'align-[-0.18em]',
  } = {},
) {
  if (typeof text !== 'string' || !text) return text
  const parts = text.split(EMOJI_SEGMENT_REGEX)
  if (parts.length <= 1) return text

  return parts.map((part, idx) => {
    if (!part) return null
    if (idx % 2 === 1) {
      return (
        <AppleEmoji
          key={`${part}-${idx}`}
          emoji={part}
          sizeClassName={sizeClassName}
          className={emojiClassName}
        />
      )
    }
    return <Fragment key={idx}>{part}</Fragment>
  })
}

export function AppleEmojiText({ text, sizeClassName, emojiClassName }) {
  return <>{renderTextWithAppleEmoji(text, { sizeClassName, emojiClassName })}</>
}
