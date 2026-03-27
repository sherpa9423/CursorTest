/**
 * 카드 목록 등에서 마크다운 원문을 짧은 평문 미리보기로 보여줄 때 사용합니다.
 */
export function stripMarkdownToPlainText(text: string): string {
  if (!text.trim()) return ''

  let t = text
  t = t.replace(/```[\s\S]*?```/g, ' ')
  t = t.replace(/`[^`]*`/g, ' ')
  t = t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
  t = t.replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
  t = t.replace(/^#{1,6}\s+/gm, '')
  t = t.replace(/^>\s?/gm, '')
  t = t.replace(/\*\*([^*]+)\*\*/g, '$1')
  t = t.replace(/\*([^*]+)\*/g, '$1')
  t = t.replace(/__([^_]+)__/g, '$1')
  t = t.replace(/_([^_]+)_/g, '$1')
  t = t.replace(/~~([^~]+)~~/g, '$1')
  t = t.replace(/^[\s]*[-*+]\s+/gm, '')
  t = t.replace(/^[\s]*\d+\.\s+/gm, '')
  t = t.replace(/^[-*_]{3,}\s*$/gm, '')
  t = t.replace(/\s+/g, ' ').trim()

  return t
}
