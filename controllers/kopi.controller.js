import { prisma } from '../lib/prisma.js'
import fs from 'fs'

export const getAll = async (req, res) => {
  const data = await prisma.kopi.findMany({
    include: { category: true, supplier: true }
  })
  res.json({ message: 'OK', data })
}

export const getById = async (req, res) => {
  const data = await prisma.kopi.findUnique({
    where: { id: parseInt(req.params.id) },
    include: { category: true, supplier: true }
  })
  if (!data) return res.status(404).json({ message: 'Kopi Not Found' })
  res.json({ message: 'OK', data })
}

export const getStokMenipis = async (req, res) => {
  const data = await prisma.kopi.findMany({
    where: { stock: { lte: 3 } },
    include: { category: true, supplier: true }
  })
  res.json({ message: 'Low Stock', data })
}

export const create = async (req, res) => {
  try {
    const { name, brand, type, strings, description, price, stock, id_kategori, id_supplier } = req.body
    const imageUrl = req.file ? req.file.filename : null

    const data = await prisma.kopi.create({
      data: {
        name, brand, type,
        strings: strings ? parseInt(strings) : null,
        description,
        price: parseInt(price),
        stock: parseInt(stock),
        imageUrl,
        id_kategori: parseInt(id_kategori),
        id_supplier: parseInt(id_supplier)
      },
      include: { category: true, supplier: true }
    })
    res.status(201).json({ message: 'Kopi Added', data })
  } catch (error) {
    console.error(error)
    fs.appendFileSync('error.log', `${new Date().toISOString()} - CREATE ERROR: ${error.stack}\n`)
    res.status(500).json({ message: 'Gagal menambah kopi', error: error.message })
  }
}

export const update = async (req, res) => {
  try {
    const { name, brand, type, strings, description, price, stock, id_kategori, id_supplier } = req.body
    const id = parseInt(req.params.id)
    
    const existingKopi = await prisma.kopi.findUnique({ where: { id } })
    if (!existingKopi) return res.status(404).json({ message: 'Kopi Not Found' })

    const imageUrl = req.file ? req.file.filename : existingKopi.imageUrl

    const data = await prisma.kopi.update({
      where: { id },
      data: {
        name, brand, type,
        strings: strings ? parseInt(strings) : null,
        description,
        price: price ? parseInt(price) : existingKopi.price,
        stock: stock ? parseInt(stock) : existingKopi.stock,
        imageUrl,
        id_kategori: id_kategori ? parseInt(id_kategori) : existingKopi.id_kategori,
        id_supplier: id_supplier ? parseInt(id_supplier) : existingKopi.id_supplier
      }
    })
    res.json({ message: 'Kopi Updated', data })
  } catch (error) {
    console.error(error)
    fs.appendFileSync('error.log', `${new Date().toISOString()} - UPDATE ERROR: ${error.stack}\n`)
    res.status(500).json({ message: 'Gagal memperbarui kopi', error: error.message })
  }
}

export const remove = async (req, res) => {
  try {
    await prisma.kopi.delete({ where: { id: parseInt(req.params.id) } })
    res.json({ message: 'Kopi Removed' })
  } catch (error) {
    console.error("Delete Kopi Error:", error)
    if (error.code === 'P2003') {
      return res.status(400).json({ message: 'Gagal menghapus kopi: Produk kopi ini masih terikat dengan riwayat transaksi.' })
    }
    res.status(500).json({ message: 'Gagal menghapus kopi: ' + error.message })
  }
}
