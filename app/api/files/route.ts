import { NextRequest, NextResponse } from 'next/server';
import { createEntry, deleteEntry, listFiles } from '@/lib/file-store';

export async function GET() {
  try {
    const files = await listFiles();
    return NextResponse.json({ files });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '获取文件列表失败' },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const createdPath = await createEntry(body.path, body.type);
    return NextResponse.json({ path: createdPath });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '创建失败' },
      { status: 400 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const path = request.nextUrl.searchParams.get('path');
    if (!path) {
      return NextResponse.json({ error: '缺少 path 参数' }, { status: 400 });
    }

    await deleteEntry(path);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '删除失败' },
      { status: 400 },
    );
  }
}
