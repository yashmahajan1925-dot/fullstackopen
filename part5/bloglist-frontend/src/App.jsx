import { useState, useEffect } from 'react'
import Blog from './components/Blog'
import Notification from './components/Notification'
import blogService from './services/blogs'
import loginService from './services/login'

const STORAGE_KEY = 'blogAppUser'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [currentUser, setCurrentUser] = useState(null)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const [blogTitle, setBlogTitle] = useState('')
  const [blogAuthor, setBlogAuthor] = useState('')
  const [blogUrl, setBlogUrl] = useState('')

  const [notice, setNotice] = useState({ message: null, type: 'success' })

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

  const onCreateBlog = async (event) => {
    event.preventDefault()
    try {
      const created = await blogService.create({
        title: blogTitle,
        author: blogAuthor,
        url: blogUrl,
      })
      setBlogs((prev) => prev.concat(created))
      triggerNotice(`a new blog ${created.title} by ${created.author} added`, 'success')
      setBlogTitle('')
      setBlogAuthor('')
      setBlogUrl('')
    } catch {
      triggerNotice('failed to add blog', 'error')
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

  return (
    <div>
      <h2>blogs</h2>
      <Notification message={notice.message} type={notice.type} />
      <p>
        {currentUser.name} logged in{' '}
        <button type="button" onClick={onLogout}>logout</button>
      </p>

      <h2>create new</h2>
      <form onSubmit={onCreateBlog}>
        <div>
          title:
          <input
            type="text"
            value={blogTitle}
            onChange={({ target }) => setBlogTitle(target.value)}
          />
        </div>
        <div>
          author:
          <input
            type="text"
            value={blogAuthor}
            onChange={({ target }) => setBlogAuthor(target.value)}
          />
        </div>
        <div>
          url:
          <input
            type="text"
            value={blogUrl}
            onChange={({ target }) => setBlogUrl(target.value)}
          />
        </div>
        <button type="submit">create</button>
      </form>

      {blogs.map((blog) => (
        <Blog key={blog.id} blog={blog} />
      ))}
    </div>
  )
}

export default App
