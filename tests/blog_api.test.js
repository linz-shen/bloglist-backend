const { test, after, beforeEach, describe } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const bcrypt = require('bcrypt')
const app = require('../app')
const helper = require('./test_helper')
const Blog = require('../models/blog')
const User = require('../models/user')

const api = supertest(app)

describe('Blog API tests', () => {

  // This variable will hold the token for authenticated requests
  let token = null
  let testUserId = null

  // This block runs before each test in this suite
  beforeEach(async () => {
    // Clean up database
    await Blog.deleteMany({})
    await User.deleteMany({})

    // 1. Create a test user
    const passwordHash = await bcrypt.hash('secretpassword', 10)
    const user = new User({ username: 'testuser', name: 'Test User', passwordHash })
    const savedUser = await user.save()
    testUserId = savedUser._id

    // 2. Log in as the test user to get a token
    const loginResponse = await api
      .post('/api/login')
      .send({ username: 'testuser', password: 'secretpassword' })
    token = loginResponse.body.token

    // 3. Insert initial blogs and associate them with the test user
    const blogObjects = helper.initialBlogs
      .map(blog => new Blog({ ...blog, user: testUserId }))
    const promiseArray = blogObjects.map(blog => blog.save())
    await Promise.all(promiseArray)
  })

  // --- Tests for GET requests ---
  describe('GET /api/blogs', () => {
    test('blogs are returned as json', async () => {
      await api
        .get('/api/blogs')
        .expect(200)
        .expect('Content-Type', /application\/json/)
    })

    test('all initial blogs are returned', async () => {
      const response = await api.get('/api/blogs')
      assert.strictEqual(response.body.length, helper.initialBlogs.length)
    })

    test('unique identifier property of blogs is named id', async () => {
      const response = await api.get('/api/blogs')
      assert.ok(response.body[0].id)
      assert.strictEqual(response.body[0]._id, undefined)
    })
  })

  // --- Tests for POST requests ---
  describe('POST /api/blogs', () => {
    test('succeeds with a valid token and data', async () => {
      const blogsAtStart = await helper.blogsInDb()
      const newBlog = {
        title: "A New Blog",
        author: "Test Author",
        url: "http://example.com/new",
        likes: 10
      }

      await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`) // Use the token
        .send(newBlog)
        .expect(201)
        .expect('Content-Type', /application\/json/)

      const blogsAtEnd = await helper.blogsInDb()
      assert.strictEqual(blogsAtEnd.length, blogsAtStart.length + 1)
      const titles = blogsAtEnd.map(b => b.title)
      assert(titles.includes('A New Blog'))
    })

    test('fails with status 401 if token is not provided', async () => {
      const newBlog = {
        title: "Unauthorized Blog",
        author: "No One",
        url: "http://example.com/unauthorized",
        likes: 0
      }
      await api
        .post('/api/blogs')
        .send(newBlog)
        .expect(401)
    })

    test('if likes property is missing, it defaults to 0', async () => {
      const newBlog = {
        title: "Blog without Likes",
        author: "Test Author",
        url: "http://example.com/nolikes"
      }
      const response = await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog)
        .expect(201)

      assert.strictEqual(response.body.likes, 0)
    })

    test('fails with status 400 if title is missing', async () => {
      const newBlog = {
        author: "Test Author",
        url: "http://example.com/notitle"
      }
      await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog)
        .expect(400)
    })

    test('fails with status 400 if url is missing', async () => {
      const newBlog = {
        title: "Blog without URL",
        author: "Test Author"
      }
      await api
        .post('/api/blogs')
        .set('Authorization', `Bearer ${token}`)
        .send(newBlog)
        .expect(400)
    })
  })

  // --- Tests for DELETE requests ---
  describe('DELETE /api/blogs/:id', () => {
    test('succeeds with status 204 if id and token are valid', async () => {
      const blogsAtStart = await helper.blogsInDb()
      const blogToDelete = blogsAtStart[0]

      await api
        .delete(`/api/blogs/${blogToDelete.id}`)
        .set('Authorization', `Bearer ${token}`) // User needs to be authenticated
        .expect(204)

      const blogsAtEnd = await helper.blogsInDb()
      assert.strictEqual(blogsAtEnd.length, blogsAtStart.length - 1)
      const titles = blogsAtEnd.map(b => b.title)
      assert(!titles.includes(blogToDelete.title))
    })
  })

  // --- Tests for PUT requests ---
  describe('PUT /api/blogs/:id', () => {
    test('succeeds in updating likes', async () => {
      const blogsAtStart = await helper.blogsInDb()
      const blogToUpdate = blogsAtStart[0]

      const updatedBlogData = {
        ...blogToUpdate, // Send all data, not just likes
        likes: blogToUpdate.likes + 1
      }

      const response = await api
        .put(`/api/blogs/${blogToUpdate.id}`)
        .send(updatedBlogData)
        .expect(200)

      assert.strictEqual(response.body.likes, blogToUpdate.likes + 1)
    })
  })
})

after(async () => {
  await mongoose.connection.close()
})