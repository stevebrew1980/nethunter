import {
  AchievementDef,
  LeaderboardEntry,
  MissionDef,
  NetworkHost,
  PackageDef,
  ScriptTemplate,
} from './types';

export const PACKAGES: PackageDef[] = [
  {
    id: 'coreutils',
    name: 'coreutils',
    version: '9.5-1',
    size: '1.4 MB',
    category: 'utility',
    description: 'Essential GNU file, shell, and text manipulation utilities.',
    installedByDefault: true,
    commandHint: 'ls, cat, cp, mv, chmod, base64',
  },
  {
    id: 'bash',
    name: 'bash',
    version: '5.2.37',
    size: '1.1 MB',
    category: 'scripting',
    description: 'Standard Bourne-Again shell interpreter for automation scripts.',
    installedByDefault: true,
    commandHint: 'bash script.sh',
  },
  {
    id: 'curl',
    name: 'curl',
    version: '8.11.0',
    size: '0.8 MB',
    category: 'web',
    description: 'Command-line tool for transferring HTTP/HTTPS data and headers.',
    installedByDefault: true,
    commandHint: 'curl -i http://10.10.14.2',
  },
  {
    id: 'nano',
    name: 'nano',
    version: '8.2',
    size: '0.4 MB',
    category: 'utility',
    description: 'Lightweight terminal text and script editor for Termux.',
    installedByDefault: true,
    commandHint: 'nano ~/scripts/sweep.sh',
  },
  {
    id: 'vi',
    name: 'vi',
    version: '9.1-tiny',
    size: '1.6 MB',
    category: 'utility',
    description: 'Classic modal terminal editor supporting Normal/Insert modes and :w, :q, :wq, :q! commands.',
    commandHint: 'vi ~/scripts/sweep.sh',
  },
  {
    id: 'proot-distro',
    name: 'proot-distro',
    version: '4.17.1',
    size: '2.2 MB',
    category: 'utility',
    description: 'Rootless user-space container manager for launching Kali NetHunter.',
    installedByDefault: true,
    commandHint: 'proot-distro login kali  |  nh',
  },
  {
    id: 'nmap',
    name: 'nmap',
    version: '7.95',
    size: '5.8 MB',
    category: 'recon',
    description: 'Network mapper for host discovery, port scanning, and service detection.',
    commandHint: 'nmap -sV 10.10.14.2',
  },
  {
    id: 'python',
    name: 'python',
    version: '3.12.7',
    size: '24.6 MB',
    category: 'scripting',
    description: 'Python 3 runtime for writing custom recon scanners and parsers.',
    commandHint: 'python3 scanner.py',
  },
  {
    id: 'gobuster',
    name: 'gobuster',
    version: '3.6.0',
    size: '3.9 MB',
    category: 'web',
    description: 'Fast directory and DNS brute-forcing scanner for web enumeration.',
    commandHint: 'gobuster dir -u http://10.10.22.8',
  },
  {
    id: 'sqlmap',
    name: 'sqlmap',
    version: '1.8.11',
    size: '14.2 MB',
    category: 'web',
    description: 'Automated SQL injection detection and database auditing tool.',
    commandHint: 'sqlmap -u http://10.10.44.15/login --dump',
  },
  {
    id: 'nikto',
    name: 'nikto',
    version: '2.5.0',
    size: '2.7 MB',
    category: 'web',
    description: 'Web server scanner checking outdated software and misconfigurations.',
    commandHint: 'nikto -h http://10.10.44.15',
  },
  {
    id: 'john',
    name: 'john',
    version: '1.9.0-jumbo',
    size: '9.4 MB',
    category: 'crypto',
    description: 'John the Ripper password hash auditing and wordlist cracker.',
    commandHint: 'john hash.txt --wordlist=rockyou.txt',
  },
  {
    id: 'hashcat',
    name: 'hashcat',
    version: '6.2.6',
    size: '18.1 MB',
    category: 'crypto',
    description: 'High-speed hash recovery utility supporting MD5, SHA-256, and WPA.',
    commandHint: 'hashcat -m 0 hash.txt rockyou.txt',
  },
  {
    id: 'hydra',
    name: 'hydra',
    version: '9.5',
    size: '3.4 MB',
    category: 'crypto',
    description: 'Parallelized network login auditor for SSH, FTP, and HTTP labs.',
    commandHint: 'hydra -l admin -P rockyou.txt ssh://10.10.14.2',
  },
  {
    id: 'tcpdump',
    name: 'tcpdump',
    version: '4.99.5',
    size: '1.9 MB',
    category: 'recon',
    description: 'CLI packet analyzer for inspecting raw virtual interface traffic.',
    requiresNetHunter: true,
    commandHint: 'tcpdump -i wlan0 -n',
  },
  {
    id: 'aircrack-ng',
    name: 'aircrack-ng',
    version: '1.7',
    size: '4.6 MB',
    category: 'wireless',
    description: 'Wireless auditing suite for handshake capture and WPA2 dictionary checks.',
    requiresNetHunter: true,
    commandHint: 'aircrack-ng -w rockyou.txt capture.cap',
  },
  {
    id: 'netcat',
    name: 'netcat',
    version: '1.226',
    size: '0.3 MB',
    category: 'recon',
    description: 'TCP/UDP Swiss-army utility for banner grabbing and lab sockets.',
    commandHint: 'nc 10.10.14.2 22',
  },
  {
    id: 'ftp',
    name: 'ftp',
    version: '2.5-inetutils',
    size: '0.6 MB',
    category: 'recon',
    description: 'Classic File Transfer Protocol client for inspecting, pulling, and auditing FTP servers.',
    commandHint: 'ftp -p -u anonymous 10.10.60.11 -c "ls; get readme.txt"',
  },
  {
    id: 'mysql',
    name: 'mysql',
    version: '10.11-mariadb',
    size: '6.8 MB',
    category: 'web',
    description: 'MySQL/MariaDB CLI client for querying schemas, tables, grants, and audit records.',
    commandHint: 'mysql -h 10.10.60.12 -u reader -pread123 -D labdb -e "SHOW TABLES;"',
  },
];

