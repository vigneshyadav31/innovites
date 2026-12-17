'use server'

import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import getDb, { nextId } from './db'
import { requireLogin } from './auth'
import { expireQuotes, formatMoney, today, totalOf } from './quotes'

function goTo(page, type, text) {
  redirect(`${page}?${type}=${encodeURIComponent(text)}`)
}

export async function login(formData) {
  const db = await getDb()
  const username = String(formData.get('username'))
  const password = String(formData.get('password'))
  const user = await db.collection('users').findOne({ username })

  if (!user || typeof user.password !== 'string' || !(await bcrypt.compare(password, user.password))) {
    return goTo('/login', 'error', 'Wrong username or password')
  }

  const cookieStore = await cookies()
  cookieStore.set('user', user.username, { httpOnly: true })
  redirect('/')
}

export async function logout() {
  const cookieStore = await cookies()
  cookieStore.delete('user')
  redirect('/login')
}

export async function createQuote(formData) {
  await requireLogin()
  const db = await getDb()

  const customerId = Number(formData.get('customerId'))
  const validUntil = String(formData.get('validUntil') || '')

  const customer = await db.collection('customers').findOne({ _id: customerId })
  if (!customer) return goTo('/quotes/new', 'error', 'Please select a customer')

  if (!/^\d{4}-\d{2}-\d{2}$/.test(validUntil) || validUntil < today()) {
    return goTo('/quotes/new', 'error', 'Valid until date must be today or a future date')
  }

  const items = []
  for (const product of await db.collection('products').find().toArray()) {
    const qty = Number(formData.get(`qty_${product._id}`) || 0)
    const price = Number(formData.get(`price_${product._id}`))

    if (qty === 0) continue
    if (!Number.isInteger(qty) || qty < 0) {
      return goTo('/quotes/new', 'error', `Quantity for ${product.name} must be a whole number above 0`)
    }
    if (!(price > 0)) {
      return goTo('/quotes/new', 'error', `Price for ${product.name} must be above 0`)
    }
    items.push({ productId: product._id, name: product.name, qty, price })
  }

  if (items.length === 0) return goTo('/quotes/new', 'error', 'Add at least one product with a quantity')

  const quoteId = await nextId('quotes')
  const total = totalOf(items)

  await db.collection('quotes').insertOne({
    _id: quoteId,
    customerId: customer._id,
    customerName: customer.name,
    validUntil,
    status: 'Open',
    items,
    total,
  })

  goTo('/', 'message', `Quote Q${quoteId} created for ${customer.name}. Total ${formatMoney(total)}`)
}

async function closeQuote(id, newStatus) {
  await expireQuotes()
  const db = await getDb()

  const quote = await db
    .collection('quotes')
    .findOneAndUpdate({ _id: id, status: 'Open' }, { $set: { status: newStatus } })
  if (quote) return quote

  const existing = await db.collection('quotes').findOne({ _id: id })
  if (!existing) return goTo('/', 'error', 'Quote not found')
  goTo('/', 'error', `Q${id} is ${existing.status}. Only open quotes can be accepted or rejected`)
}

export async function acceptQuote(formData) {
  await requireLogin()
  const quote = await closeQuote(Number(formData.get('id')), 'Accepted')

  const db = await getDb()
  const orderId = await nextId('orders')

  await db.collection('orders').insertOne({
    _id: orderId,
    quoteId: quote._id,
    customerId: quote.customerId,
    customerName: quote.customerName,
    items: quote.items,
    total: quote.total,
    orderDate: today(),
  })

  goTo('/', 'message', `Q${quote._id} accepted. Order O${orderId} created for ${formatMoney(quote.total)}`)
}

export async function rejectQuote(formData) {
  await requireLogin()
  const quote = await closeQuote(Number(formData.get('id')), 'Rejected')
  goTo('/', 'message', `Q${quote._id} rejected`)
}
