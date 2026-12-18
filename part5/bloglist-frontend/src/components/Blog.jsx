import { Box, Button, Link as MuiLink, Paper, Typography } from '@mui/material'

const Blog = ({ blog, user, onLike, onDelete }) => {
  if (!blog) {
    return null
  }

  const isCreator =
    user &&
    blog.user &&
    (blog.user.username === user.username || blog.user === user.id)

  return (
    <Paper elevation={2} sx={{ p: 3, mt: 3, maxWidth: 600 }}>
      <Typography variant="h4" component="h2" gutterBottom>
        {blog.title}
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        by {blog.author}
      </Typography>
      <Box sx={{ my: 1 }}>
        <MuiLink href={blog.url} target="_blank" rel="noopener noreferrer">
          {blog.url}
        </MuiLink>
      </Box>
      {blog.user && blog.user.name && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Added by {blog.user.name}
        </Typography>
      )}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Typography variant="body1">{blog.likes} likes</Typography>
        {user && (
          <Button
            variant="outlined"
            size="small"
            onClick={() => onLike(blog)}
          >
            like
          </Button>
        )}
        {isCreator && (
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={() => onDelete(blog)}
          >
            remove
          </Button>
        )}
      </Box>
    </Paper>
  )
}

export default Blog
