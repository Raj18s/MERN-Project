import express from 'express'
import { MongoClient } from 'mongodb'
import { randomUUID } from 'node:crypto'
import { crops, stages, kinds, validRecord } from './api.mjs'
import { readFileSync } from 'node:fs'
const samples = JSON.parse(readFileSync(new URL('./sample-farm.json', import.meta.url), 'utf8'))
let seedPromise
async function seedSamples(database) {
  for (const [kind, records] of Object.entries(samples)) {
    await database.collection(kind).bulkWrite(records.map(({id, ...record}) => ({
      updateOne: {filter: {_id:id}, update: {$setOnInsert:{record}}, upsert:true}
    })))
  }
}
let client
let db
const app = express()
app.disable('x-powered-by')
app.use('/api', (req,res,next) => {
  const origin = req.get('origin')
  if (origin && origin !== 'https://' + req.get('host') && origin !== 'http://' + req.get('host')) return res.sendStatus(403)
  next()
}, express.json({limit:'8kb'}))
app.use('/api', async (req,res,next) => {
  if (!process.env.MONGODB_URI) {
    if (req.method === 'GET' && req.path === '/farm') {
      return res.json({crops,stages,kinds,...samples,sampleOnly:true})
    }
    return res.status(503).send('Sample preview is read-only. Connect MongoDB to save records.')
  }
  try {
    client ??= new MongoClient(process.env.MONGODB_URI,{maxPoolSize:5,serverSelectionTimeoutMS:8000})
    await client.connect()
    db = client.db('fieldbook')
    seedPromise ??= seedSamples(db).catch(error => { seedPromise = undefined; throw error })
    await seedPromise
    next()
  } catch {
    res.status(503).send('MongoDB connection unavailable.')
  }
})
async function read(kind) {
  const rows = await db.collection(kind).find().toArray()
  return rows.map(({_id,record}) => ({...record,id:_id}))
}
app.get('/api/farm', async (req,res) => {
  const [plans,logs] = await Promise.all([read('plans'),read('logs')])
  res.json({crops,stages,kinds,plans,logs})
})
for (const kind of ['plans','logs']) {
  app.post('/api/'+kind, async (req,res) => {
    if (!validRecord(kind,req.body)) return res.status(400).send('Check the field values and dates.')
    const id = randomUUID()
    await db.collection(kind).insertOne({_id:id,record:req.body})
    res.status(201).json({id})
  })
}
app.put('/api/plans/:id', async (req,res) => {
  if (!validRecord('plans',req.body)) return res.status(400).send('Check the field values and dates.')
  const result = await db.collection('plans').updateOne({_id:req.params.id},{$set:{record:req.body}})
  if (!result.matchedCount) return res.status(404).send('Plan missing')
  res.json({id:req.params.id})
})

app.get('/',(req,res)=>res.redirect('/index.html'))
export default app

