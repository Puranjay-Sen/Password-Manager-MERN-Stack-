const express = require('express')
const dotenv = require('dotenv')
const { MongoClient } = require('mongodb')
const bodyparser = require('body-parser')
const cors = require('cors')

dotenv.config()

// MongoDB Client
const url = process.env.MONGO_URI
const client = new MongoClient(url)
client.connect()

// App & DB
const dbName = process.env.DB_NAME
const app = express()
const port = 3000

// Middleware
app.use(bodyparser.json())
app.use(cors())

// Get all the passwords
app.get('/', async (req, res) => {
  const db = client.db(dbName)
  const collection = db.collection('passwords')
  const findResult = await collection.find({}).toArray()
  res.json(findResult)
})

// Save a password
app.post('/', async (req, res) => {
  console.log("Incoming password: ", req.body)

  const db = client.db(dbName)
  console.log("Using database:", dbName)

  const collection = db.collection('passwords')
  const result = await collection.insertOne(req.body)

  console.log("Saved document:", result)

  res.send({ success: true, result })
})

// Delete a password by custom id
app.delete('/', async (req, res) => {
  const { id } = req.body
  console.log("Deleting password with id:", id)
  const db = client.db(dbName)
  const collection = db.collection('passwords')
  const result = await collection.deleteOne({ id })
  res.send({ success: true, result })
})

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`)
})
