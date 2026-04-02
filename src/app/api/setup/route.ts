import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import User from '@/models/User';
import * as bcrypt from 'bcryptjs';

export async function GET() {
  try {
    await connectToDatabase();
    
    const count = await User.countDocuments();
    if (count > 0) return NextResponse.json({ message: 'Already setup' });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('password', salt);

    await User.create([
      { name: 'Admin User', email: 'admin@example.com', role: 'admin', status: 'active', passwordHash },
      { name: 'Analyst User', email: 'analyst@example.com', role: 'analyst', status: 'active', passwordHash },
      { name: 'Viewer User', email: 'viewer@example.com', role: 'viewer', status: 'active', passwordHash },
    ]);

    return NextResponse.json({ message: 'Users created' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
