import { describe, test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

describe('<BlogForm />', () => {
  test('calls createBlog with right details when a new blog is created (5.16)', async () => {
    const user = userEvent.setup()
    const createBlog = vi.fn()

    render(<BlogForm createBlog={createBlog} />)

    const titleInput = screen.getByPlaceholderText('write blog title here')
    const authorInput = screen.getByPlaceholderText('write blog author here')
    const urlInput = screen.getByPlaceholderText('write blog url here')
    const createButton = screen.getByText('create')

    await user.type(titleInput, 'Full Stack Testing')
    await user.type(authorInput, 'Robert Martin')
    await user.type(urlInput, 'https://cleancoder.com')
    await user.click(createButton)

    expect(createBlog.mock.calls).toHaveLength(1)
    expect(createBlog.mock.calls[0][0]).toEqual({
      title: 'Full Stack Testing',
      author: 'Robert Martin',
      url: 'https://cleancoder.com',
    })
  })
})
