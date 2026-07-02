import { prisma } from '../lib/prisma.js'

export const getAll = async (req, res) => {
  const data = await prisma.supplier.findMany()
  res.json({ message: 'OK', data })
}

export const getById = async (req, res) => {
  const data = await prisma.supplier.findUnique({ where: { id: parseInt(req.params.id) } })
  if (!data) return res.status(404).json({ message: 'Supplier tidak ditemukan!' })
  res.json({ message: 'OK', data })
}

export const create = async (req, res) => {
  const { name, city, phone } = req.body
  const data = await prisma.supplier.create({ data: { name, city, phone } })
  res.status(201).json({ message: 'Supplier ditambahkan!', data })
}

export const update = async (req, res) => {
  const { name, city, phone } = req.body
  const data = await prisma.supplier.update({
    where: { id: parseInt(req.params.id) },
    data: { name, city, phone }
  })
  res.json({ message: 'Supplier diupdate!', data })
}

export const remove = async (req, res) => {
  try {
    await prisma.supplier.delete({ where: { id: parseInt(req.params.id) } })
    res.json({ message: 'Supplier dihapus!' })
  } catch (error) {
    console.error("Delete Supplier Error:", error)
    if (error.code === 'P2003') {
      return res.status(400).json({ message: 'Gagal menghapus supplier: Supplier ini masih digunakan oleh data produk kopi.' })
    }
    res.status(500).json({ message: 'Gagal menghapus supplier: ' + error.message })
  }
}