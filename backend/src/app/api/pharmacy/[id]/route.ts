import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { checkRole } from '@/lib/auth';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: paramId } = await params;
    const id = parseInt(paramId);
    if (isNaN(id)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

    const item = await prisma.pharmacyItem.findUnique({
      where: { id },
    });

    if (!item) return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    return NextResponse.json(item);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch item' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!await checkRole(['ADMIN', 'PHARMACIST', 'DOCTOR'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }
    const { id: paramId } = await params;
    const id = parseInt(paramId);
    if (isNaN(id)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

    const data = await request.json();
    
    // Ensure numeric types
    const updateData: any = { ...data };
    if (updateData.price !== undefined) updateData.price = parseFloat(updateData.price.toString());
    if (updateData.stock !== undefined) updateData.stock = parseInt(updateData.stock.toString());

    const updatedItem = await prisma.pharmacyItem.update({
      where: { id },
      data: updateData,
    });
    
    return NextResponse.json(updatedItem);
  } catch (error) {
    console.error('Error updating pharmacy item:', error);
    return NextResponse.json({ error: 'Failed to update pharmacy item' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!await checkRole(['ADMIN', 'PHARMACIST'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }
    const { id: paramId } = await params;
    const id = parseInt(paramId);
    if (isNaN(id)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

    await prisma.pharmacyItem.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete item' }, { status: 500 });
  }
}
