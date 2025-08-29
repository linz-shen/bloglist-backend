const assert = require('node:assert')
const { test, describe, after, beforeEach } = require('node:test')
const supertest = require('supertest')
const bcrypt = require('bcrypt')
const mongoose = require('mongoose')
const app = require('../app')
const api = supertest(app)

const User = require('../models/user')
const helper = require('./test_helper')

describe('User API tests', () => {
  beforeEach(async () => {
    // Clear database before each test
    await User.deleteMany({})
    // THIS IS THE FIX: Ensure unique index is created before running tests
    await User.createIndexes()

    // Insert one user for uniqueness test
    const passwordHash = await bcrypt.hash('secret123', 10)
    const user = new User({ username: 'root', name: 'Superuser', passwordHash })
    await user.save()
  })

  test('succeeds creating a new user with valid data', async () => {
    const usersAtStart = await helper.usersInDb()
    assert.strictEqual(usersAtStart.length, 1)

    const newUser = {
      username: "newuser",
      name: "Valid User",
      password: "securepassword"
    }

    await api
      .post('/api/users')
      .send(newUser)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const usersAtEnd = await helper.usersInDb()
    // FIX: Check against the length at the start
    assert.strictEqual(usersAtEnd.length, usersAtStart.length + 1)

    const usernames = usersAtEnd.map(u => u.username)
    assert(usernames.includes(newUser.username))
  })

  test('fails with status 400 if username is too short', async () => {
    const usersAtStart = await helper.usersInDb()
    const newUser = {
      username: "ab",
      name: "Too Short Username",
      password: "validpassword"
    }

    const result = await api
      .post('/api/users')
      .send(newUser)
      .expect(400)

    assert.ok(result.body.error)
    assert.match(result.body.error, /is shorter than the minimum allowed length \(3\)/)

    const usersAtEnd = await helper.usersInDb()
    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })

  // ... (the other tests for password short/missing, username missing are correct) ...
  test('fails with status 400 if password is too short', async () => {
    const usersAtStart = await helper.usersInDb()
    const newUser = {
      username: 'validuser',
      name: 'Short Password',
      password: 'pw',
    }

    const result = await api
      .post('/api/users')
      .send(newUser)
      .expect(400)

    assert.ok(result.body.error)
    assert.match(
      result.body.error,
      /password is required and must be at least 3 characters long/i
    )

    const usersAtEnd = await helper.usersInDb()
    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })

  test('fails with status 400 if username is missing', async () => {
    const usersAtStart = await helper.usersInDb()
    const newUser = {
      name: 'No Username',
      password: 'validpassword',
    }

    const result = await api
      .post('/api/users')
      .send(newUser)
      .expect(400)

    assert.ok(result.body.error)
    assert.match(result.body.error, /`username` is required/)

    const usersAtEnd = await helper.usersInDb()
    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })

  test('fails with status 400 if password is missing', async () => {
    const usersAtStart = await helper.usersInDb()
    const newUser = {
      username: 'nouserpw',
      name: 'No Password',
    }

    const result = await api
      .post('/api/users')
      .send(newUser)
      .expect(400)

    assert.ok(result.body.error)
    assert.match(
      result.body.error,
      /password is required and must be at least 3 characters long/i
    )

    const usersAtEnd = await helper.usersInDb()
    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })


  test('fails with status 400 if username is not unique', async () => {
    const usersAtStart = await helper.usersInDb()
    const newUser = {
      username: "root", // already exists
      name: "Duplicate User",
      password: "validpassword"
    }

    const result = await api
      .post('/api/users')
      .send(newUser)
      .expect(400)

    assert.ok(result.body.error)
    assert.match(result.body.error, /expected `username` to be unique/i)

    const usersAtEnd = await helper.usersInDb()
    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })
})

after(async () => {
  await mongoose.connection.close()
})