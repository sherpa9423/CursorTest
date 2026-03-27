'use client'

import { useCallback, useEffect, useState } from 'react'
import MDEditor from '@uiw/react-md-editor'
import { Memo, MEMO_CATEGORIES } from '@/types/memo'

const MIN_CONTENT_LENGTH = 10

interface MemoViewerProps {
  memo: Memo | null
  onClose: () => void
  onEdit: (memo: Memo) => void
  onDelete: (id: string) => Promise<void>
  onGenerateSummary: (memo: Memo) => Promise<Memo>
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const getCategoryColor = (category: string) => {
  const colors = {
    personal: 'bg-blue-100 text-blue-800',
    work: 'bg-green-100 text-green-800',
    study: 'bg-purple-100 text-purple-800',
    idea: 'bg-yellow-100 text-yellow-800',
    other: 'bg-gray-100 text-gray-800',
  }

  return colors[category as keyof typeof colors] || colors.other
}

export default function MemoViewer({
  memo,
  onClose,
  onEdit,
  onDelete,
  onGenerateSummary,
}: MemoViewerProps) {
  const [summarizing, setSummarizing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [summaryError, setSummaryError] = useState<string | null>(null)

  useEffect(() => {
    if (!memo) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [memo, onClose])

  useEffect(() => {
    setSummaryError(null)
    setSummarizing(false)
  }, [memo?.id])

  const handleSummarize = useCallback(async () => {
    if (!memo) return

    const trimmed = memo.content.trim()
    if (trimmed.length < MIN_CONTENT_LENGTH) {
      setSummaryError(`요약하려면 본문이 ${MIN_CONTENT_LENGTH}자 이상이어야 합니다.`)
      return
    }

    setSummarizing(true)
    setSummaryError(null)

    try {
      await onGenerateSummary(memo)
    } catch (error) {
      setSummaryError(
        error instanceof Error ? error.message : '요약을 가져오지 못했습니다.',
      )
    } finally {
      setSummarizing(false)
    }
  }, [memo, onGenerateSummary])

  if (!memo) return null

  const handleDelete = async () => {
    if (window.confirm('정말로 이 메모를 삭제하시겠습니까?')) {
      setDeleting(true)

      try {
        await onDelete(memo.id)
      } catch (error) {
        setSummaryError(
          error instanceof Error ? error.message : '메모를 삭제하지 못했습니다.',
        )
      } finally {
        setDeleting(false)
      }
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={e => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-lg bg-white shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="memo-viewer-title"
      >
        <div className="p-6">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2 py-1 text-xs font-medium ${getCategoryColor(memo.category)}`}
                >
                  {MEMO_CATEGORIES[memo.category as keyof typeof MEMO_CATEGORIES] ||
                    memo.category}
                </span>
                <span className="text-sm text-gray-500">
                  수정일 {formatDate(memo.updatedAt)}
                </span>
                <span className="text-sm text-gray-500">
                  생성일 {formatDate(memo.createdAt)}
                </span>
              </div>
              <h2
                id="memo-viewer-title"
                className="break-words text-2xl font-semibold text-gray-900"
              >
                {memo.title}
              </h2>
            </div>

            <button
              onClick={onClose}
              className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
              aria-label="메모 상세 닫기"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div
            data-color-mode="light"
            className="memo-markdown-view mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4"
          >
            <MDEditor.Markdown source={memo.content} />
          </div>

          <section
            className="mb-6 rounded-lg border border-indigo-100 bg-indigo-50/50 p-4"
            aria-labelledby="memo-summary-heading"
            data-testid="memo-viewer-summary-section"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3
                id="memo-summary-heading"
                className="text-sm font-semibold text-indigo-900"
              >
                AI 요약
              </h3>
              <button
                type="button"
                data-testid="memo-viewer-summary-generate"
                disabled={summarizing}
                onClick={handleSummarize}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {summarizing ? '요약 생성 중…' : memo.summary ? '요약 다시 생성' : '요약 생성'}
              </button>
            </div>
            {memo.summary && (
              <p
                data-testid="memo-viewer-summary-text"
                className="whitespace-pre-wrap text-sm leading-relaxed text-gray-800"
              >
                {memo.summary}
              </p>
            )}
            {!memo.summary && !summaryError && (
              <p className="text-sm text-gray-600">
                Gemini로 메모를 요약합니다. 한 번 생성하면 저장되어 다음에도 표시됩니다.
              </p>
            )}
            {summaryError && (
              <p
                data-testid="memo-viewer-summary-error"
                className="text-sm text-red-600"
                role="alert"
              >
                {summaryError}
              </p>
            )}
          </section>

          {memo.tags.length > 0 && (
            <div className="mb-6 flex flex-wrap gap-2">
              {memo.tags.map(tag => (
                <span
                  key={tag}
                  className="rounded-md bg-gray-100 px-3 py-1 text-sm text-gray-600"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 transition-colors hover:bg-gray-50"
            >
              닫기
            </button>
            <button
              type="button"
              onClick={() => onEdit(memo)}
                disabled={deleting}
              className="rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700"
            >
              편집
            </button>
            <button
              type="button"
              onClick={handleDelete}
                disabled={deleting}
              className="rounded-lg bg-red-600 px-4 py-2 text-white transition-colors hover:bg-red-700"
            >
                {deleting ? '삭제 중...' : '삭제'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
