const blogsRouter = require('express').Router()
const Blog = require('../models/blog')

// GET all blogs
blogsRouter.get('/', async (request, response) => {
  const blogs = await Blog
    .find({})
    .populate('user', { username: 1, name: 1 })

  response.json(blogs)
})

// POST a new blog
blogsRouter.post('/', async (request, response, next) => {
  const body = request.body
  // Get the user from the `userExtractor` middleware
  const user = request.user

  if (!user) {
    return response.status(401).json({ error: 'operation requires authentication' })
  }

  const blog = new Blog({
    title: body.title,
    author: body.author,
    url: body.url,
    likes: body.likes, // Mongoose schema will default to 0 if undefined
    user: user._id
  })

  try {
    const savedBlog = await blog.save()

    // Add blog to the user's list of blogs
    user.blogs = user.blogs.concat(savedBlog._id)
    await user.save()

    // Populate user info in the response
    const blogToReturn = await Blog.findById(savedBlog._id).populate('user', { username: 1, name: 1 })
    response.status(201).json(blogToReturn)
  } catch (error) {
    // Pass Mongoose validation errors to the error handling middleware
    next(error)
  }
})

// DELETE a blog
blogsRouter.delete('/:id', async (request, response, next) => {
  const user = request.user

  if (!user) {
    return response.status(401).json({ error: 'operation requires authentication' })
  }

  try {
    const blog = await Blog.findById(request.params.id)

    if (!blog) {
      return response.status(404).json({ error: 'blog not found' })
    }

    if (blog.user.toString() !== user.id.toString()) {
      return response.status(403).json({ error: 'user not authorized to delete this blog' })
    }

    await Blog.findByIdAndDelete(request.params.id)
    response.status(204).end()
  } catch (error) {
    next(error)
  }
})

// PUT (update) a blog
blogsRouter.put('/:id', async (request, response, next) => {
  const body = request.body

  const blog = {
    title: body.title,
    author: body.author,
    url: body.url,
    likes: body.likes
  }

  try {
    const updatedBlog = await Blog.findByIdAndUpdate(
      request.params.id,
      blog,
      { new: true, runValidators: true, context: 'query' }
    ).populate('user', { username: 1, name: 1 })
    
    if (updatedBlog) {
      response.json(updatedBlog)
    } else {
      response.status(404).end()
    }
  } catch (error) {
    next(error)
  }
})

module.exports = blogsRouter