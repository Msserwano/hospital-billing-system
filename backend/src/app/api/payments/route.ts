import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const payments = await prisma.payment.findMany({
      include: {
        invoice: { 
          include: { patient: { select: { firstName: true, lastName: true } } } 
        }
      },
      orderBy: { createdAt: 'desc' },
    });

    // Flatten data for frontend
    const flatPayments = payments.map((p: any) => ({
      ...p,
      patientName: p.invoice?.patient ? `${p.invoice.patient.firstName} ${p.invoice.patient.lastName}` : 'N/A',
      invoiceId: p.invoice?.invoiceId || 'N/A'
    }));

    return NextResponse.json(flatPayments);
  } catch (error) {
    console.error('Error fetching payments:', error);
    return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    
    // Auto-generate payment ID if not provided
    if (!data.paymentId) {
      const timestamp = Date.now().toString().slice(-4);
      const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
      data.paymentId = `PAY-${timestamp}${random}`;
    }

    const newPayment = await prisma.$transaction(async (tx: any) => {
      // 1. Create the payment
      const payment = await tx.payment.create({
        data: {
          paymentId: data.paymentId,
          invoiceId: parseInt(data.invoiceId),
          amount: parseFloat(data.amount),
          method: data.method,
          date: data.date ? new Date(data.date) : new Date(),
          reference: data.reference,
          status: data.status || 'Completed',
        },
        include: { invoice: true }
      });

      // 2. Automagically check if the invoice should be marked as Paid
      if (payment.status === 'Completed') {
        const _allPayments = await tx.payment.findMany({
          where: { invoiceId: parseInt(data.invoiceId), status: 'Completed' }
        });
        
        const totalPaid = _allPayments.reduce((sum: number, p: any) => sum + Number(p.amount), 0);
        
        if (totalPaid >= Number(payment.invoice.amount)) {
          await tx.invoice.update({
            where: { id: parseInt(data.invoiceId) },
            data: { status: 'Paid' }
          });
        }
      }

      const finalPayment = await tx.payment.findUnique({
        where: { id: payment.id },
        include: {
          invoice: { include: { patient: true } }
        }
      });

      return {
        ...finalPayment,
        patientName: finalPayment.invoice?.patient ? `${finalPayment.invoice.patient.firstName} ${finalPayment.invoice.patient.lastName}` : 'N/A',
        invoiceId: finalPayment.invoice?.invoiceId || 'N/A'
      };
    });
    
    return NextResponse.json(newPayment, { status: 201 });
  } catch (error) {
    console.error('Error creating payment:', error);
    return NextResponse.json({ error: 'Failed to create payment' }, { status: 500 });
  }
}
