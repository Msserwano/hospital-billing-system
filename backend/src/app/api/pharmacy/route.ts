import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { checkRole, getAuthUser } from '@/lib/auth';

export async function GET() {
  try {
    const items = await prisma.pharmacyItem.findMany({
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(items);
  } catch (error) {
    console.error('Error fetching pharmacy items:', error);
    return NextResponse.json({ error: 'Failed to fetch pharmacy items' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthUser();
    
    if (!user || !await checkRole(['ADMIN', 'PHARMACIST', 'DOCTOR'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }
    
    const data = await request.json();
    
    // Robust ID generation
    if (!data.itemId) {
      const timestamp = Date.now().toString().slice(-4);
      const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
      data.itemId = `DRG-${timestamp}${random}`;
    }

    const newItem = await prisma.pharmacyItem.create({
      data: {
        itemId: data.itemId,
        name: data.name,
        description: data.description,
        category: data.category,
        price: parseFloat(data.price.toString()),
        stock: parseInt(data.stock.toString()) || 0,
        unit: data.unit || 'pcs',
      },
    });
    
    return NextResponse.json(newItem, { status: 201 });
  } catch (error) {
    console.error('Error creating pharmacy item:', error);
    return NextResponse.json({ error: 'Failed to create pharmacy item' }, { status: 500 });
  }
}
