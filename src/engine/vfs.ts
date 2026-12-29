import { MissionDef, VfsNode } from './types';

export const TERMUX_HOME = '/data/data/com.termux/files/home';
export const ROOT_HOME = '/root';

function makeDir(
  owner: 'u0_a194' | 'root' = 'u0_a194',
  children: Record<string, VfsNode> = {},
  permissions = 'rwxr-xr-x'
): VfsNode {
  return { type: 'dir', owner, permissions, children };
}

function makeFile(
  content: string,
  owner: 'u0_a194' | 'root' = 'u0_a194',
  executable = false,
  requiresRootToRead = false
): VfsNode {
  return {
    type: 'file',
    owner,
    content,
    executable,
    requiresRootToRead,
    permissions: executable ? 'rwxr-xr-x' : 'rw-r--r--',
  };
}

export function cloneVfs(node: VfsNode): VfsNode {
  if (node.type === 'file') {
    return { ...node };
  }
  const children: Record<string, VfsNode> = {};
  if (node.children) {
    for (const [k, v] of Object.entries(node.children)) {
      children[k] = cloneVfs(v);
    }
  }
  return { ...node, children };
}

export function normalizePath(path: string, cwd: string, home: string): string {
  let raw = path.trim();
  if (!raw || raw === '~') return home;
  if (raw.startsWith('~/')) {
    raw = `${home}/${raw.slice(2)}`;
  } else if (!raw.startsWith('/')) {
    raw = `${cwd}/${raw}`;
  }

  const parts = raw.split('/').filter(Boolean);
  const resolved: string[] = [];
  for (const part of parts) {
    if (part === '.') continue;
    if (part === '..') {
      resolved.pop();
    } else {
      resolved.push(part);
    }
  }
  return '/' + resolved.join('/');
}

export function getNode(root: VfsNode, absPath: string): VfsNode | null {
  if (absPath === '/' || absPath === '') return root;
  const parts = absPath.split('/').filter(Boolean);
  let cur: VfsNode = root;
  for (const part of parts) {
    if (cur.type !== 'dir' || !cur.children || !(part in cur.children)) {
      return null;
    }
    cur = cur.children[part];
  }
  return cur;
}

export function ensureDir(root: VfsNode, absPath: string, owner: 'u0_a194' | 'root' = 'u0_a194'): VfsNode {
  const parts = absPath.split('/').filter(Boolean);
  let cur: VfsNode = root;
  for (const part of parts) {
    if (!cur.children) cur.children = {};
    if (!cur.children[part] || cur.children[part].type !== 'dir') {
      cur.children[part] = makeDir(owner);
    }
    cur = cur.children[part];
  }
  return cur;
}

export function writeFile(
  root: VfsNode,
  absPath: string,
  content: string,
  options?: { executable?: boolean; owner?: 'u0_a194' | 'root'; requiresRootToRead?: boolean; append?: boolean }
): boolean {
  const parts = absPath.split('/').filter(Boolean);
  if (parts.length === 0) return false;
  const filename = parts.pop()!;
  const dirPath = '/' + parts.join('/');
  const parent = ensureDir(root, dirPath, options?.owner ?? 'u0_a194');
  if (!parent.children) parent.children = {};

  const existing = parent.children[filename];
  if (existing && existing.type === 'dir') return false;

  const finalContent =
    options?.append && existing?.type === 'file' ? (existing.content ?? '') + content : content;
  const executable = options?.executable ?? existing?.executable ?? false;
  parent.children[filename] = makeFile(
    finalContent,
    options?.owner ?? existing?.owner ?? 'u0_a194',
    executable,
    options?.requiresRootToRead ?? existing?.requiresRootToRead ?? false
  );
  return true;
}

export function deleteNode(root: VfsNode, absPath: string): boolean {
  const parts = absPath.split('/').filter(Boolean);
  if (parts.length === 0) return false;
  const name = parts.pop()!;
  const parent = getNode(root, '/' + parts.join('/'));
  if (!parent || parent.type !== 'dir' || !parent.children || !(name in parent.children)) {
    return false;
  }
  delete parent.children[name];
  return true;
}

