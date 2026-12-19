import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import uploadRoute from './routes/uploadRoute.js'
import questionRoute from './routes/questionRoute.js'
import answerRoute from './routes/answerRoutes.js'
import dotenv from 'dotenv'
// import { authenticate } from "./middleware/auth.js"
import interviewRoute from './routes/interviewRoutes.js'
import resultRoute from './routes/resultRoutes.js'
import quizRoute from './routes/quizRoute.js'
import userRoute from './routes/userRoute.js'

dotenv.config()
const app = express()

app.use(express.json())
const allowedOrigins = [
  'http://localhost:5173',
  'https://ai-interview01.vercel.app',
  ...(process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',').map(s => s.trim().replace(/\/+$/, '')) : [])
]
app.use(cors({
  origin: allowedOrigins,
  methods: ['GET','POST','PUT','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
  credentials: true
}))

let dbPromise = null
const connectDB = () => {
  if (mongoose.connection.readyState === 1) return Promise.resolve()
  if (!dbPromise) {
    dbPromise = mongoose.connect(process.env.MONGO_URI)
      .then(() => console.log("database connected"))
      .catch(err => {
        dbPromise = null
        console.log(err)
        throw err
      })
  }
  return dbPromise
}

app.use(async (req, res, next) => {
  if (req.path === '/') return next()
  try {
    await connectDB()
    next()
  } catch (err) {
    res.status(500).json({ success: false, message: "Database connection failed" })
  }
})

app.use('/questions', questionRoute)
app.use('/interview', interviewRoute);
app.use('/answers', answerRoute);
app.use('/results', resultRoute);
app.use('/user', userRoute);
app.use('/resume', uploadRoute)
app.use('/quiz', quizRoute)
app.get('/', (req, resp) => {
    resp.json("hello world");
})

if (!process.env.VERCEL) {
  connectDB().catch(() => {})
  app.listen(process.env.PORT || 3000)
}

export default app