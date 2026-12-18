import { describe, test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import Blog from './Blog'

describe('<Blog /> (5.27)', () => {
  const blog = {
    title: 'Component testing is done with react-testing-library',
    author: 'Robert C. Martin',
    url: 'https://reactpatterns.com/',
    likes: 5,
    user: {
      username: 'yash',
      name: 'Yash Mahajan',
      id: '12345',
    },
  }

  test('displays blog info and likes to unauthenticated users without buttons', () => {
    render(<Blog blog={blog} user={null} onLike={vi.fn()} onDelete={vi.fn()} />)

    expect(screen.getByText(blog.title)).toBeVisible()
    expect(screen.getByText(`by ${blog.author}`)).toBeVisible()
    expect(screen.getByText(blog.url)).toBeVisible()
    expect(screen.getByText(`${blog.likes} likes`)).toBeVisible()
    expect(screen.queryByRole('button', { name: /like/i })).toBeNull()
    expect(screen.queryByRole('button', { name: /remove/i })).toBeNull()
  })

  test('shows only the like button to authenticated users who are not the creator', () => {
    const otherUser = {
      username: 'otheruser',
      name: 'Other User',
      id: '99999',
    }

    render(<Blog blog={blog} user={otherUser} onLike={vi.fn()} onDelete={vi.fn()} />)

    expect(screen.getByRole('button', { name: /like/i })).toBeVisible()
    expect(screen.queryByRole('button', { name: /remove/i })).toBeNull()
  })

  test('shows both like and remove buttons to the blog creator', () => {
    const creatorUser = {
      username: 'yash',
      name: 'Yash Mahajan',
      id: '12345',
    }

    render(<Blog blog={blog} user={creatorUser} onLike={vi.fn()} onDelete={vi.fn()} />)

    expect(screen.getByRole('button', { name: /like/i })).toBeVisible()
    expect(screen.getByRole('button', { name: /remove/i })).toBeVisible()
  })
})
