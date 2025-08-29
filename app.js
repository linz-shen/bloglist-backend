// app.js

const config = require('./utils/config')
const express = require('express')
const app = express()
const cors = require('cors')
const mongoose = require('mongoose')
const logger = require('./utils/logger')
const middleware = require('./utils/middleware')

const blogsRouter = require('./controllers/blogs')
const usersRouter = require('./controllers/users')
const loginRouter = require('./controllers/login')

mongoose.set('strictQuery', false)
logger.info('connecting to', config.MONGODB_URI)
mongoose.connect(config.MONGODB_URI)
  .then(() => {
    logger.info('connected to MongoDB')
  })
  .catch((error) => {
    logger.error('error connecting to MongoDB:', error.message)
  })

app.use(cors())
app.use(express.json())
app.use(middleware.requestLogger)

// This middleware must be used before the routes that need it
app.use(middleware.tokenExtractor)

// --- Routers ---
// Note the order: login and users don't need authentication middleware
app.use('/api/login', loginRouter)
app.use('/api/users', usersRouter)

// The userExtractor is used only for the blogs API
app.use('/api/blogs', middleware.userExtractor, blogsRouter)


// --- Error Handling ---
// These must be the LAST middleware that are used
app.use(middleware.unknownEndpoint)
app.use(middleware.errorHandler)

module.exports = app