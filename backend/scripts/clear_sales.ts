import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function clearSales() {
  const result = await prisma.salesHistory.deleteMany({});
  console.log(`Deleted ${result.count} sales records.`);
  
  const files = await prisma.uploadedFile.deleteMany({});
  console.log(`Deleted ${files.count} file records.`);
}

clearSales()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