export const MISSIONS: MissionDef[] = [
  {
    id: 'm1-termux-recon',
    order: 1,
    title: 'Termux Boot & First Recon',
    subtitle: 'Update repositories, install nmap, and map your first target.',
    difficulty: 'Beginner',
    category: 'Reconnaissance',
    xpReward: 150,
    estimatedMinutes: 3,
    briefing:
      'Your Termux user-space shell is online on Android. Before auditing the lab target at 10.10.14.2, refresh your package index, install nmap, grab the target HTTP banner, and submit the discovered verification flag.',
    tutorialSteps: [
      'Run `pkg update` to sync package lists.',
      'Install the network scanner with `pkg install nmap`.',
      'Scan the lab host using `nmap -sV 10.10.14.2`.',
      'Fetch the flag with `curl http://10.10.14.2/status` and run `submit RS{TERMUX_RECON_01}`.',
    ],
    hints: [
      'Use Tab completion or the Quick Commands below the prompt if typing on a touch screen.',
      'Check `curl http://10.10.14.2/status` once you see port 80 open in nmap.',
      'Exact submit syntax: `submit RS{TERMUX_RECON_01}`',
    ],
    suggestedPackages: ['nmap', 'curl'],
    flag: 'RS{TERMUX_RECON_01}',
    releaseTag: 'v1.0 Core',
    hosts: [
      {
        ip: '10.10.14.2',
        hostname: 'relay-alpha.lab',
        role: 'Edge Telemetry Server',
        os: 'Debian 12 (Linux 6.1)',
        banner: 'SSH-2.0-OpenSSH_9.2p1 Debian-2+deb12u2',
        ports: [
          { port: 22, protocol: 'tcp', service: 'ssh', version: 'OpenSSH 9.2p1', state: 'open' },
          { port: 80, protocol: 'tcp', service: 'http', version: 'nginx 1.24.0', state: 'open' },
        ],
        httpHeaders: {
          Server: 'nginx/1.24.0',
          'X-Lab-Node': 'relay-alpha',
          'Content-Type': 'text/plain',
        },
        httpPaths: {
          '/': 'relay-alpha online. Try /status for diagnostic token.',
          '/status': 'status=ok\nnode=relay-alpha\nflag=RS{TERMUX_RECON_01}',
        },
      },
    ],
    initialFiles: {
      '/data/data/com.termux/files/home/recon_notes/README.txt': {
        content: 'Field memo:\nActive target is 10.10.14.2 (ignore deprecated hosts in old_targets.txt).\nRemember: not every suggested command is required.\n',
      },
      '/data/data/com.termux/files/home/recon_notes/old_targets.txt': {
        content: '# Archived lab hosts (offline)\n10.10.99.9 - decommissioned\n10.10.14.1 - legacy DNS mirror\n',
      },
    },
    objectives: [
      { id: 'obj-pkg-update', label: 'Run pkg update', check: { type: 'command_match', pattern: '^(pkg|apt)\\s+update' } },
      { id: 'obj-install-nmap', label: 'Install nmap package', check: { type: 'pkg_installed', pkg: 'nmap' } },
      { id: 'obj-scan-host', label: 'Scan 10.10.14.2 with nmap', check: { type: 'host_scanned', ip: '10.10.14.2' } },
      { id: 'obj-submit-flag', label: 'Submit flag from /status', check: { type: 'flag_submitted', flag: 'RS{TERMUX_RECON_01}' } },
    ],
  },
  {
    id: 'm2-hidden-dotfiles',
    order: 2,
    title: 'Hidden Dotfiles & Base64',
    subtitle: 'Locate concealed configuration files and decode leaked tokens.',
    difficulty: 'Beginner',
    category: 'Linux Basics',
    xpReward: 200,
    estimatedMinutes: 4,
    briefing:
      'A staging backup was copied into your Termux home folder under ~/lab_backup. Developers often leave secrets in hidden dotfiles starting with a period. List all files, inspect the encoded token, and decode it with base64.',
    tutorialSteps: [
      'Move into the folder with `cd ~/lab_backup`.',
      'Show hidden dotfiles using `ls -la`.',
      'Read the hidden config with `cat .env.staging`.',
      'Decode the token with `echo UlN7RE9URklMRV9MT09UXzAyfQ== | base64 -d` and submit the flag.',
    ],
    hints: [
      'Regular `ls` hides files starting with `.` — add `-la` to reveal them.',
      'Piping (`|`) sends stdout from `cat` or `echo` directly into `base64 -d`.',
      'The decoded string begins with `RS{` and ends with `}`.',
    ],
    suggestedPackages: ['coreutils'],
    flag: 'RS{DOTFILE_LOOT_02}',
    releaseTag: 'v1.0 Core',
    hosts: [
      {
        ip: '10.10.18.4',
        hostname: 'backup-node.lab',
        role: 'Staging Snapshot Archive',
        os: 'Ubuntu 22.04 LTS',
        ports: [
          { port: 22, protocol: 'tcp', service: 'ssh', version: 'OpenSSH 8.9p1', state: 'open' },
        ],
      },
    ],
    initialFiles: {
      '/data/data/com.termux/files/home/lab_backup/README.txt': {
        content: 'Staging archive mirror.\nRemember: some environment files are hidden from standard ls output.\nCheck dotfiles and decode BASE64_FLAG.',
      },
      '/data/data/com.termux/files/home/lab_backup/.env.staging': {
        content: 'APP_ENV=staging\nDB_HOST=10.10.18.4\nBASE64_FLAG=UlN7RE9URklMRV9MT09UXzAyfQ==\n',
      },
      '/data/data/com.termux/files/home/lab_backup/notes.log': {
        content: '[INFO] Backup checksum verified.\n[WARN] Do not commit .env.staging to repo.\n',
      },
      '/data/data/com.termux/files/home/lab_backup/config.bak': {
        content: '# Legacy template\nAPP_ENV=dev\nFAKE_TOKEN=not-the-real-flag\n',
      },
      '/data/data/com.termux/files/home/lab_backup/archive/old.env': {
        content: '# Rotated last quarter\nBASE64_FLAG=UlN7T0xEX0RFVklDRQ==\n',
      },
    },
    objectives: [
      { id: 'obj-ls-la', label: 'Reveal hidden files with ls -la', check: { type: 'command_match', pattern: '^ls\\s+.*-.*a' } },
      { id: 'obj-cat-env', label: 'Inspect .env.staging', check: { type: 'command_match', pattern: 'cat\\s+.*\\.env\\.staging' } },
      { id: 'obj-decode-b64', label: 'Decode token using base64 -d', check: { type: 'command_match', pattern: 'base64\\s+(-d|--decode)' } },
      { id: 'obj-submit-flag', label: 'Submit decoded flag', check: { type: 'flag_submitted', flag: 'RS{DOTFILE_LOOT_02}' } },
    ],
  },
  {
    id: 'm3-nethunter-rootless',
    order: 3,
    title: 'NetHunter Rootless Container',
    subtitle: 'Enter simulated UID 0 via PRoot without rooting your Android device.',
    difficulty: 'Beginner',
    category: 'NetHunter Setup',
    xpReward: 250,
    estimatedMinutes: 4,
    requiresRootlessMode: true,
    briefing:
      'Kali NetHunter Rootless uses PRoot to emulate root privileges (`uid=0`) inside Android user-space via ptrace syscall translation — no unlocked bootloader needed. Boot into NetHunter mode, verify your UID, install gobuster, and uncover a hidden admin route on 10.10.22.8.',
    tutorialSteps: [
      'Enter NetHunter rootless mode by running `nh` (or `proot-distro login kali`).',
      'Verify simulated root identity with `id`.',
      'Install `gobuster` with `pkg install gobuster`.',
      'Enumerate paths on `http://10.10.22.8` with `gobuster dir -u http://10.10.22.8`, then `curl` the secret path and submit the flag.',
    ],
    hints: [
      'You can type `nh` or click the Termux / NetHunter mode toggle in the top bar.',
      'After gobuster finds `/vault-9`, run `curl http://10.10.22.8/vault-9`.',
      'Submit the flag returned inside `/vault-9`.',
    ],
    suggestedPackages: ['gobuster', 'curl'],
    flag: 'RS{PROOT_UID0_UNLOCKED}',
    releaseTag: 'v1.0 Core',
    hosts: [
      {
        ip: '10.10.22.8',
        hostname: 'gateway-nh.lab',
        role: 'Internal Admin Portal',
        os: 'Kali Rolling Lab Box',
        ports: [
          { port: 80, protocol: 'tcp', service: 'http', version: 'Apache 2.4.58', state: 'open' },
          { port: 443, protocol: 'tcp', service: 'https', version: 'Apache 2.4.58', state: 'open' },
        ],
        httpPaths: {
          '/': '<html><body>Portal index. Authorized NetHunter audits only.</body></html>',
          '/robots.txt': 'User-agent: *\nDisallow: /vault-9\nDisallow: /assets',
          '/vault-9': 'ROOTLESS_AUDIT_OK\nFLAG=RS{PROOT_UID0_UNLOCKED}',
          '/assets': '403 Forbidden',
        },
      },
    ],
    objectives: [
      { id: 'obj-enter-nh', label: 'Enter NetHunter rootless mode (nh)', check: { type: 'mode', mode: 'nethunter' } },
      { id: 'obj-check-id', label: 'Confirm uid=0 with id', check: { type: 'command_match', pattern: '^id(\\s|$)' } },
      { id: 'obj-install-gobuster', label: 'Install gobuster', check: { type: 'pkg_installed', pkg: 'gobuster' } },
      { id: 'obj-enum-web', label: 'Enumerate 10.10.22.8 with gobuster', check: { type: 'command_match', pattern: 'gobuster\\s+.*10\\.10\\.22\\.8' } },
      { id: 'obj-submit-flag', label: 'Submit flag from /vault-9', check: { type: 'flag_submitted', flag: 'RS{PROOT_UID0_UNLOCKED}' } },
    ],
  },
  {
    id: 'm4-script-automation',
    order: 4,
    title: 'Custom Recon Script Studio',
    subtitle: 'Write, chmod, and run a custom Bash or Python script in Termux.',
    difficulty: 'Intermediate',
    category: 'Scripting',
    xpReward: 320,
    estimatedMinutes: 5,
    briefing:
      'Repetitive enumeration wastes battery and time on mobile engagements. Use the Scripts tab (or `nano ~/scripts/sweep.sh`) to author an executable Bash or Python recon script that sweeps 10.10.30.12 and prints the captured secret banner.',
    tutorialSteps: [
      'Install python if using `.py` scripts (`pkg install python`), or use built-in Bash.',
      'Open the Scripts tab on the right and load the Subnet Sweep template (or edit `~/scripts/sweep.sh`).',
      'Make it executable with `chmod +x ~/scripts/sweep.sh`.',
      'Execute it with `./scripts/sweep.sh` (or `bash ~/scripts/sweep.sh`), read the flag from 10.10.30.12, and submit it.',
    ],
    hints: [
      'Your script runs real simulated commands like `ping`, `nmap`, and `curl` directly in the terminal!',
      'Inside the Scripts tab, click "Load Template" -> "Subnet Sweep", save it, and click "Run Script".',
      'Check `curl http://10.10.30.12/banner` if your script only pings.',
    ],
    suggestedPackages: ['python', 'nmap', 'curl'],
    flag: 'RS{SCRIPT_AUTOMATED_04}',
    releaseTag: 'v1.0 Core',
    hosts: [
      {
        ip: '10.10.30.12',
        hostname: 'beacon-30.lab',
        role: 'Automation Target Node',
        os: 'Alpine Linux 3.20',
        banner: 'BEACON-READY :: RS{SCRIPT_AUTOMATED_04}',
        ports: [
          { port: 80, protocol: 'tcp', service: 'http', version: 'Caddy 2.8', state: 'open' },
          { port: 8080, protocol: 'tcp', service: 'http-alt', version: 'Python SimpleHTTP', state: 'open' },
        ],
        httpPaths: {
          '/': 'beacon-30 listening. Query /banner for automated sweep output.',
          '/banner': 'RS{SCRIPT_AUTOMATED_04}',
        },
      },
      {
        ip: '10.10.30.15',
        hostname: 'decoy-30.lab',
        role: 'Honeypot Decoy',
        os: 'Alpine Linux 3.20',
        ports: [{ port: 22, protocol: 'tcp', service: 'ssh', version: 'Dropbear 2024', state: 'open' }],
      },
    ],
    objectives: [
      { id: 'obj-script-create', label: 'Create a script in ~/scripts/', check: { type: 'file_exists', path: '/data/data/com.termux/files/home/scripts/sweep.sh' } },
      { id: 'obj-script-run', label: 'Execute a custom script', check: { type: 'script_executed', minCount: 1 } },
      { id: 'obj-scan-target', label: 'Scan or query 10.10.30.12', check: { type: 'host_scanned', ip: '10.10.30.12' } },
      { id: 'obj-submit-flag', label: 'Submit beacon flag', check: { type: 'flag_submitted', flag: 'RS{SCRIPT_AUTOMATED_04}' } },
    ],
  },
  {
    id: 'm5-sqli-audit',
    order: 5,
    title: 'SQL Injection & Hash Audit',
    subtitle: 'Enumerate HTTP headers, dump a lab database, and crack an MD5 hash.',
    difficulty: 'Intermediate',
    category: 'Web Exploitation',
    xpReward: 400,
    estimatedMinutes: 6,
    briefing:
      'An internal login endpoint at `http://10.10.44.15/login` fails to parameterize queries. Audit the response headers, install `sqlmap` and `john`, extract the admin password hash, crack it against the bundled wordlist, and submit the recovered flag.',
    tutorialSteps: [
      'Inspect HTTP headers with `curl -i http://10.10.44.15/login`.',
      'Install `pkg install sqlmap john`.',
      'Run `sqlmap -u http://10.10.44.15/login --dump` to extract the admin hash to `~/hash.txt`.',
      'Crack it with `john ~/hash.txt --wordlist=/usr/share/wordlists/rockyou.txt` and submit the flag.',
    ],
    hints: [
      'Running `sqlmap` with `--dump` automatically reveals the table rows and saves the hash.',
      'The wordlist is available inside the simulator at `/usr/share/wordlists/rockyou.txt`.',
      'Submit the flag revealed in the cracked secret column.',
    ],
    suggestedPackages: ['sqlmap', 'john', 'curl'],
    flag: 'RS{PARAM_QUERIES_SAVE_LIVES}',
    releaseTag: 'v1.0 Core',
    hosts: [
      {
        ip: '10.10.44.15',
        hostname: 'auth-portal.lab',
        role: 'Vulnerable Web Login',
        os: 'Debian 11',
        ports: [
          { port: 80, protocol: 'tcp', service: 'http', version: 'Apache 2.4.54 / PHP 8.1', state: 'open' },
          { port: 3306, protocol: 'tcp', service: 'mysql', version: 'MariaDB 10.6 (filtered)', state: 'filtered' },
        ],
        httpHeaders: {
          Server: 'Apache/2.4.54 (Debian)',
          'X-Powered-By': 'PHP/8.1.12',
          'Set-Cookie': 'PHPSESSID=lab44session',
        },
        httpPaths: {
          '/': 'Internal Auth Lab. Endpoint: /login?user=guest',
          '/login': 'Login form active. Notice unescaped ?user= parameter.',
        },
        sqlEndpoint: {
          path: '/login',
          dbName: 'cybersim_auth',
          table: 'operators',
          columns: ['username', 'md5_hash', 'note'],
          rows: [
            'admin | 5f4dcc3b5aa765d61d8327deb882cf99 | RS{PARAM_QUERIES_SAVE_LIVES}',
            'intern | e99a18c428cb38d5f260853678922e03 | temp_account',
          ],
        },
      },
    ],
    objectives: [
      { id: 'obj-curl-headers', label: 'Inspect headers with curl -i', check: { type: 'command_match', pattern: 'curl\\s+.*-i.*10\\.10\\.44\\.15' } },
      { id: 'obj-install-tools', label: 'Install sqlmap', check: { type: 'pkg_installed', pkg: 'sqlmap' } },
      { id: 'obj-run-sqlmap', label: 'Dump database with sqlmap', check: { type: 'command_match', pattern: 'sqlmap\\s+.*10\\.10\\.44\\.15.*--dump' } },
      { id: 'obj-crack-hash', label: 'Install and run john', check: { type: 'command_match', pattern: 'john\\s+' } },
      { id: 'obj-submit-flag', label: 'Submit extracted flag', check: { type: 'flag_submitted', flag: 'RS{PARAM_QUERIES_SAVE_LIVES}' } },
    ],
  },
  {
    id: 'm6-packet-sniff',
    order: 6,
    title: 'Packet Sniffing on wlan0',
    subtitle: 'Capture cleartext lab traffic inside NetHunter rootless mode.',
    difficulty: 'Intermediate',
    category: 'Network Forensics',
    xpReward: 460,
    estimatedMinutes: 5,
    requiresRootlessMode: true,
    briefing:
      'Packet capture interfaces require simulated UID 0 privileges. Switch into NetHunter rootless mode (`nh`), install `tcpdump`, listen on the virtual `wlan0` interface, filter for leaked credentials, and submit the session flag.',
    tutorialSteps: [
      'Run `nh` to enter rootless Kali NetHunter (`root@kali:~#`).',
      'Install `tcpdump` using `pkg install tcpdump`.',
      'Capture frames with `tcpdump -i wlan0 -n`.',
      'Spot the unencrypted HTTP Authorization header and submit the flag.',
    ],
    hints: [
      'If you run `tcpdump` in Termux `$` mode you will get a permission denied error — enter `nh` first!',
      'Try piping output: `tcpdump -i wlan0 -n | grep RS{` to filter instantly.',
      'Flag format starts with `RS{CLEARTEXT_`.',
    ],
    suggestedPackages: ['tcpdump'],
    flag: 'RS{CLEARTEXT_HTTP_LEAK}',
    releaseTag: 'v1.1 Drop',
    isLiveUpdate: true,
    hosts: [
      {
        ip: '10.10.55.9',
        hostname: 'sensor-hub.lab',
        role: 'Unencrypted IoT Relay',
        os: 'Embedded Linux 5.15',
        ports: [
          { port: 21, protocol: 'tcp', service: 'ftp', version: 'vsftpd 3.0.3', state: 'open' },
          { port: 80, protocol: 'tcp', service: 'http', version: 'micro_httpd', state: 'open' },
        ],
        packetCapture: [
          '00:14:21.102 IP 10.10.55.9.51234 > 10.10.55.1.80: Flags [S], seq 1149081',
          '00:14:21.109 IP 10.10.55.1.80 > 10.10.55.9.51234: Flags [S.], ack 1149082',
          '00:14:21.114 IP 10.10.55.9.51234 > 10.10.55.1.80: HTTP POST /telemetry',
          '    Host: sensor-hub.lab',
          '    X-Session-Key: RS{CLEARTEXT_HTTP_LEAK}',
          '    Authorization: Basic b3BlcmF0b3I6ZGVmYXVsdA==',
          '00:14:21.201 IP 10.10.55.9.51238 > 10.10.55.1.21: FTP PASS legacy_iot_99',
        ],
      },
    ],
    objectives: [
      { id: 'obj-root-mode', label: 'Activate NetHunter rootless mode', check: { type: 'mode', mode: 'nethunter' } },
      { id: 'obj-install-tcpdump', label: 'Install tcpdump', check: { type: 'pkg_installed', pkg: 'tcpdump' } },
      { id: 'obj-run-tcpdump', label: 'Capture packets on wlan0', check: { type: 'command_match', pattern: 'tcpdump\\s+.*wlan0' } },
      { id: 'obj-submit-flag', label: 'Submit sniffed session flag', check: { type: 'flag_submitted', flag: 'RS{CLEARTEXT_HTTP_LEAK}' } },
    ],
  },
  {
    id: 'm7-wpa2-handshake',
    order: 7,
    title: 'WPA2 Handshake Audit',
    subtitle: 'Enable monitor mode on a virtual lab radio and run a dictionary check.',
    difficulty: 'Expert',
    category: 'Wireless Security',
    xpReward: 550,
    estimatedMinutes: 6,
    requiresRootlessMode: true,
    briefing:
      'Practice ethical wireless auditing safely against an isolated virtual access point (`NEXUS_LAB_5G`). In NetHunter rootless mode, install `aircrack-ng`, inspect radio status with `iwconfig`, capture the 4-way handshake with `airodump-ng`, and crack the weak lab PSK.',
    tutorialSteps: [
      'Ensure you are in NetHunter mode (`nh`).',
      'Install `pkg install aircrack-ng`.',
      'Inspect virtual interface with `iwconfig` and capture using `airodump-ng wlan0mon`.',
      'Run `aircrack-ng -w /usr/share/wordlists/rockyou.txt capture.cap` and submit the recovered flag.',
    ],
    hints: [
      'You must capture the handshake via `airodump-ng wlan0mon` before `aircrack-ng` can verify the key.',
      'Running `aircrack-ng` prints both the cracked WPA2 passphrase and the verification flag.',
      'Use `Tab` after typing `airodump` or `aircrack` to complete commands faster.',
    ],
    suggestedPackages: ['aircrack-ng'],
    flag: 'RS{WPA2_PSK_AUDITED_07}',
    releaseTag: 'v1.1 Drop',
    isLiveUpdate: true,
    hosts: [
      {
        ip: '10.10.64.1',
        hostname: 'ap-nexus.lab',
        role: 'Virtual WPA2 Access Point',
        os: 'OpenWrt 23.05',
        ports: [{ port: 80, protocol: 'tcp', service: 'http', version: 'uHTTPd', state: 'open' }],
        wirelessAp: {
          bssid: 'DE:AD:BE:EF:42:07',
          essid: 'NEXUS_LAB_5G',
          channel: 36,
          pwr: -42,
          encryption: 'WPA2-PSK (CCMP)',
          psk: 'cyber2026!',
        },
      },
    ],
    objectives: [
      { id: 'obj-root-mode', label: 'Enter NetHunter rootless mode', check: { type: 'mode', mode: 'nethunter' } },
      { id: 'obj-install-aircrack', label: 'Install aircrack-ng', check: { type: 'pkg_installed', pkg: 'aircrack-ng' } },
      { id: 'obj-iwconfig', label: 'Inspect radio with iwconfig', check: { type: 'command_match', pattern: '^iwconfig' } },
      { id: 'obj-airodump', label: 'Capture handshake with airodump-ng', check: { type: 'command_match', pattern: 'airodump-ng' } },
      { id: 'obj-aircrack', label: 'Crack capture.cap with aircrack-ng', check: { type: 'command_match', pattern: 'aircrack-ng\\s+.*capture\\.cap' } },
      { id: 'obj-submit-flag', label: 'Submit wireless audit flag', check: { type: 'flag_submitted', flag: 'RS{WPA2_PSK_AUDITED_07}' } },
    ],
  },
  {
    id: 'm8-privesc-root',
    order: 8,
    title: 'SUID Audit & Root Proof',
    subtitle: 'Find misconfigured SUID binaries and inspect protected /root/proof.txt.',
    difficulty: 'Expert',
    category: 'Privilege Escalation',
    xpReward: 700,
    estimatedMinutes: 7,
    requiresRootlessMode: true,
    briefing:
      'Final core exam: perform a defensive privilege escalation audit. Search the virtual filesystem for SUID binaries, inspect `/etc/crontab`, enter simulated rootless context (`nh`), inspect the restricted `/root/proof.txt`, and submit the final proof flag.',
    tutorialSteps: [
      'Audit SUID binaries using `find / -perm -4000`.',
      'Inspect scheduled jobs via `cat /etc/crontab`.',
      'Enter NetHunter rootless container mode (`nh`) to read privileged files.',
      'Display `cat /root/proof.txt` and submit the final flag.',
    ],
    hints: [
      'Standard Termux (`$`) cannot read `/root/proof.txt` until you activate `nh`.',
      'Watch `/etc/crontab` for notes about the misconfigured backup runner.',
      'Final flag format: `RS{PRIVESC_MASTER_2026}`.',
    ],
    suggestedPackages: ['coreutils'],
    flag: 'RS{PRIVESC_MASTER_2026}',
    releaseTag: 'v1.2 Drop',
    isLiveUpdate: true,
    hosts: [
      {
        ip: '10.10.88.100',
        hostname: 'citadel-core.lab',
        role: 'Hardened Exam Host',
        os: 'Debian 12 Hardened',
        ports: [
          { port: 22, protocol: 'tcp', service: 'ssh', version: 'OpenSSH 9.6p1', state: 'open' },
          { port: 443, protocol: 'tcp', service: 'https', version: 'nginx 1.26.1', state: 'open' },
        ],
      },
    ],
    initialFiles: {
      '/etc/crontab': {
        content: '# /etc/crontab — Lab Scheduled Tasks\n*/5 * * * * root /usr/local/bin/backup-runner --verify\n# Note: backup-runner has SUID bit set for audit exercise.\n',
        owner: 'root',
      },
      '/root/proof.txt': {
        content: 'CONGRATULATIONS, OPERATOR.\nYou completed the RootShell Core Exam.\nFINAL_FLAG=RS{PRIVESC_MASTER_2026}\n',
        owner: 'root',
        requiresRootToRead: true,
      },
    },
    objectives: [
      { id: 'obj-find-suid', label: 'Scan SUID files with find / -perm -4000', check: { type: 'command_match', pattern: 'find\\s+/\\s+-perm\\s+-4000' } },
      { id: 'obj-read-cron', label: 'Audit /etc/crontab', check: { type: 'command_match', pattern: 'cat\\s+/etc/crontab' } },
      { id: 'obj-enter-nh', label: 'Elevate to NetHunter rootless (nh)', check: { type: 'mode', mode: 'nethunter' } },
      { id: 'obj-read-proof', label: 'Read /root/proof.txt', check: { type: 'command_match', pattern: 'cat\\s+/root/proof\\.txt' } },
      { id: 'obj-submit-flag', label: 'Submit final proof flag', check: { type: 'flag_submitted', flag: 'RS{PRIVESC_MASTER_2026}' } },
    ],
  },
];

