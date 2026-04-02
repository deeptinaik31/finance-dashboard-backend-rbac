import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Transaction from '@/models/Transaction';
import { getUserFromRequest, hasRole } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Admin, Analyst, and Viewer can all access the dashboard summary
    if (!hasRole(user, ['admin', 'analyst', 'viewer'])) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await connectToDatabase();
    
    // Aggregation pipeline to calculate totals
    const result = await Transaction.aggregate([
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' }
        }
      }
    ]);

    let totalIncome = 0;
    let totalExpense = 0;

    result.forEach((r: any) => {
      if (r._id === 'income') totalIncome = r.total;
      if (r._id === 'expense') totalExpense = r.total;
    });

    const netBalance = totalIncome - totalExpense;

    // Recent activity
    const recentActivity = await Transaction.find().sort({ date: -1 }).limit(5).select('type amount category date');

    // Category-wise expenses
    const categoryExpenses = await Transaction.aggregate([
      { $match: { type: 'expense' } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } }
    ]);

    return NextResponse.json({
      summary: {
        totalIncome,
        totalExpenses: totalExpense,
        netBalance,
        recentActivity,
        categoryExpenses: categoryExpenses.map(c => ({ category: c._id, total: c.total }))
      }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
