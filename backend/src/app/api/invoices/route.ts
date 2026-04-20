import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const invoices = await prisma.invoice.findMany({
      include: {
        patient: { select: { firstName: true, lastName: true, patientId: true } },
        bill: { select: { billId: true } }
      },
      orderBy: { createdAt: 'desc' },
    });
    // Flatten data for frontend
    const flatInvoices = invoices.map((inv: any) => ({
      ...inv,
      patientName: inv.patient ? `${inv.patient.firstName} ${inv.patient.lastName}` : 'N/A'
    }));

    return NextResponse.json(flatInvoices);
  } catch (error) {
    console.error('Error fetching invoices:', error);
    return NextResponse.json({ error: 'Failed to fetch invoices' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    
    // Auto-generate invoice ID if not provided
    if (!data.invoiceId) {
      const timestamp = Date.now().toString().slice(-4);
      const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
      data.invoiceId = `INV-${timestamp}${random}`;
    }

    const newInvoice = await prisma.invoice.create({
      data: {
        invoiceId: data.invoiceId,
        billId: parseInt(data.billId),
        patientId: parseInt(data.patientId),
        date: data.date ? new Date(data.date) : new Date(),
        dueDate: new Date(data.dueDate),
        amount: parseFloat(data.amount),
        status: data.status || 'Pending',
      },
      include: {
        patient: true,
        bill: true
      }
    });
    
    const finalInvoice = await prisma.invoice.findUnique({
      where: { id: newInvoice.id },
      include: {
        patient: true,
        bill: true
      }
    });

    return NextResponse.json({
      ...finalInvoice,
      patientName: finalInvoice?.patient ? `${finalInvoice.patient.firstName} ${finalInvoice.patient.lastName}` : 'N/A'
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating invoice:', error);
    return NextResponse.json({ error: 'Failed to create invoice' }, { status: 500 });
  }
}
