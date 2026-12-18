import { useState, useEffect, useRef } from 'react'
import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import Notification from './components/Notification'
import Togglable from './components/Togglable'
import blogService from './services/blogs'
import loginService from './services/login'

const STORAGE_KEY = 'blogAppUser'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [currentUser, setCurrentUser] = useState(null)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [notice, setNotice] = useState({ message: null, type: 'success' })

  const blogFormRef = useRef()

  const triggerNotice = (message, type = 'success') => {
    setNotice({ message, type })
    setTimeout(() => {
      setNotice({ message: null, type: 'success' })
    }, 4000)
  }

  useEffect(() => {
    const fetchBlogs = async () => {
      const initialBlogs = await blogService.getAll()
      setBlogs(initialBlogs)
    }
    fetchBlogs()
  }, [])

  useEffect(() => {
    const savedSession = window.localStorage.getItem(STORAGE_KEY)
    if (savedSession) {
      const parsedUser = JSON.parse(savedSession)
      setCurrentUser(parsedUser)
      blogService.setToken(parsedUser.token)
    }
  }, [])

  const onLoginSubmit = async (event) => {
    event.preventDefault()
    try {
      const loggedInUser = await loginService.login({ username, password })
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(loggedInUser))
      blogService.setToken(loggedInUser.token)
      setCurrentUser(loggedInUser)
      setUsername('')
      setPassword('')
    } catch {
      triggerNotice('wrong username or password', 'error')
    }
  }

  const onLogout = () => {
    window.localStorage.removeItem(STORAGE_KEY)
    blogService.setToken(null)
    setCurrentUser(null)
  }

  const handleCreateBlog = async (blogObject) => {
    try {
      const created = await blogService.create(blogObject)
      const createdWithUser = {
        ...created,
        user:
          typeof created.user === 'object' && created.user !== null
            ? created.user
            : {
                username: currentUser.username,
                name: currentUser.name,
                id: created.user,
              },
      }
      setBlogs((prev) => prev.concat(createdWithUser))
      blogFormRef.current.toggleVisibility()
      triggerNotice(
        `a new blog ${created.title} by ${created.author} added`,
        'success'
      )
    } catch {
      triggerNotice('failed to add blog', 'error')
    }
  }

  const handleLikeBlog = async (blog) => {
    try {
      const payload = {
        user: blog.user?.id || blog.user,
        likes: blog.likes + 1,
        author: blog.author,
        title: blog.title,
        url: blog.url,
      }
      const updated = await blogService.update(blog.id, payload)
      const updatedWithUser = {
        ...updated,
        user:
          typeof updated.user === 'object' && updated.user !== null
            ? updated.user
            : blog.user,
      }
      setBlogs((prev) =>
        prev.map((item) => (item.id === blog.id ? updatedWithUser : item))
      )
    } catch {
      triggerNotice('failed to update likes', 'error')
    }
  }

  const handleRemoveBlog = async (blog) => {
    const confirmed = window.confirm(
      `Remove blog ${blog.title} by ${blog.author}`
    )
    if (!confirmed) {
      return
    }

    try {
      await blogService.remove(blog.id)
      setBlogs((prev) => prev.filter((item) => item.id !== blog.id))
      triggerNotice(`removed blog ${blog.title} by ${blog.author}`, 'success')
    } catch {
      triggerNotice('failed to remove blog', 'error')
    }
  }

  if (!currentUser) {
    return (
      <div>
        <h2>log in to application</h2>
        <Notification message={notice.message} type={notice.type} />
        <form onSubmit={onLoginSubmit}>
          <div>
            username
            <input
              type="text"
              value={username}
              name="Username"
              onChange={({ target }) => setUsername(target.value)}
            />
          </div>
          <div>
            password
            <input
              type="password"
              value={password}
              name="Password"
              onChange={({ target }) => setPassword(target.value)}
            />
          </div>
          <button type="submit">login</button>
        </form>
      </div>
    )
  }

  const sortedBlogs = [...blogs].sort((a, b) => b.likes - a.likes)

  return (
    <div>
      <h2>blogs</h2>
      <Notification message={notice.message} type={notice.type} />
      <p>
        {currentUser.name} logged in{' '}
        <button type="button" onClick={onLogout}>
          logout
        </button>
      </p>

      <Togglable buttonLabel="create new blog" ref={blogFormRef}>
        <BlogForm createBlog={handleCreateBlog} />
      </Togglable>

      {sortedBlogs.map((blog) => (
        <Blog
          key={blog.id}
          blog={blog}
          onLike={handleLikeBlog}
          onRemove={handleRemoveBlog}
          currentUser={currentUser}
        />
      ))}
    </div>
  )
}

export default App
