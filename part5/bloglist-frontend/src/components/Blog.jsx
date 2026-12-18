import { useState } from 'react'

const Blog = ({ blog, onLike, onRemove, currentUser }) => {
  const [detailsVisible, setDetailsVisible] = useState(false)

  const blogStyle = {
    paddingTop: 10,
    paddingLeft: 2,
    border: 'solid',
    borderWidth: 1,
    marginBottom: 5,
  }

  const removeButtonStyle = {
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: 4,
    padding: '2px 8px',
    cursor: 'pointer',
  }

  const showRemove =
    currentUser &&
    blog.user &&
    blog.user.username === currentUser.username

  return (
    <div style={blogStyle} className="blog">
      <div>
        {blog.title} {blog.author}{' '}
        <button type="button" onClick={() => setDetailsVisible(!detailsVisible)}>
          {detailsVisible ? 'hide' : 'view'}
        </button>
      </div>
      {detailsVisible && (
        <div className="blog-details">
          <div>{blog.url}</div>
          <div>
            likes {blog.likes}{' '}
            <button type="button" onClick={() => onLike(blog)}>
              like
            </button>
          </div>
          <div>{blog.user?.name}</div>
          {showRemove && (
            <button
              type="button"
              style={removeButtonStyle}
              onClick={() => onRemove(blog)}
            >
              remove
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default Blog
