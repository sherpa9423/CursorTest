import 'server-only'

import { Memo } from '@/types/memo'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { sampleMemos } from '@/utils/seedData'

const MEMO_COLUMNS = 'id, title, content, category, tags, summary, created_at, updated_at'

interface MemoRow {
  id: string
  title: string
  content: string
  category: string
  tags: string[] | null
  summary: string | null
  created_at: string
  updated_at: string
}

interface MemoRecord {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  summary?: string
  createdAt: string
  updatedAt: string
}

const normalizeTags = (tags: string[]) => {
  return Array.from(
    new Set(
      tags
        .map(tag => tag.trim())
        .filter(Boolean),
    ),
  )
}

const validateMemo = (memo: MemoRecord) => {
  if (!memo.id.trim()) {
    throw new Error('메모 ID가 올바르지 않습니다.')
  }

  if (!memo.title.trim()) {
    throw new Error('메모 제목을 입력해주세요.')
  }

  if (!memo.content.trim()) {
    throw new Error('메모 내용을 입력해주세요.')
  }
}

const mapMemoRowToMemo = (row: MemoRow): Memo => {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    category: row.category,
    tags: row.tags ?? [],
    summary: row.summary ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

const mapMemoToRow = (memo: MemoRecord) => {
  validateMemo(memo)

  return {
    id: memo.id,
    title: memo.title.trim(),
    content: memo.content.trim(),
    category: memo.category.trim() || 'other',
    tags: normalizeTags(memo.tags),
    summary: memo.summary?.trim() || null,
    created_at: memo.createdAt,
    updated_at: memo.updatedAt,
  }
}

const requireSingleMemo = (row: MemoRow | null, fallbackMessage: string) => {
  if (!row) {
    throw new Error(fallbackMessage)
  }

  return mapMemoRowToMemo(row)
}

export const ensureSeedMemos = async () => {
  const supabase = createSupabaseServerClient()
  const { count, error } = await supabase.from('memos').select('id', { count: 'exact', head: true })

  if (error) {
    throw new Error('Supabase 메모 개수를 확인하지 못했습니다.')
  }

  if ((count ?? 0) > 0) {
    return
  }

  const { error: insertError } = await supabase.from('memos').insert(sampleMemos.map(mapMemoToRow))

  if (insertError) {
    throw new Error('Supabase 목업 데이터를 생성하지 못했습니다.')
  }
}

export const listMemos = async () => {
  const supabase = createSupabaseServerClient()
  const { data, error } = await supabase
    .from('memos')
    .select(MEMO_COLUMNS)
    .order('updated_at', { ascending: false })

  if (error) {
    throw new Error('Supabase 메모 목록을 불러오지 못했습니다.')
  }

  return (data ?? []).map(row => mapMemoRowToMemo(row as MemoRow))
}

export const createMemoRecord = async (memo: MemoRecord) => {
  const supabase = createSupabaseServerClient()
  const { data, error } = await supabase.from('memos').insert(mapMemoToRow(memo)).select(MEMO_COLUMNS).single()

  if (error) {
    throw new Error('메모를 저장하지 못했습니다.')
  }

  return requireSingleMemo(data as MemoRow | null, '저장된 메모를 확인하지 못했습니다.')
}

export const updateMemoRecord = async (memo: MemoRecord) => {
  const supabase = createSupabaseServerClient()
  const { data, error } = await supabase
    .from('memos')
    .update(mapMemoToRow(memo))
    .eq('id', memo.id)
    .select(MEMO_COLUMNS)
    .single()

  if (error) {
    throw new Error('메모를 수정하지 못했습니다.')
  }

  return requireSingleMemo(data as MemoRow | null, '수정된 메모를 확인하지 못했습니다.')
}

export const deleteMemoRecord = async (id: string) => {
  const supabase = createSupabaseServerClient()
  const { error } = await supabase.from('memos').delete().eq('id', id)

  if (error) {
    throw new Error('메모를 삭제하지 못했습니다.')
  }
}

export const saveMemoSummary = async (memo: Memo, summary: string) => {
  const updatedMemo: MemoRecord = {
    ...memo,
    summary,
    updatedAt: new Date().toISOString(),
  }

  return updateMemoRecord(updatedMemo)
}
