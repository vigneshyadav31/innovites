import bcrypt from 'bcryptjs'
import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGODB_URI)
const db = client.db()
let ready = null

async function loadSampleData() {
  if ((await db.collection('users').countDocuments()) > 0) return

  const year = new Date().getFullYear()

  await db.collection('users').insertOne({
    username: 'staff',
    password: await bcrypt.hash('staff123', 10),
  })

  await db.collection('customers').insertMany([
    { _id: 1, name: 'Ravi' },
    { _id: 2, name: 'Priya' },
    { _id: 3, name: 'Anil' },
  ])

  await db.collection('products').insertMany([
    { _id: 1, name: 'Laptop', price: 40000 },
    { _id: 2, name: 'Keyboard', price: 1000 },
    { _id: 3, name: 'Monitor', price: 8000 },
    { _id: 4, name: 'Mouse', price: 500 },
  ])

  await db.collection('quotes').insertMany([
    {
      _id: 1,
      customerId: 1,
      customerName: 'Ravi',
      validUntil: `${year}-12-31`,
      status: 'Open',
      items: [
        { productId: 1, name: 'Laptop', qty: 10, price: 40000 },
        { productId: 2, name: 'Keyboard', qty: 20, price: 1000 },
      ],
      total: 420000,
    },
    {
      _id: 2,
      customerId: 2,
      customerName: 'Priya',
      validUntil: `${year}-12-20`,
      status: 'Open',
      items: [{ productId: 3, name: 'Monitor', qty: 15, price: 8000 }],
      total: 120000,
    },
    {
      _id: 3,
      customerId: 3,
      customerName: 'Anil',
      validUntil: `${year}-12-10`,
      status: 'Open',
      items: [{ productId: 4, name: 'Mouse', qty: 5, price: 500 }],
      total: 2500,
    },
  ])

  await db.collection('counters').insertMany([
    { _id: 'quotes', value: 3 },
    { _id: 'orders', value: 0 },
  ])
}

export default async function getDb() {
  if (!ready) {
    ready = loadSampleData().catch(error => {
      ready = null
      throw error
    })
  }
  await ready
  return db
}

export async function nextId(name) {
  const counter = await db
    .collection('counters')
    .findOneAndUpdate({ _id: name }, { $inc: { value: 1 } }, { upsert: true, returnDocument: 'after' })
  return counter.value
}
