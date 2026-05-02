import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!Array.isArray(body)) {
      return NextResponse.json({ error: 'Body must be an array of trades' }, { status: 400 });
    }

    const trades = await prisma.trade.createMany({
      data: body,
    });

    return NextResponse.json({ success: true, count: trades.count }, { status: 201 });
  } catch (error) {
    console.error('Error in POST /api/trades:', error);
    return NextResponse.json({ error: 'Failed to create trades' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search');

    let whereClause = {};
    if (search) {
      whereClause = {
        OR: [
          { symbol: { contains: search } },
        ],
      };
    }

    const trades = await prisma.trade.findMany({
      where: whereClause,
      orderBy: { id: 'desc' },
    });

    return NextResponse.json(trades);
  } catch (error) {
    console.error('Error in GET /api/trades:', error);
    return NextResponse.json({ error: 'Failed to fetch trades' }, { status: 500 });
  }
}
