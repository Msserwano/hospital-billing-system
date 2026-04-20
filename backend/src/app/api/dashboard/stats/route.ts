import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const totalPatients = await prisma.patient.count();
    
    const pendingInvoices = await prisma.invoice.count({
      where: { status: 'Pending' }
    });

    // Get total revenue (sum of all Completed payments)
    const payments = await prisma.payment.findMany({
      where: { status: 'Completed' }
    });
    const totalRevenue = payments.reduce((sum: number, p: any) => sum + Number(p.amount), 0);

    // Get today's appointments
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const appointmentsToday = await prisma.appointment.count({
      where: {
        date: {
          gte: today,
          lt: tomorrow
        }
      }
    });

    return NextResponse.json({
      totalPatients,
      pendingInvoices,
      totalRevenue,
      appointmentsToday,
      patientTrend: 12, // mock trend %
      revenueTrend: 8.5,
      invoiceTrend: -2,
      appointmentTrend: 5
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard statistics' }, { status: 500 });
  }
}
