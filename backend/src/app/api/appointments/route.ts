import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const appointments = await prisma.appointment.findMany({
      include: {
        patient: { select: { firstName: true, lastName: true } },
        doctor: { select: { firstName: true, lastName: true, specialization: true } }
      },
      orderBy: [
        { date: 'desc' },
        { time: 'desc' }
      ],
    });
    return NextResponse.json(appointments);
  } catch (error) {
    console.error('Error fetching appointments:', error);
    return NextResponse.json({ error: 'Failed to fetch appointments' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    
    // Auto-generate appointment ID if not provided
    if (!data.appointmentId) {
      const count = await prisma.appointment.count();
      data.appointmentId = `APT-${String(count + 1).padStart(3, '0')}`;
    }

    const newAppointment = await prisma.appointment.create({
      data: {
        appointmentId: data.appointmentId,
        patientId: parseInt(data.patientId),
        doctorId: parseInt(data.doctorId),
        date: new Date(data.date),
        time: data.time,
        status: data.status || 'Scheduled',
        notes: data.notes,
      },
      include: {
        patient: true,
        doctor: true
      }
    });
    
    return NextResponse.json(newAppointment, { status: 201 });
  } catch (error) {
    console.error('Error creating appointment:', error);
    return NextResponse.json({ error: 'Failed to create appointment' }, { status: 500 });
  }
}
