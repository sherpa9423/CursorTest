'use client'

import { useMemo, useState } from 'react'
import MemoForm from '@/components/MemoForm'
import MemoList from '@/components/MemoList'
import MemoViewer from '@/components/MemoViewer'
import { useMemos } from '@/hooks/useMemos'
import { Memo, MemoFormData } from '@/types/memo'

interface HomeClientProps {
  initialMemos: Memo[]
}

export default function HomeClient({ initialMemos }: HomeClientProps) {
  const {
    memos,
    loading,
    searchQuery,
    selectedCategory,
    stats,
    createMemo,
    updateMemo,
    summarizeMemo,
    deleteMemo,
    searchMemos,
    filterByCategory,
    getMemoById,
  } = useMemos(initialMemos)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingMemoId, setEditingMemoId] = useState<string | null>(null)
  const [selectedMemoId, setSelectedMemoId] = useState<string | null>(null)

  const editingMemo = useMemo(() => {
    return editingMemoId ? getMemoById(editingMemoId) ?? null : null
  }, [editingMemoId, getMemoById])

  const selectedMemo = useMemo(() => {
    return selectedMemoId ? getMemoById(selectedMemoId) ?? null : null
  }, [selectedMemoId, getMemoById])

  const handleCreateMemo = async (formData: MemoFormData) => {
    await createMemo(formData)
    setIsFormOpen(false)
    setEditingMemoId(null)
  }

  const handleUpdateMemo = async (formData: MemoFormData) => {
    if (!editingMemo) return

    await updateMemo(editingMemo.id, formData)
    setEditingMemoId(null)
    setIsFormOpen(false)
  }

  const handleEditMemo = (memo: Memo) => {
    setSelectedMemoId(null)
    setEditingMemoId(memo.id)
    setIsFormOpen(true)
  }

  const handleViewMemo = (memo: Memo) => {
    setSelectedMemoId(memo.id)
  }

  const handleGenerateSummary = async (memo: Memo) => {
    const updatedMemo = await summarizeMemo(memo)
    setSelectedMemoId(updatedMemo.id)
    return updatedMemo
  }

  const handleDeleteMemo = async (id: string) => {
    if (selectedMemoId === id) {
      setSelectedMemoId(null)
    }

    if (editingMemoId === id) {
      setEditingMemoId(null)
      setIsFormOpen(false)
    }

    await deleteMemo(id)
  }

  const handleCloseForm = () => {
    setIsFormOpen(false)
    setEditingMemoId(null)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <h1 className="text-2xl font-bold text-gray-900">📝 메모 앱</h1>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => setIsFormOpen(true)}
              className="inline-flex items-center rounded-lg border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <svg
                className="mr-2 h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              새 메모
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <MemoList
          memos={memos}
          loading={loading}
          searchQuery={searchQuery}
          selectedCategory={selectedCategory}
          onSearchChange={searchMemos}
          onCategoryChange={filterByCategory}
          onViewMemo={handleViewMemo}
          onEditMemo={handleEditMemo}
          onDeleteMemo={handleDeleteMemo}
          stats={stats}
        />
      </main>

      <MemoViewer
        memo={selectedMemo}
        onClose={() => setSelectedMemoId(null)}
        onEdit={handleEditMemo}
        onDelete={handleDeleteMemo}
        onGenerateSummary={handleGenerateSummary}
      />

      <MemoForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={editingMemo ? handleUpdateMemo : handleCreateMemo}
        editingMemo={editingMemo}
      />
    </div>
  )
}
