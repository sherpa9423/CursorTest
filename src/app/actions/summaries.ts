'use server'

import { revalidatePath } from 'next/cache'
import { generateMemoSummaryText } from '@/lib/gemini'
import { saveMemoSummary } from '@/lib/memos'
import { Memo } from '@/types/memo'

export const summarizeMemoAction = async (memo: Memo) => {
  const summary = await generateMemoSummaryText({
    title: memo.title,
    content: memo.content,
  })
  const updatedMemo = await saveMemoSummary(memo, summary)

  revalidatePath('/')

  return updatedMemo
}
