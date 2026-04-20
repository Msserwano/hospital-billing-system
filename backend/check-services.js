const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const services = await prisma.service.findMany();
    console.log('Services:', JSON.stringify(services, null, 2));
    const patients = await prisma.patient.findMany();
    console.log('Patients:', JSON.stringify(patients, null, 2));
  } catch (error) {
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
