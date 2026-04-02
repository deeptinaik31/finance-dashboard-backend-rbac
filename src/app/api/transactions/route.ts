import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Transaction from '@/models/Transaction';
import { getUserFromRequest, hasRole } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!hasRole(user, ['admin', 'analyst'])) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const filter: any = {};
    const type = searchParams.get('type');
    if (type) filter.type = type;

    const category = searchParams.get('category');
    if (category) filter.category = category;

    await connectToDatabase();
    const transactions = await Transaction.find(filter).sort({ date: -1 }).limit(100);
    return NextResponse.json(transactions);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!hasRole(user, ['admin'])) {
      return NextResponse.json({ error: 'Forbidden: Admin access required to create' }, { status: 403 });
    }

    await connectToDatabase();
    const data = await req.json();

    if (!data.amount || !data.type) {
      return NextResponse.json({ error: 'Amount and type are required' }, { status: 400 });
    }

    const transaction = await Transaction.create({
      ...data,
      createdBy: user._id
    });

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
