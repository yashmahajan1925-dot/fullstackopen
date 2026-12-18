const { test, expect, beforeEach, describe } = require('@playwright/test')

const loginWith = async (page, username, password) => {
  await page.getByRole('link', { name: /login/i }).click()
  await page.getByLabel('username').fill(username)
  await page.getByLabel('password').fill(password)
  await page.getByRole('button', { name: /login/i }).click()
}

const createBlog = async (page, title, author, url) => {
  await page.getByRole('link', { name: /new blog/i }).click()
  await page.getByPlaceholder('write blog title here').fill(title)
  await page.getByPlaceholder('write blog author here').fill(author)
  await page.getByPlaceholder('write blog url here').fill(url)
  await page.getByRole('button', { name: /create/i }).click()
  await page.getByRole('link', { name: `${title} by ${author}` }).waitFor()
}

describe('Blog app (5.28)', () => {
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

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'yash', 'secret123')
      await expect(page.getByRole('button', { name: /logout/i })).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'yash', 'wrongpassword')
      await expect(page.getByText(/wrong username or password/i)).toBeVisible()
      await expect(page.getByRole('button', { name: /logout/i })).not.toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, 'yash', 'secret123')
      await expect(page.getByRole('button', { name: /logout/i })).toBeVisible()
    })

    test('a logged-in user can create a blog', async ({ page }) => {
      await createBlog(page, 'Playwright Routed Blog', 'Yash', 'https://playwright.dev')
      await expect(
        page.getByRole('link', { name: 'Playwright Routed Blog by Yash' })
      ).toBeVisible()
    })

    test('a logged-in user can like blogs', async ({ page }) => {
      await createBlog(page, 'Likeable Blog', 'Author One', 'https://example.com')

      await page.getByRole('link', { name: 'Likeable Blog by Author One' }).click()
      await expect(page.getByText('0 likes')).toBeVisible()
      await page.getByRole('button', { name: /like/i }).click()

      await expect(page.getByText('1 likes')).toBeVisible()
    })

    test('a logged-in user can delete a blog', async ({ page }) => {
      await createBlog(page, 'Deletable Blog', 'Author One', 'https://example.com')

      await page.getByRole('link', { name: 'Deletable Blog by Author One' }).click()
      page.once('dialog', async (dialog) => {
        await dialog.accept()
      })
      await page.getByRole('button', { name: /remove/i }).click()

      await expect(
        page.getByRole('link', { name: 'Deletable Blog by Author One' })
      ).not.toBeVisible()
    })
  })
})
