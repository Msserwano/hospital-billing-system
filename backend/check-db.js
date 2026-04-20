const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const user = await prisma.user.findUnique({ where: { username: 'admin' } });
    console.log('Admin User:', JSON.stringify(user, null, 2));
    const items = await prisma.pharmacyItem.findMany();
    console.log('Pharmacy Items:', JSON.stringify(items, null, 2));
  } catch (error) {
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
