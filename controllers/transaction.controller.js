import { prisma } from '../lib/prisma.js'

export const getAll = async (req, res) => {
  const data = await prisma.transaction.findMany({
    include: { user: true, items: { include: { kopi: true } } }
  })
  res.json({ message: 'OK', data })
}

export const getByUser = async (req, res) => {
  const data = await prisma.transaction.findMany({
    where: { id_user: parseInt(req.params.id_user) },
    include: { items: { include: { kopi: true } } }
  })
  res.json({ message: 'OK', data })
}

export const getById = async (req, res) => {
  const data = await prisma.transaction.findUnique({
    where: { id: parseInt(req.params.id) },
    include: { user: true, items: { include: { kopi: true } } }
  })
  if (!data) return res.status(404).json({ message: 'Transaction Not Found' })
  res.json({ message: 'OK', data })
}

export const create = async (req, res) => {
  const { id_user, items } = req.body

  const itemsWithPrice = await Promise.all(items.map(async (item) => {
    const kopi = await prisma.kopi.findUnique({ where: { id: item.id_kopi } })
    if (!kopi) throw new Error(`Kopi id ${item.id_kopi} tidak ditemukan`)
    if (kopi.stock < item.quantity) throw new Error(`Stok ${kopi.name} tidak cukup`)
    return {
      id_kopi: item.id_kopi,
      quantity: item.quantity,
      price: kopi.price,
      subtotal: kopi.price * item.quantity
    }
  }))

  const totalPrice = itemsWithPrice.reduce((sum, i) => sum + i.subtotal, 0)

  const transaction = await prisma.transaction.create({
    data: {
      id_user,
      totalPrice,
      items: { create: itemsWithPrice }
    },
    include: { items: { include: { kopi: true } } }
  })

  await Promise.all(itemsWithPrice.map(item =>
    prisma.kopi.update({
      where: { id: item.id_kopi },
      data: { stock: { decrement: item.quantity } }
    })
  ))

  res.status(201).json({ message: 'Transaction Succesfully', data: transaction })
}

export const updateStatus = async (req, res) => {
  const { status } = req.body
  const data = await prisma.transaction.update({
    where: { id: parseInt(req.params.id) },
    data: { status }
  })
  res.json({ message: 'Status Updated', data })
}