import getDb from './db'

export function today() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export function formatMoney(amount) {
  return 'Rs. ' + amount.toLocaleString('en-IN')
}

export function totalOf(items) {
  return items.reduce((sum, item) => sum + item.qty * item.price, 0)
}

export async function expireQuotes() {
  const db = await getDb()
  await db
    .collection('quotes')
    .updateMany({ status: 'Open', validUntil: { $lt: today() } }, { $set: { status: 'Expired' } })
}

export async function getCustomers() {
  const db = await getDb()
  return db.collection('customers').find().sort({ name: 1 }).toArray()
}

export async function getProducts() {
  const db = await getDb()
  return db.collection('products').find().sort({ name: 1 }).toArray()
}

export async function getQuotes() {
  await expireQuotes()
  const db = await getDb()
  return db.collection('quotes').find().sort({ _id: -1 }).toArray()
}

export async function getOrders() {
  const db = await getDb()
  return db.collection('orders').find().sort({ _id: -1 }).toArray()
}
