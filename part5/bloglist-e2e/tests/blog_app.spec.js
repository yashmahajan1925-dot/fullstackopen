const { test, expect, beforeEach, describe } = require('@playwright/test')

const loginWith = async (page, username, password) => {
  await page.locator('input[type="text"]').first().fill(username)
  await page.locator('input[type="password"]').fill(password)
  await page.getByRole('button', { name: /login/i }).click()
}

const createBlog = async (page, title, author, url) => {
  await page.getByRole('button', { name: /new blog/i }).click()
  await page.getByPlaceholder('write blog title here').fill(title)
  await page.getByPlaceholder('write blog author here').fill(author)
  await page.getByPlaceholder('write blog url here').fill(url)
  await page.getByRole('button', { name: 'create', exact: true }).click()
  await page.getByText(`${title} ${author}`).waitFor()
}

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('http://localhost:3003/api/testing/reset')
    await request.post('http://localhost:3003/api/users', {
      data: {
        name: 'Yash Mahajan',
        username: 'yash',
        password: 'secret123',
      },
    })

    await page.goto('/')
  })

  test('Login form is shown (5.17)', async ({ page }) => {
    await expect(page.locator('input[type="text"]').first()).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
    await expect(page.getByRole('button', { name: /login/i })).toBeVisible()
  })

  describe('Login (5.18)', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'yash', 'secret123')
      await expect(page.getByText(/Yash Mahajan logged in/i)).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'yash', 'wrongpassword')
      await expect(page.getByText(/wrong/i)).toBeVisible()
      await expect(page.getByText(/Yash Mahajan logged in/i)).not.toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'yash', 'secret123')
      await expect(page.getByText(/Yash Mahajan logged in/i)).toBeVisible()
    })

    test('a new blog can be created (5.19)', async ({ page }) => {
      await createBlog(page, 'Playwright E2E', 'Yash', 'https://playwright.dev')
      await expect(page.getByText('Playwright E2E Yash')).toBeVisible()
    })

    test('a blog can be liked (5.20)', async ({ page }) => {
      await createBlog(page, 'Likeable Blog', 'Author One', 'https://example.com')

      await page.getByRole('button', { name: 'view' }).click()
      await page.getByRole('button', { name: 'like' }).click()

      await expect(page.getByText('likes 1')).toBeVisible()
    })

    test('the user who created a blog can delete it (5.21)', async ({ page }) => {
      await createBlog(page, 'Deletable Blog', 'Author One', 'https://example.com')

      await page.getByRole('button', { name: 'view' }).click()
      page.once('dialog', async (dialog) => {
        await dialog.accept()
      })
      await page.getByRole('button', { name: /remove|delete/i }).click()

      await expect(page.getByText('Deletable Blog Author One')).not.toBeVisible()
    })

    test('only the creator sees the delete button (5.22)', async ({ page, request }) => {
      await createBlog(page, 'Yash Private Blog', 'Yash', 'https://example.com')

      await request.post('http://localhost:3003/api/users', {
        data: {
          name: 'Other User',
          username: 'otheruser',
          password: 'password123',
        },
      })

      await page.getByRole('button', { name: /logout/i }).click()
      await loginWith(page, 'otheruser', 'password123')
      await expect(page.getByText(/Other User logged in/i)).toBeVisible()

      await page.getByRole('button', { name: 'view' }).click()
      await expect(page.getByRole('button', { name: /remove|delete/i })).not.toBeVisible()
    })

    test('blogs are ordered by likes with most likes first (5.23)', async ({ page }) => {
      await createBlog(page, 'First Blog', 'Author A', 'https://a.com')
      await createBlog(page, 'Second Blog', 'Author B', 'https://b.com')
      await createBlog(page, 'Third Blog', 'Author C', 'https://c.com')

      // Give Second Blog 1 like
      const secondBlog = page
        .locator('div')
        .filter({ hasText: 'Second Blog Author B' })
        .filter({ has: page.getByRole('button', { name: 'view' }) })
        .last()
      await secondBlog.getByRole('button', { name: 'view' }).click()
      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('likes 1')).toBeVisible()
      await page.getByRole('button', { name: 'hide' }).click()

      // Give Third Blog 2 likes
      const thirdBlog = page
        .locator('div')
        .filter({ hasText: 'Third Blog Author C' })
        .filter({ has: page.getByRole('button', { name: 'view' }) })
        .last()
      await thirdBlog.getByRole('button', { name: 'view' }).click()
      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('likes 1')).toBeVisible()
      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('likes 2')).toBeVisible()
      await page.getByRole('button', { name: 'hide' }).click()

      // Verify order: Third Blog (2) -> Second Blog (1) -> First Blog (0)
      await expect
        .poll(async () => {
          const text = await page.locator('body').innerText()
          const i3 = text.indexOf('Third Blog Author C')
          const i2 = text.indexOf('Second Blog Author B')
          const i1 = text.indexOf('First Blog Author A')
          return i3 < i2 && i2 < i1
        })
        .toBe(true)
    })
  })
})