export function findPaths(
  root: VfsNode,
  startPath: string,
  predicate: (absPath: string, name: string, node: VfsNode) => boolean
): string[] {
  const results: string[] = [];
  const startNode = getNode(root, startPath);
  if (!startNode) return results;

  const walk = (node: VfsNode, currentPath: string) => {
    const name = currentPath.split('/').filter(Boolean).pop() ?? '/';
    if (predicate(currentPath, name, node)) {
      results.push(currentPath);
    }
    if (node.type === 'dir' && node.children) {
      for (const key of Object.keys(node.children).sort()) {
        const nextPath = currentPath === '/' ? `/${key}` : `${currentPath}/${key}`;
        walk(node.children[key], nextPath);
      }
    }
  };

  walk(startNode, startPath === '' ? '/' : startPath);
  return results;
}

export function createBaseFs(
  mission: MissionDef | null,
  savedScripts: Record<string, { content: string; executable: boolean }> = {}
): VfsNode {
  const root = makeDir('root', {
    data: makeDir('root', {
      data: makeDir('root', {
        'com.termux': makeDir('u0_a194', {
          files: makeDir('u0_a194', {
            home: makeDir('u0_a194', {
              '.bashrc': makeFile(
                '# Termux environment\nexport TERM=xterm-256color\nalias ll="ls -la"\necho "Welcome to Termux (RootShell Lab)"\n'
              ),
              'welcome.txt': makeFile(
                'RootShell: NetHunter (Beta) Interactive Lab\nType `help` for commands, `nh` for rootless Kali NetHunter, or `sandbox` to explore freely.\n'
              ),
              scripts: makeDir('u0_a194', {
                'hello.sh': makeFile(
                  '#!/data/data/com.termux/files/usr/bin/bash\necho "Termux script engine ready."\nuname -a\n',
                  'u0_a194',
                  true
                ),
              }),
            }),
            usr: makeDir('u0_a194', {
              bin: makeDir('u0_a194'),
            }),
          }),
        }),
      }),
    }),
    root: makeDir('root', {
      '.nethunter_note': makeFile(
        'PRoot rootless Kali container active.\nNo pre-rooted Android device required.\n',
        'root',
        false,
        true
      ),
    }),
    etc: makeDir('root', {
      hostname: makeFile('android-termux-lab\n', 'root'),
      'os-release': makeFile(
        'PRETTY_NAME="Kali GNU/Linux Rolling (NetHunter Rootless PRoot)"\nID=kali\nVERSION_ID="2026.1"\n',
        'root'
      ),
      passwd: makeFile(
        'root:x:0:0:root:/root:/bin/bash\nu0_a194:x:10194:10194:Termux:/data/data/com.termux/files/home:/data/data/com.termux/files/usr/bin/bash\n',
        'root'
      ),
      shadow: makeFile(
        'root:$6$labSalt$9kZ1X...encrypted...:19800:0:99999:7:::\n',
        'root',
        false,
        true
      ),
      crontab: makeFile(
        '# /etc/crontab\n0 3 * * * root /usr/bin/apt-get autoclean\n',
        'root'
      ),
    }),
    usr: makeDir('root', {
      local: makeDir('root', {
        bin: makeDir('root', {
          'backup-runner': {
            type: 'file',
            owner: 'root',
            permissions: 'rwsr-xr-x',
            executable: true,
            content: '#!/bin/sh\n# Lab SUID binary (simulated audit target)\necho "backup-runner verified."\n',
          },
        }),
      }),
      share: makeDir('root', {
        wordlists: makeDir('root', {
          'rockyou.txt': makeFile(
            '123456\npassword\nqwerty\nletmein\nadmin\nwelcome\ncyber2026!\nsandb0x!lab\n',
            'root'
          ),
        }),
      }),
    }),
    tmp: makeDir('root', {}, 'rwxrwxrwt'),
  });

  // Restore saved user scripts into ~/scripts/
  for (const [filename, meta] of Object.entries(savedScripts)) {
    const clean = filename.replace(/^\/+/, '');
    writeFile(root, `${TERMUX_HOME}/scripts/${clean}`, meta.content, {
      executable: meta.executable,
      owner: 'u0_a194',
    });
  }

  // Inject mission-specific files
  if (mission?.initialFiles) {
    for (const [absPath, spec] of Object.entries(mission.initialFiles)) {
      writeFile(root, absPath, spec.content, {
        executable: spec.executable,
        owner: spec.owner ?? 'u0_a194',
        requiresRootToRead: spec.requiresRootToRead,
      });
    }
  }

  return root;
}
