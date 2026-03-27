import { Memo } from '@/types/memo'

export const mergeMemoList = (memos: Memo[], nextMemo: Memo) => {
  return [
    nextMemo,
    ...memos.filter(memo => memo.id !== nextMemo.id),
  ].sort((left, right) => {
    return new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime()
  })
}
