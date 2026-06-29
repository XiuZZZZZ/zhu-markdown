import { NextResponse } from 'next/server';
import { commitAndPush } from '@/lib/git-sync';

export async function POST() {
  try {
    const result = await commitAndPush();
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '推送失败，请检查 Git 配置' },
      { status: 500 },
    );
  }
}
