import { useState, useEffect } from 'react'
import { Routes, Route, Link, useMatch, useNavigate } from 'react-router-dom'
import {
  AppBar,
  Box,
  Button,
  Container,
  TextField,
  Toolbar,
  Typography,
} from '@mui/material'
import Blog from './components/Blog'
import Notification from './components/Notification'
import BlogForm from './components/BlogForm'
import blogService from './services/blogs'
import loginService from './services/login'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)

  const navigate = useNavigate()
  const match = useMatch('/blogs/:id')

  useEffect(() => {
    blogService.getAll().then((initialBlogs) => {
      setBlogs(initialBlogs)
    })
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')
    if (loggedUserJSON) {
      const loggedUser = JSON.parse(loggedUserJSON)
      setUser(loggedUser)
      blogService.setToken(loggedUser.token)
    }
  }, [])

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => {
      setNotification(null)
    }, 5000)
  }

  const handleLogin = async (event) => {
    event.preventDefault()
    try {
      const loggedUser = await loginService.login({ username, password })
      window.localStorage.setItem(
        'loggedBlogappUser',
        JSON.stringify(loggedUser)
      )
      blogService.setToken(loggedUser.token)
      setUser(loggedUser)
      setUsername('')
      setPassword('')
      showNotification(`Welcome ${loggedUser.name}`)
      navigate('/')
    } catch {
      showNotification('wrong username or password', 'error')
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogappUser')
    blogService.setToken(null)
    setUser(null)
    navigate('/')
  }

  const addBlog = async (blogObject) => {
    try {
      const returnedBlog = await blogService.create(blogObject)
      const blogWithUser = {
        ...returnedBlog,
        user:
          returnedBlog.user && returnedBlog.user.username
            ? returnedBlog.user
            : {
                username: user.username,
                name: user.name,
                id: returnedBlog.user,
              },
      }
      setBlogs(blogs.concat(blogWithUser))
      showNotification(
        `a new blog ${returnedBlog.title} by ${returnedBlog.author} added`
      )
      navigate('/')
    } catch {
      showNotification('failed to add blog', 'error')
    }
  }

  const handleLike = async (blog) => {
    const updatedObject = {
      user: blog.user ? blog.user.id || blog.user : undefined,
      likes: blog.likes + 1,
      author: blog.author,
      title: blog.title,
      url: blog.url,
    }

    try {
      const returnedBlog = await blogService.update(blog.id, updatedObject)
      const updatedWithUser = {
        ...returnedBlog,
        user: blog.user,
      }
      setBlogs(blogs.map((b) => (b.id === blog.id ? updatedWithUser : b)))
    } catch {
      showNotification('failed to like blog', 'error')
    }
  }

  const handleDelete = async (blog) => {
    if (window.confirm(`Remove blog ${blog.title} by ${blog.author}?`)) {
      try {
        await blogService.remove(blog.id)
        setBlogs(blogs.filter((b) => b.id !== blog.id))
        showNotification(`Deleted ${blog.title}`)
        navigate('/')
      } catch {
        showNotification('failed to delete blog', 'error')
      }
    }
  }

  const sortedBlogs = [...blogs].sort((a, b) => b.likes - a.likes)
  const matchedBlog = match
    ? blogs.find((b) => b.id === match.params.id)
    : null

  return (
    <Container maxWidth="md" sx={{ mt: 2 }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Blog App
          </Typography>
          <Button color="inherit" component={Link} to="/">
            blogs
          </Button>
          {user ? (
            <>
              <Button color="inherit" component={Link} to="/create">
                new blog
              </Button>
              <Button color="inherit" onClick={handleLogout}>
                logout
              </Button>
            </>
          ) : (
            <Button color="inherit" component={Link} to="/login">
              login
            </Button>
          )}
        </Toolbar>
      </AppBar>

      <Notification notification={notification} />

      <Routes>
        <Route
          path="/"
          element={
            <Box sx={{ mt: 3 }}>
              <Typography variant="h4" component="h2" gutterBottom>
                blogs
              </Typography>
              <ul>
                {sortedBlogs.map((blog) => (
                  <li key={blog.id}>
                    <Link to={`/blogs/${blog.id}`}>
                      {blog.title} by {blog.author}
                    </Link>
                  </li>
                ))}
              </ul>
            </Box>
          }
        />

        <Route
          path="/blogs/:id"
          element={
            <Blog
              blog={matchedBlog}
              user={user}
              onLike={handleLike}
              onDelete={handleDelete}
            />
          }
        />

        <Route
          path="/create"
          element={<BlogForm createBlog={addBlog} />}
        />

        <Route
          path="/login"
          element={
            <Box sx={{ maxWidth: 320, mt: 3 }}>
              <Typography variant="h5" component="h2" gutterBottom>
                Log in to application
              </Typography>
              <Box
                component="form"
                onSubmit={handleLogin}
                sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
              >
                <TextField
                  label="username"
                  variant="standard"
                  value={username}
                  onChange={({ target }) => setUsername(target.value)}
                />
                <TextField
                  label="password"
                  type="password"
                  variant="standard"
                  value={password}
                  onChange={({ target }) => setPassword(target.value)}
                />
                <Box>
                  <Button variant="contained" color="primary" type="submit">
                    login
                  </Button>
                </Box>
              </Box>
            </Box>
          }
        />
      </Routes>
    </Container>
  )
}

export default App
