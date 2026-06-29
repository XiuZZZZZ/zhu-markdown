import { NextRequest, NextResponse } from 'next/server';
import { readFileContent, saveFileContent } from '@/lib/file-store';

export async function GET(request: NextRequest) {
  try {
    const path = request.nextUrl.searchParams.get('path');
    if (!path) {
      return NextResponse.json({ error: '缺少 path 参数' }, { status: 400 });
    }

    const content = await readFileContent(path);
    return NextResponse.json({ content });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '读取文件失败' },
      { status: 400 },
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    await saveFileContent(body.path, body.content || '');
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '保存文件失败' },
      { status: 400 },
    );
  }
}
