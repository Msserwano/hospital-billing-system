import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { checkRole, getAuthUser } from '@/lib/auth';

export async function GET() {
  try {
    const bills = await prisma.bill.findMany({
      include: {
        patient: { select: { firstName: true, lastName: true } },
        items: {
          include: { 
            service: true,
            pharmacy: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(bills);
  } catch (error) {
    console.error('Error fetching bills:', error);
    return NextResponse.json({ error: 'Failed to fetch bills' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser();
    if (!user || !await checkRole(['ADMIN', 'PHARMACIST', 'DOCTOR', 'CASHIER'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const data = await request.json();
    
    // Standardized ID generation
    const timestamp = Date.now().toString().slice(-4);
    const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
    const billId = data.billId || `BIL-${timestamp}${random}`;

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create the main bill record
      const bill = await tx.bill.create({
        data: {
          billId: billId,
          patientId: parseInt(data.patientId),
          subtotal: parseFloat(data.subtotal),
          tax: parseFloat(data.tax),
          total: parseFloat(data.total),
          status: data.status || 'Pending',
        },
      });

      // 2. Create bill items and handle stock
      if (data.items && data.items.length > 0) {
        for (const item of data.items) {
          const itemData: any = {
            billId: bill.id,
            quantity: parseInt(item.quantity) || 1,
            price: parseFloat(item.price),
            total: parseFloat(item.total),
          };

          if (item.serviceId) {
            itemData.serviceId = parseInt(item.serviceId);
          } else if (item.pharmacyId) {
            itemData.pharmacyId = parseInt(item.pharmacyId);
            // Deduct stock
            await tx.pharmacyItem.update({
              where: { id: itemData.pharmacyId },
              data: { stock: { decrement: itemData.quantity } }
            });
          }

          await tx.billItem.create({ data: itemData });
        }
      }

      // 3. Create Invoice
      const invId = `INV-${timestamp}${random}`;
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 7);

      const invoice = await tx.invoice.create({
        data: {
          invoiceId: invId,
          billId: bill.id,
          patientId: bill.patientId,
          amount: bill.total,
          dueDate: dueDate,
          status: 'Pending',
        }
      });

      // 4. Create Notification
      const patient = await tx.patient.findUnique({ where: { id: bill.patientId } });
      await tx.notification.create({
        data: {
          patientId: bill.patientId,
          type: 'INFO',
          content: `New invoice generated: ${invId}. Total: UGX ${bill.total.toLocaleString()}`,
          recipient: patient?.phone || patient?.email || 'N/A',
          status: 'Pending'
        }
      });

      return tx.bill.findUnique({
        where: { id: bill.id },
        include: {
          patient: true,
          items: { include: { service: true } }
        }
      });
    });
    
    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error('FINAL_FIX_REPORT: Bill generation failed:', error);
    return NextResponse.json({ 
      error: 'Failed to create bill', 
      message: error.message 
    }, { status: 500 });
  }
}