export const SANDBOX_HOSTS: NetworkHost[] = [
  {
    ip: '10.99.0.1',
    hostname: 'gw-sandbox.local',
    role: 'PRoot Virtual Router',
    os: 'OpenWrt Sandbox',
    ports: [
      { port: 22, protocol: 'tcp', service: 'ssh', version: 'Dropbear 2024', state: 'open' },
      { port: 53, protocol: 'udp', service: 'dns', version: 'dnsmasq 2.90', state: 'open' },
      { port: 80, protocol: 'tcp', service: 'http', version: 'uHTTPd', state: 'open' },
    ],
    httpPaths: {
      '/': 'Sandbox gateway active. Hosts: 10.99.0.10 (web), 10.99.0.20 (api), 10.99.0.30 (iot).',
    },
  },
  {
    ip: '10.99.0.10',
    hostname: 'juice-box.local',
    role: 'Safe Web & SQL Sandbox',
    os: 'Debian 12',
    ports: [
      { port: 80, protocol: 'tcp', service: 'http', version: 'nginx 1.26', state: 'open' },
      { port: 8080, protocol: 'tcp', service: 'http-alt', version: 'Node Express', state: 'open' },
    ],
    httpPaths: {
      '/': 'Welcome to the safe web playground. Try gobuster or sqlmap.',
      '/admin-lab': 'Sandbox admin panel (isolated environment).',
      '/robots.txt': 'Disallow: /admin-lab\nDisallow: /debug',
      '/debug': 'sandbox_token=RS{SANDBOX_EXPLORER}',
    },
    sqlEndpoint: {
      path: '/items',
      dbName: 'sandbox_shop',
      table: 'users',
      columns: ['user', 'hash', 'role'],
      rows: ['demo_admin | 5f4dcc3b5aa765d61d8327deb882cf99 | sandbox_admin'],
    },
  },
  {
    ip: '10.99.0.20',
    hostname: 'packet-lab.local',
    role: 'Packet & Wireless Simulator',
    os: 'Kali Sandbox',
    ports: [
      { port: 21, protocol: 'tcp', service: 'ftp', version: 'vsftpd 3.0.5', state: 'open' },
      { port: 22, protocol: 'tcp', service: 'ssh', version: 'OpenSSH 9.6p1', state: 'open' },
    ],
    packetCapture: [
      '12:00:01.004 IP 10.99.0.20.44012 > 10.99.0.10.80: GET /health HTTP/1.1',
      '12:00:01.018 IP 10.99.0.20.44014 > 10.99.0.10.21: FTP USER sandbox_tester',
      '12:00:01.022 IP 10.99.0.20.44014 > 10.99.0.10.21: FTP PASS try_nethunter_rootless',
    ],
    wirelessAp: {
      bssid: '00:11:22:33:44:55',
      essid: 'TERMUX_SANDBOX_AP',
      channel: 6,
      pwr: -38,
      encryption: 'WPA2-PSK',
      psk: 'sandb0x!lab',
    },
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-blood', title: 'First Packet', description: 'Complete your first Termux recon mission.', xpBonus: 50, category: 'recon' },
  { id: 'rootless-pilot', title: 'Rootless Operator', description: 'Boot into Kali NetHunter PRoot mode without a rooted device.', xpBonus: 75, category: 'root' },
  { id: 'pkg-hoarder', title: 'Toolbox Builder', description: 'Install 8 or more Termux / NetHunter packages.', xpBonus: 100, category: 'packages' },
  { id: 'script-kiddie-no-more', title: 'Script Architect', description: 'Write and execute your first custom Bash or Python script.', xpBonus: 100, category: 'scripting' },
  { id: 'automator', title: 'Terminal Automator', description: 'Execute 5 custom scripts across missions or sandbox.', xpBonus: 150, category: 'scripting' },
  { id: 'sandbox-explorer', title: 'Safe Lab Explorer', description: 'Launch Sandbox Mode to experiment freely.', xpBonus: 50, category: 'recon' },
  { id: 'web-auditor', title: 'Query Guardian', description: 'Complete the SQL Injection & Hash Audit challenge.', xpBonus: 120, category: 'mastery' },
  { id: 'wireless-phantom', title: 'Spectrum Listener', description: 'Capture a handshake and audit a WPA2 lab AP.', xpBonus: 150, category: 'root' },
  { id: 'command-veteran', title: 'Muscle Memory', description: 'Run 50 terminal commands.', xpBonus: 100, category: 'mastery' },
  { id: 'root-master', title: 'Zero-to-Root Master', description: 'Clear all 8 progressive missions in the curriculum.', xpBonus: 500, category: 'mastery' },
];

export const SCRIPT_TEMPLATES: ScriptTemplate[] = [
  {
    id: 'tpl-sweep',
    filename: 'sweep.sh',
    language: 'bash',
    title: 'Subnet Sweep & Banner Grab',
    description: 'Pings the target, runs nmap, and checks its HTTP banner.',
    content: `#!/data/data/com.termux/files/usr/bin/bash
# Automated recon script for Mission 4
TARGET="10.10.30.12"
echo "[*] Sweeping $TARGET ..."
ping -c 1 $TARGET
nmap -sV $TARGET
curl http://$TARGET/banner
`,
  },
  {
    id: 'tpl-py-recon',
    filename: 'recon.py',
    language: 'python',
    title: 'Python Quick Audit',
    description: 'Sample Python 3 helper checking lab status and printing notes.',
    content: `#!/usr/bin/env python3
import os

target = "10.10.14.2"
print(f"[py] Starting Termux audit on {target}")
os.system(f"curl -s http://{target}/status")
print("[py] Done. Review results above.")
`,
  },
  {
    id: 'tpl-root-check',
    filename: 'audit_suid.sh',
    language: 'bash',
    title: 'SUID & Environment Check',
    description: 'Checks current UID, kernel info, and privileged binaries.',
    content: `#!/data/data/com.termux/files/usr/bin/bash
echo "[*] Identity:"
id
echo "[*] Kernel:"
uname -a
echo "[*] Checking SUID binaries:"
find / -perm -4000
`,
  },
];

export const SEED_LEADERBOARD: LeaderboardEntry[] = [
  { id: 'seed-1', codename: 'ZeroTrace', points: 18420, accuracyPct: 99, xp: 4180, level: 9, missionsCompleted: 8, badgesCount: 10, rankTitle: 'Kernel Architect', isLocal: true },
  { id: 'seed-2', codename: 'K4li_PRoot', points: 14950, accuracyPct: 96, xp: 3420, level: 7, missionsCompleted: 7, badgesCount: 8, rankTitle: 'Red Team Lead', isLocal: true },
  { id: 'seed-3', codename: 'TermuxFox', points: 11240, accuracyPct: 93, xp: 2650, level: 6, missionsCompleted: 6, badgesCount: 7, rankTitle: 'Exploit Analyst', isLocal: true },
  { id: 'seed-4', codename: 'PacketMoth', points: 7680, accuracyPct: 88, xp: 1890, level: 4, missionsCompleted: 4, badgesCount: 5, rankTitle: 'Net Auditor', isLocal: true },
  { id: 'seed-5', codename: 'NovaByte', points: 4510, accuracyPct: 82, xp: 1120, level: 3, missionsCompleted: 3, badgesCount: 4, rankTitle: 'Shell Operator', isLocal: true },
];

export const RANK_TITLES: { minLevel: number; title: string }[] = [
  { minLevel: 1, title: 'Termux Novice' },
  { minLevel: 2, title: 'Packet Scout' },
  { minLevel: 3, title: 'Shell Operator' },
  { minLevel: 4, title: 'Net Auditor' },
  { minLevel: 6, title: 'Exploit Analyst' },
  { minLevel: 7, title: 'Red Team Lead' },
  { minLevel: 9, title: 'Kernel Architect' },
];

export function getLevelFromXp(xp: number): number {
  return Math.max(1, Math.floor(xp / 450) + 1);
}

export function getXpIntoLevel(xp: number): { current: number; needed: number; pct: number } {
  const needed = 450;
  const current = xp % needed;
  return { current, needed, pct: Math.min(100, Math.round((current / needed) * 100)) };
}

export function getRankTitle(level: number): string {
  let result = RANK_TITLES[0].title;
  for (const r of RANK_TITLES) {
    if (level >= r.minLevel) result = r.title;
  }
  return result;
}
