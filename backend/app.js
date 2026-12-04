import express from 'express'
import cors from 'cors'
import routes from './src/routes/index.js'
import { errorHandler, notFoundHandler } from './src/middleware/errorHandler.js'

const app = express()

app.use(cors({
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))
app.use(express.json({ limit: '2mb' }))

app.get('/', (req, res) => {
  res.json({ ok: true, servicio: 'PrácticaLima API', documentacion: '/api/health' })
})

app.get('/api/health', (req, res) => {
  res.json({ ok: true, status: 'API activa', fecha: new Date().toISOString() })
})

app.use('/api', routes)
app.use(notFoundHandler)
app.use(errorHandler)

export default app
