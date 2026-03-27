import { expect, test } from '@playwright/test'

test.describe('메모 CRUD', () => {
  test('메모를 생성하고 수정한 뒤 삭제할 수 있다', async ({ page }) => {
    const uniqueId = Date.now().toString()
    const createdTitle = `E2E 메모 ${uniqueId}`
    const updatedTitle = `${createdTitle} 수정`

    await page.goto('/')
    await expect(page.getByRole('heading', { name: '📝 메모 앱' })).toBeVisible()

    await page.getByRole('button', { name: '새 메모' }).click()
    await page.getByTestId('memo-form-title').fill(createdTitle)
    await page.locator('.w-md-editor-text-input').fill('Supabase CRUD 마이그레이션 검증용 메모 본문입니다.')
    await page.getByTestId('memo-form-category').selectOption('work')
    await page.getByTestId('memo-form-tag-input').fill('e2e')
    await page.getByTestId('memo-form-add-tag').click()
    await page.getByTestId('memo-form-submit').click()

    await expect(page.getByRole('heading', { name: createdTitle })).toBeVisible()

    await page.getByRole('heading', { name: createdTitle }).click()
    await page.getByRole('dialog').getByRole('button', { name: '편집' }).click()
    await page.getByTestId('memo-form-title').fill(updatedTitle)
    await page.getByTestId('memo-form-submit').click()

    await expect(page.getByRole('heading', { name: updatedTitle })).toBeVisible()

    await page.getByRole('heading', { name: updatedTitle }).click()
    page.once('dialog', dialog => dialog.accept())
    await page.getByRole('dialog').getByRole('button', { name: '삭제' }).click()

    await expect(page.getByRole('heading', { name: updatedTitle })).toHaveCount(0)
  })
})
