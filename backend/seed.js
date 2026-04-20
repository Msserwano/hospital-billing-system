/* eslint-disable @typescript-eslint/no-require-imports */
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs');

async function seed() {
  console.log('Starting professional data seed...');

  // 1. Clear existing data (optional, but good for a fresh start)
  await prisma.payment.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.billItem.deleteMany();
  await prisma.bill.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.service.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.patient.deleteMany();
  // Don't delete users to avoid locking yourself out, but ensure admin exists
  
  const passwordHash = await bcrypt.hash('password123', 10);
  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      passwordHash,
      name: 'System Administrator',
      role: 'ADMIN',
    },
  });

  // 2. Create Patients
  const p1 = await prisma.patient.create({
    data: {
      patientId: 'P-001',
      firstName: 'John',
      lastName: 'Doe',
      gender: 'Male',
      age: 45,
      phone: '+256 701 123456',
      email: 'john.doe@email.com',
      address: 'Kampala, Uganda',
    }
  });

  const p2 = await prisma.patient.create({
    data: {
      patientId: 'P-002',
      firstName: 'Sarah',
      lastName: 'Nabirye',
      gender: 'Female',
      age: 29,
      phone: '+256 782 987654',
      email: 'sarah.n@email.com',
      address: 'Entebbe, Uganda',
    }
  });

  // 3. Create Doctors
  const d1 = await prisma.doctor.create({
    data: {
      doctorId: 'D-001',
      firstName: 'James',
      lastName: 'Mugisha',
      specialization: 'General Medicine',
      department: 'Outpatient',
    }
  });

  const d2 = await prisma.doctor.create({
    data: {
      doctorId: 'D-002',
      firstName: 'Grace',
      lastName: 'Akello',
      specialization: 'Pediatrics',
      department: 'Pediatrics',
    }
  });

  // 4. Create Services
  const s1 = await prisma.service.create({
    data: {
      serviceId: 'S-001',
      name: 'Consultation Fee',
      category: 'General',
      price: 30000,
    }
  });

  const s2 = await prisma.service.create({
    data: {
      serviceId: 'S-002',
      name: 'Lab Test - Full Blood Count',
      category: 'Laboratory',
      price: 45000,
    }
  });

  const s3 = await prisma.service.create({
    data: {
      serviceId: 'S-003',
      name: 'X-Ray Chest',
      category: 'Radiology',
      price: 80000,
    }
  });

  // 5. Create some Appointments
  await prisma.appointment.create({
    data: {
      appointmentId: 'APT-001',
      patientId: p1.id,
      doctorId: d1.id,
      date: new Date(),
      time: '09:00 AM',
      status: 'Completed',
      notes: 'Routine checkup completed.'
    }
  });

  await prisma.appointment.create({
    data: {
      appointmentId: 'APT-002',
      patientId: p2.id,
      doctorId: d2.id,
      date: new Date(),
      time: '11:30 AM',
      status: 'Scheduled',
      notes: 'Follow-up for child vaccination.'
    }
  });

  // 6. Create a Bill and Invoice
  const bill1 = await prisma.bill.create({
    data: {
      billId: 'BIL-001',
      patientId: p1.id,
      subtotal: 75000,
      tax: 13500,
      total: 88500,
      status: 'Paid',
    }
  });

  await prisma.billItem.createMany({
    data: [
      { billId: bill1.id, serviceId: s1.id, quantity: 1, price: 30000, total: 30000 },
      { billId: bill1.id, serviceId: s2.id, quantity: 1, price: 45000, total: 45000 },
    ]
  });

  const inv1 = await prisma.invoice.create({
    data: {
      invoiceId: 'INV-001',
      billId: bill1.id,
      patientId: p1.id,
      dueDate: new Date(Date.now() + 86400000 * 7),
      amount: 88500,
      status: 'Paid',
    }
  });

  await prisma.payment.create({
    data: {
      paymentId: 'PAY-001',
      invoiceId: inv1.id,
      amount: 88500,
      method: 'Mobile Money',
      reference: 'TXN123456789',
      status: 'Completed',
    }
  });

  console.log('Seed completed successfully!');
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
