import { useState } from 'react'
import { Box, Button, TextField, Typography } from '@mui/material'

const BlogForm = ({ createBlog }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    createBlog({
      title,
      author,
      url,
    })
    setTitle('')
    setAuthor('')
    setUrl('')
  }

  return (
    <Box sx={{ maxWidth: 400, mt: 2 }}>
      <Typography variant="h5" component="h2" gutterBottom>
        create new
      </Typography>
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
      >
        <TextField
          label="title"
          placeholder="write blog title here"
          value={title}
          onChange={({ target }) => setTitle(target.value)}
          size="small"
          fullWidth
        />
        <TextField
          label="author"
          placeholder="write blog author here"
          value={author}
          onChange={({ target }) => setAuthor(target.value)}
          size="small"
          fullWidth
        />
        <TextField
          label="url"
          placeholder="write blog url here"
          value={url}
          onChange={({ target }) => setUrl(target.value)}
          size="small"
          fullWidth
        />
        <Box>
          <Button variant="contained" color="primary" type="submit">
            create
          </Button>
        </Box>
      </Box>
    </Box>
  )
}

export default BlogForm
