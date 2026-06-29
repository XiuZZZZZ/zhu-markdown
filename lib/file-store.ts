import { promises as fs } from 'fs';
import path from 'path';

export type FileNode = {
  name: string;
  path: string;
  type: 'file' | 'directory';
  children?: FileNode[];
};

export function getMarkdownRoot() {
  return path.resolve(process.env.MARKDOWN_ROOT || path.join(process.cwd(), 'data', 'markdown'));
}

async function ensureRoot() {
  await fs.mkdir(getMarkdownRoot(), { recursive: true });
}

export function resolveSafePath(relativePath = '') {
  const root = getMarkdownRoot();
  const normalized = relativePath.replace(/\\/g, '/').replace(/^\/+/, '');

  if (normalized.includes('\0')) {
    throw new Error('路径不合法');
  }

  const target = path.resolve(root, normalized);
  if (target !== root && !target.startsWith(root + path.sep)) {
    throw new Error('不允许访问 Markdown 根目录之外的文件');
  }

  return target;
}

function toRelativePath(fullPath: string) {
  return path.relative(getMarkdownRoot(), fullPath).replace(/\\/g, '/');
}

export async function listFiles(dir = ''): Promise<FileNode[]> {
  await ensureRoot();
  const current = resolveSafePath(dir);
  const entries = await fs.readdir(current, { withFileTypes: true });
  const nodes: FileNode[] = [];

  for (const entry of entries) {
    if (entry.name === '.git' || entry.name === '.gitkeep') continue;

    const fullPath = path.join(current, entry.name);
    const relative = toRelativePath(fullPath);

    if (entry.isDirectory()) {
      nodes.push({
        name: entry.name,
        path: relative,
        type: 'directory',
        children: await listFiles(relative),
      });
    } else if (entry.isFile()) {
      nodes.push({
        name: entry.name,
        path: relative,
        type: 'file',
      });
    }
  }

  return nodes.sort((a, b) => {
    if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
    return a.name.localeCompare(b.name, 'zh-CN');
  });
}

export async function readFileContent(filePath: string) {
  const fullPath = resolveSafePath(filePath);
  return fs.readFile(fullPath, 'utf8');
}

export async function saveFileContent(filePath: string, content: string) {
  const fullPath = resolveSafePath(filePath);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, content, 'utf8');
}

export async function createEntry(entryPath: string, type: 'file' | 'directory') {
  const safePath = type === 'file' && !path.extname(entryPath) ? `${entryPath}.md` : entryPath;
  const fullPath = resolveSafePath(safePath);

  if (type === 'directory') {
    await fs.mkdir(fullPath, { recursive: false });
  } else {
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, '', { encoding: 'utf8', flag: 'wx' });
  }

  return toRelativePath(fullPath);
}

export async function deleteEntry(entryPath: string) {
  const fullPath = resolveSafePath(entryPath);
  if (fullPath === getMarkdownRoot()) {
    throw new Error('不能删除 Markdown 根目录');
  }
  await fs.rm(fullPath, { recursive: true, force: true });
}
