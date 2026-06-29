import { execFile } from 'child_process';
import { promisify } from 'util';
import { getMarkdownRoot } from './file-store';

const execFileAsync = promisify(execFile);

type GitResult = {
  stdout: string;
  stderr: string;
};

async function git(args: string[]): Promise<GitResult> {
  const result = await execFileAsync('git', args, {
    cwd: getMarkdownRoot(),
    windowsHide: true,
  });
  return {
    stdout: result.stdout?.toString() || '',
    stderr: result.stderr?.toString() || '',
  };
}

async function tryGit(args: string[]) {
  try {
    return await git(args);
  } catch (error) {
    return null;
  }
}

export async function isGitRepository() {
  const result = await tryGit(['rev-parse', '--is-inside-work-tree']);
  return result?.stdout.trim() === 'true';
}

export async function getGitStatus() {
  const initialized = await isGitRepository();

  if (!initialized) {
    return {
      initialized: false,
      branch: '',
      hasRemote: false,
      changedFiles: [] as string[],
    };
  }

  const status = await git(['status', '--porcelain']);
  const branch = await tryGit(['rev-parse', '--abbrev-ref', 'HEAD']);
  const remote = await tryGit(['remote', 'get-url', 'origin']);

  return {
    initialized: true,
    branch: branch?.stdout.trim() || '',
    hasRemote: Boolean(remote?.stdout.trim()),
    changedFiles: status.stdout
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean),
  };
}

async function ensureGitRepository() {
  if (!(await isGitRepository())) {
    await git(['init']);
  }
}

async function ensureGitUser() {
  const name = await tryGit(['config', 'user.name']);
  const email = await tryGit(['config', 'user.email']);

  if (!name?.stdout.trim()) {
    await git(['config', 'user.name', 'Zhu Markdown']);
  }
  if (!email?.stdout.trim()) {
    await git(['config', 'user.email', 'zhu-markdown@example.local']);
  }
}

export async function commitAndPush() {
  await ensureGitRepository();
  await ensureGitUser();

  await git(['add', '.']);
  const status = await git(['status', '--porcelain']);

  if (!status.stdout.trim()) {
    return {
      committed: false,
      pushed: false,
      message: '没有新的修改，无需推送。',
      output: '',
    };
  }

  const message = `update markdown docs ${new Date().toISOString()}`;
  const commit = await git(['commit', '-m', message]);
  const remote = await tryGit(['remote', 'get-url', 'origin']);

  if (!remote?.stdout.trim()) {
    return {
      committed: true,
      pushed: false,
      message: '已提交到本地 Git，但还没有配置 GitHub 远程仓库。',
      output: commit.stdout + commit.stderr,
    };
  }

  const branchResult = await tryGit(['rev-parse', '--abbrev-ref', 'HEAD']);
  const branch = branchResult?.stdout.trim() || 'main';
  const push = await git(['push', '-u', 'origin', branch]);

  return {
    committed: true,
    pushed: true,
    message: '已成功推送到 GitHub。',
    output: commit.stdout + commit.stderr + push.stdout + push.stderr,
  };
}
