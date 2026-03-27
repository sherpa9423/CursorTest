import { test, expect } from '@playwright/test'

test.describe('메모 AI 요약', () => {
  test('요약 생성 후 결과가 표시되고 저장된다', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: '📝 메모 앱' })).toBeVisible()

    await page.getByRole('heading', { name: '프로젝트 회의 준비' }).click()

    await expect(page.getByTestId('memo-viewer-summary-section')).toBeVisible()
    await page.getByTestId('memo-viewer-summary-generate').click()

    await expect(page.getByTestId('memo-viewer-summary-text')).toHaveText(/\S+/)
    const generatedSummary = await page.getByTestId('memo-viewer-summary-text').textContent()

    await page.keyboard.press('Escape')
    await page.getByRole('heading', { name: '프로젝트 회의 준비' }).click()

    await expect(page.getByTestId('memo-viewer-summary-text')).toHaveText(
      generatedSummary ?? '',
    )
  })
})
