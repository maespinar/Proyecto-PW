import express from 'express'
import cors from 'cors'
import routes from './src/routes/index.js'

const app = express()

app.use(express.json({ limit: '2mb' }))
app.use(cors())

app.get('/', (req, res) => {
  return res.json({ message: 'HEALTHY', code: 200 })
})

app.use('/api', routes)

export default app
