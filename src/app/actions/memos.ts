'use server'

import { revalidatePath } from 'next/cache'
import {
  createMemoRecord,
  deleteMemoRecord,
  listMemos,
  updateMemoRecord,
} from '@/lib/memos'
import { Memo } from '@/types/memo'

export const listMemosAction = async () => {
  return listMemos()
}

export const createMemoAction = async (memo: Memo) => {
  const createdMemo = await createMemoRecord(memo)
  revalidatePath('/')
  return createdMemo
}

export const updateMemoAction = async (memo: Memo) => {
  const updatedMemo = await updateMemoRecord(memo)
  revalidatePath('/')
  return updatedMemo
}

export const deleteMemoAction = async (id: string) => {
  await deleteMemoRecord(id)
  revalidatePath('/')
}
