import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: paramId } = await params;
    const id = parseInt(paramId);
    const bill = await prisma.bill.findUnique({
      where: { id },
      include: {
        patient: true,
        items: {
          include: { service: true }
        },
        invoices: true
      },
    });

    if (!bill) return NextResponse.json({ error: 'Bill not found' }, { status: 404 });
    return NextResponse.json(bill);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch bill' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: paramId } = await params;
    const id = parseInt(paramId);
    const data = await request.json();
    
    // Convert string to match Prisma decimal fields
    if (data.subtotal) data.subtotal = parseFloat(data.subtotal);
    if (data.tax) data.tax = parseFloat(data.tax);
    if (data.total) data.total = parseFloat(data.total);

    const updatedBill = await prisma.bill.update({
      where: { id },
      data,
      include: {
        patient: true,
        items: { include: { service: true } }
      }
    });
    
    return NextResponse.json(updatedBill);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update bill' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: paramId } = await params;
    const id = parseInt(paramId);
    await prisma.bill.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete bill' }, { status: 500 });
  }
}
