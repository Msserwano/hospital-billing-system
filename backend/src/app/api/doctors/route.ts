import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const doctors = await prisma.doctor.findMany({
      orderBy: { firstName: 'asc' },
    });
    return NextResponse.json(doctors);
  } catch (error) {
    console.error('Error fetching doctors:', error);
    return NextResponse.json({ error: 'Failed to fetch doctors' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    
    // Auto-generate doctor ID if not provided
    if (!data.doctorId) {
      const timestamp = Date.now().toString().slice(-4);
      const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
      data.doctorId = `D-${timestamp}${random}`;
    }

    const newDoctor = await prisma.doctor.create({
      data: {
        doctorId: data.doctorId,
        firstName: data.firstName,
        lastName: data.lastName,
        specialization: data.specialization,
        department: data.department,
        phone: data.phone,
        email: data.email,
        availability: data.availability,
      },
    });
    
    return NextResponse.json(newDoctor, { status: 201 });
  } catch (error) {
    console.error('Error creating doctor:', error);
    return NextResponse.json({ error: 'Failed to create doctor' }, { status: 500 });
  }
}
