import { describe, test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

describe('<Blog />', () => {
  const sampleBlog = {
    title: 'Testing React Components',
    author: 'Yash Mahajan',
    url: 'https://example.com/testing',
    likes: 10,
    user: {
      username: 'yash',
      name: 'Yash',
    },
  }

  test('renders title and author, but not url or likes by default (5.13)', () => {
    render(<Blog blog={sampleBlog} />)

    expect(screen.getByText(/Testing React Components/)).toBeDefined()
    expect(screen.getByText(/Yash Mahajan/)).toBeDefined()
    expect(screen.queryByText('https://example.com/testing')).toBeNull()
    expect(screen.queryByText(/likes 10/)).toBeNull()
  })

  test('renders url and likes when view button is clicked (5.14)', async () => {
    const user = userEvent.setup()
    render(<Blog blog={sampleBlog} />)

    const viewButton = screen.getByText('view')
    await user.click(viewButton)

    expect(screen.getByText('https://example.com/testing')).toBeDefined()
    expect(screen.getByText(/likes 10/)).toBeDefined()
  })

  test('calls like event handler twice when like button is clicked twice (5.15)', async () => {
    const user = userEvent.setup()
    const mockLikeHandler = vi.fn()

    render(<Blog blog={sampleBlog} onLike={mockLikeHandler} />)

    const viewButton = screen.getByText('view')
    await user.click(viewButton)

    const likeButton = screen.getByText('like')
    await user.click(likeButton)
    await user.click(likeButton)

    expect(mockLikeHandler.mock.calls).toHaveLength(2)
  })
})
