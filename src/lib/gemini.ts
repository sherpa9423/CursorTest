import 'server-only'

import { GoogleGenAI } from '@google/genai'

const MODEL_ID = 'gemini-2.5-flash-lite'
const MIN_CONTENT_LENGTH = 10

interface GenerateMemoSummaryInput {
  title: string
  content: string
}

export const generateMemoSummaryText = async ({
  title,
  content,
}: GenerateMemoSummaryInput) => {
  const rawTitle = title.trim()
  const rawContent = content.trim()

  if (rawContent.length < MIN_CONTENT_LENGTH) {
    throw new Error(`요약할 본문이 ${MIN_CONTENT_LENGTH}자 이상이어야 합니다.`)
  }

  const mockSummary = process.env.MOCK_GEMINI_SUMMARY?.trim()
  if (mockSummary) {
    return mockSummary
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error('서버에 Gemini API 키가 설정되지 않았습니다.')
  }

  const prompt = `다음 메모를 한국어로 간결하게 3~5문장으로 요약해 주세요. 불필요한 서론 없이 핵심만 전달하세요.

제목: ${rawTitle || '(없음)'}

본문:
${rawContent}`

  try {
    const ai = new GoogleGenAI({ apiKey })
    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: prompt,
    })

    const text = response.text?.trim()
    if (!text) {
      throw new Error('요약을 생성하지 못했습니다.')
    }

    return text
  } catch (error) {
    console.error('Gemini summarize error:', error)
    throw new Error('요약 생성 중 오류가 발생했습니다.')
  }
}
