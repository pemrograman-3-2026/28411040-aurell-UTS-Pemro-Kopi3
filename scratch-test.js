import { prisma } from './lib/prisma.js'

async function run() {
  try {
    const categories = await prisma.kategori.findMany();
    const suppliers = await prisma.supplier.findMany();
    console.log("Categories:", categories);
    console.log("Suppliers:", suppliers);
    
    // Also check if we can insert a dummy kopi if we have categories and suppliers
    if (categories.length > 0 && suppliers.length > 0) {
      console.log("Trying to insert dummy kopi...");
      const newKopi = await prisma.kopi.create({
        data: {
          name: "Test Kopi",
          brand: "Test Brand",
          type: "Test Type",
          strings: 250,
          description: "Test Description",
          price: 15000,
          stock: 10,
          id_kategori: categories[0].id,
          id_supplier: suppliers[0].id
        }
      });
      console.log("Successfully created kopi:", newKopi);
    } else {
      console.log("Cannot test insert because categories or suppliers are empty.");
    }
  } catch (err) {
    console.error("Error during test:", err);
  } finally {
    await prisma.$disconnect();
  }
}
run();
