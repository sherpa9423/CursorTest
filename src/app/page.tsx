import HomeClient from '@/components/HomeClient'
import { ensureSeedMemos, listMemos } from '@/lib/memos'

export default async function Home() {
  await ensureSeedMemos()
  const initialMemos = await listMemos()

  return <HomeClient initialMemos={initialMemos} />
}
