import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { checkRole } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    if (!await checkRole(['ADMIN', 'ACCOUNTANT'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'monthly';
    
    // In a real app, you would use Prisma's grouping/aggregation 
    // based on the requested period to aggregate the monthly/weekly data.
    // For this boilerplate, we'll return mock trends but calculate the aggregate totals

    const totalInvoicesData = await prisma.invoice.findMany();
    const totalRevenue = totalInvoicesData.reduce((sum: number, inv: any) => sum + Number(inv.amount), 0);

    const payments = await prisma.payment.findMany({ where: { status: 'Completed' } });
    const totalCollected = payments.reduce((sum: number, p: any) => sum + Number(p.amount), 0);

    const invoiceStatus = {
      paid: totalInvoicesData.filter((i: any) => i.status === 'Paid').length,
      pending: totalInvoicesData.filter((i: any) => i.status === 'Pending').length,
      overdue: totalInvoicesData.filter((i: any) => i.status === 'Overdue').length,
    };

    return NextResponse.json({
      totalRevenue,
      totalCollected,
      collectionRate: totalRevenue > 0 ? ((totalCollected / totalRevenue) * 100).toFixed(1) : 0,
      invoiceStatus,
      // Placeholder data structure to be replaced with real grouped data
      revenueData: [],
      departmentRevenueData: []
    });
  } catch (error) {
    console.error('Error fetching reports:', error);
    return NextResponse.json({ error: 'Failed to fetch reports data' }, { status: 500 });
  }
}
