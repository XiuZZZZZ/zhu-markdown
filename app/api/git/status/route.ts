import { NextResponse } from 'next/server';
import { getGitStatus } from '@/lib/git-sync';

export async function GET() {
  try {
    const status = await getGitStatus();
    return NextResponse.json(status);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '获取 Git 状态失败' },
      { status: 500 },
    );
  }
}
