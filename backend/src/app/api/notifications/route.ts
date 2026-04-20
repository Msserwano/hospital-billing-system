import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const notifications = await prisma.notification.findMany({
      include: {
        patient: { select: { firstName: true, lastName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    // Add 'message' alias for test script compatibility
    const flatNotifications = notifications.map((n: any) => ({
      ...n,
      message: n.content
    }));
    return NextResponse.json(flatNotifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    
    const newNotification = await prisma.notification.create({
      data: {
        patientId: parseInt(data.patientId),
        type: data.type,
        recipient: data.recipient,
        subject: data.subject,
        content: data.content,
        status: data.status || 'Sent', // Simulate sending
      },
    });
    
    return NextResponse.json(newNotification, { status: 201 });
  } catch (error) {
    console.error('Error creating notification:', error);
    return NextResponse.json({ error: 'Failed to create notification' }, { status: 500 });
  }
}
