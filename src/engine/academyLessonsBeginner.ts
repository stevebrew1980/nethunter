import type { AcademyLesson } from './academyTypes';

export const BEGINNER_LESSONS: AcademyLesson[] = [
  {
    id: 'beg-01-start-ethics',
    order: 1,
    level: 'Beginner',
    category: 'Foundations & Career',
    title: 'Where to Start: Ethics, Law & Career Paths',
    subtitle: 'Authorization, rules of engagement, bug bounties vs pentesting, and your first 90-day roadmap.',
    readMinutes: 7,
    toolsCovered: ['nmap', 'curl'],
    outcomes: [
      'Explain the difference between black-box, grey-box, and white-box engagements.',
      'Draft a safe testing scope before running a single scan.',
      'Map out entry-level cybersecurity roles (SOC, Junior Pentester, AppSec, Bug Bounty).',
    ],
    blocks: [
      {
        heading: 'The Golden Rule: Written Authorization First',
        paragraphs: [
          'The only legal boundary between an ethical hacker and a criminal is explicit, written permission. Before scanning an IP, sending a crafted HTTP request, or inspecting a wireless network, professionals hold a signed Rules of Engagement (RoE) document specifying exact in-scope assets, testing windows, prohibited techniques, and emergency contacts.',
          'Never practice on a neighbor’s Wi-Fi, a school portal, or a random public IP. Start inside intentionally vulnerable environments built for learning: RootShell Labs, TryHackMe, Hack The Box, PortSwigger Web Security Academy, OWASP Juice Shop, and your own home virtual machines.',
        ],
        callout: {
          tone: 'warning',
          title: 'Authorization Checklist',
          body: 'In-scope IPs/domains · Out-of-scope systems · Allowed hours · Rate limits · DoS/phishing exclusions · Emergency stop contact · Data handling & deletion rules.',
        },
      },
      {
        heading: 'Real Career Tracks in Ethical Hacking',
        paragraphs: [
          'Ethical hacking is not just breaking into servers in movies. Most paid professionals specialize in one of several rewarding tracks — and many start in defensive IT/SOC roles before moving into offensive security:',
        ],
        bullets: [
          'Penetration Tester (Network / Internal / External): Scoped assessments testing firewalls, Active Directory, and servers.',
          'Application Security (AppSec) / Bug Bounty Hunter: Auditing web apps, REST APIs, GraphQL, and mobile APKs.',
          'Cloud & DevSecOps Security Engineer: Reviewing IAM policies, containers, Kubernetes, and CI/CD pipelines.',
          'Wireless & Hardware / IoT Tester: Evaluating Wi-Fi, BLE, smart-home devices, and embedded firmware.',
          'Purple Team / Detection Engineer: Running realistic simulations and immediately tuning SIEM/EDR alerts with defenders.',
        ],
      },
      {
        heading: 'Your First 90-Day Study Plan',
        paragraphs: [
          'Follow a structured order instead of jumping randomly between advanced exploit videos:',
        ],
        bullets: [
          'Weeks 1–3: Linux CLI, networking (IP, DNS, HTTP, ports), and safe Termux/VM setup.',
          'Weeks 4–6: Reconnaissance (`nmap`, `curl`, `ffuf`, `wireshark`) on guided beginner labs.',
          'Weeks 7–9: Web fundamentals (OWASP Top 10, Burp Suite Community, PortSwigger labs).',
          'Weeks 10–12: Write clean public notes/writeups on GitHub and finish your first beginner certificate (e.g., eJPT or CompTIA Security+).',
        ],
      },
    ],
    defenseTakeaway: 'Every offensive skill pairs with a defensive fix: document root cause, impact, and clear remediation steps for every single finding.',
    quiz: [
      {
        id: 'b1q1',
        question: 'What MUST exist before you scan or test any organization’s network?',
        options: ['A VPN subscription', 'Explicit written authorization and Rules of Engagement', 'Kali Linux installed on USB', 'A public bug report'],
        correctIndex: 1,
        explanation: 'Written permission and clear scope legally protect you and prevent unintended outages.',
      },
      {
        id: 'b1q2',
        question: 'Which practice platform is safe for absolute beginners?',
        options: ['A random IP from a search engine', 'Your neighbor’s guest Wi-Fi', 'RootShell labs or an isolated local OWASP Juice Shop container', 'Your workplace admin login'],
        correctIndex: 2,
        explanation: 'Always train in purpose-built labs or systems you explicitly own.',
      },
    ],
  },
  {
    id: 'beg-02-hardware',
    order: 2,
    level: 'Beginner',
    category: 'Lab Setup',
    title: 'Hardware Essentials: From Phone to Home Lab',
    subtitle: 'What gear you actually need (and what NOT to waste money on) at every budget tier.',
    readMinutes: 6,
    toolsCovered: ['aircrack-ng', 'nmap'],
    outcomes: [
      'Start immediately with zero new hardware purchases.',
      'Choose a monitor-mode compatible USB Wi-Fi adapter properly.',
      'Design a safe, isolated home lab using VMs or a Raspberry Pi.',
    ],
    blocks: [
      {
        heading: 'Tier 0 ($0): Start With What You Already Own',
        paragraphs: [
          'You do NOT need a $3,000 hacker laptop or a drawer full of gadgets to start learning. An everyday laptop with 8–16 GB RAM running VirtualBox/VMware — or even an Android phone running Termux and Kali NetHunter Rootless — handles 90% of beginner networking, Linux, scripting, and web security training.',
        ],
        callout: {
          tone: 'hardware',
          title: 'Recommended Baseline Specs',
          body: 'CPU: 4+ cores (virtualization VT-x/AMD-V enabled) · RAM: 16 GB ideal (8 GB minimum) · Storage: 256 GB+ SSD for VM snapshots · Secondary: Any Android 9+ phone with Termux.',
        },
      },
      {
        heading: 'Tier 1 ($25–$80): Practical Wireless & Field Gear',
        paragraphs: [
          'Once you begin studying wireless auditing, your laptop’s built-in Wi-Fi card usually cannot capture raw 802.11 frames cleanly. Look specifically for USB Wi-Fi adapters with Linux monitor mode & packet injection chipset support:',
        ],
        bullets: [
          'Alfa AWUS036ACH (Realtek RTL8812AU): Dual-band 2.4/5 GHz, dual antennas, industry favorite for Kali Linux.',
          'Alfa AWUS036NHA (Atheros AR9271): Plug-and-play 2.4 GHz adapter with rock-solid Linux driver support.',
          'USB-C OTG Adapter + Powered Hub: Needed to connect wireless adapters cleanly to Android NetHunter phones.',
          'USB-C to Gigabit Ethernet Adapter: Essential for wired internal lab troubleshooting and packet captures.',
          'Hardware Security Key (YubiKey / FIDO2): Great habit for protecting your own GitHub, cloud, and bug bounty accounts.',
        ],
      },
      {
        heading: 'Tier 2 ($100–$300): Dedicated Home Lab & IoT Sandbox',
        paragraphs: [
          'Build an offline isolated network to practice legally whenever you want without risking your home internet router:',
        ],
        bullets: [
          'Raspberry Pi 4/5 (4–8 GB): Run lightweight Linux targets, Pi-hole DNS monitoring, or a portable lab sensor.',
          'Cheap Spare Wi-Fi Router (WPA2/WPA3 capable): Practice wireless security strictly against an AP you own.',
          'Managed L2 Switch or Dedicated Host-Only VM Network: Isolate vulnerable targets so nothing reaches the public internet.',
          'Optional SDR Dongle (RTL-SDR ~$30): Explore passive radio spectrum analysis legally (receive-only).',
        ],
        callout: {
          tone: 'tip',
          title: 'Avoid Impulse Gadgets Early',
          body: 'Skip expensive specialty gadgets until you master Linux, TCP/IP, HTTP, and basic scripting. Strong fundamentals beat hardware every single time.',
        },
      },
    ],
    defenseTakeaway: 'Keep vulnerable training VMs on Host-Only or NAT-isolated networks with snapshots enabled so mistakes are instantly reversible and never expose your home LAN.',
    quiz: [
      {
        id: 'b2q1',
        question: 'Why do learners often buy an external USB Wi-Fi adapter (like an Alfa AWUS036NHA)?',
        options: ['It increases laptop RAM', 'Built-in chips often lack reliable Linux monitor mode and driver support', 'It bypasses HTTPS encryption', 'It replaces Ethernet completely'],
        correctIndex: 1,
        explanation: 'Chipsets like AR9271 and RTL8812AU support monitor mode properly on Linux/Kali.',
      },
      {
        id: 'b2q2',
        question: 'Which VM network mode is safest for running intentionally vulnerable practice servers?',
        options: ['Port-forwarded directly to your home router', 'Public Wi-Fi bridge', 'Host-Only / isolated internal virtual network', 'Open DMZ'],
        correctIndex: 2,
        explanation: 'Host-Only networking isolates vulnerable machines from both your LAN and the internet.',
      },
    ],
  },
  {
    id: 'beg-03-software',
    order: 3,
    level: 'Beginner',
    category: 'Lab Setup',
    title: 'Software & OS Setup: Termux, Kali, Parrot & Lab Tools',
    subtitle: 'Building a reliable daily-driver workstation for ethical hacking, scripting, and note-taking.',
    readMinutes: 7,
    toolsCovered: ['nmap', 'curl', 'burpsuite', 'wireshark-tshark'],
    outcomes: [
      'Choose between Kali Linux, Parrot OS, Ubuntu + tools, WSL2, and Termux/NetHunter.',
      'Organize repeatable lab folders and clean markdown notes.',
      'Spin up safe local vulnerable web apps with Docker in minutes.',
    ],
    blocks: [
      {
        heading: 'Choosing Your Operating System',
        paragraphs: [
          'Professional hackers rarely install security tools directly onto their primary personal desktop. Using a virtual machine (VirtualBox, VMware Workstation Player, or UTM on Apple Silicon) lets you take clean snapshots and isolate risk.',
        ],
        bullets: [
          'Kali Linux: Industry-standard Debian distro packed with 600+ preconfigured tools and massive documentation.',
          'Parrot Security OS: Lighter-weight alternative with great privacy defaults and solid hardware performance.',
          'Termux + Kali NetHunter Rootless (Android): Zero-root mobile lab environment right on your phone for learning Linux, nmap, curl, python, and scripts anywhere.',
          'WSL2 (Windows Subsystem for Linux): Fast CLI Linux experience alongside Windows desktop browsers and Burp Suite.',
        ],
      },
      {
        heading: 'Core Software Stack Every Learner Needs',
        paragraphs: [
          'Start lean with reliable tools you will touch on almost every engagement:',
        ],
        examples: [
          {
            title: '1. Bootstrap essential Termux packages on Android',
            command: 'pkg update && pkg upgrade -y && pkg install nmap curl python git openssl-tool netcat-openbsd',
            explanation: 'Installs core recon, HTTP, scripting, and crypto utilities safely in Termux user-space.',
          },
          {
            title: '2. Create a clean professional engagement folder structure',
            command: 'mkdir -p ~/labs/{target01}/{recon,web,exploits,loot,notes,screenshots}',
            explanation: 'Organized directories save hours when writing reports and prevent losing scan logs.',
          },
          {
            title: '3. Launch a safe local vulnerable web app (Docker)',
            command: 'docker run --rm -p 127.0.0.1:3001:3000 bkimminich/juice-shop',
            explanation: 'Binds OWASP Juice Shop strictly to localhost (127.0.0.1) so only your machine can access it.',
          },
        ],
      },
      {
        heading: 'Note-Taking & Productivity Tools',
        paragraphs: [
          'Memory fails under pressure — great documentation is your superpower. Use Obsidian, CherryTree, Joplin, or Notion to record every IP, open port, credential found, dead end tried, screenshot, and command output. Paired with VS Code, tmux (split terminals), and Firefox with FoxyProxy, you have a pro-grade workstation.',
        ],
      },
    ],
    defenseTakeaway: 'Bind local practice containers strictly to 127.0.0.1 rather than 0.0.0.0 so vulnerable lab apps are never exposed on shared Wi-Fi networks.',
    quiz: [
      {
        id: 'b3q1',
        question: 'Why should local vulnerable Docker apps be bound to 127.0.0.1 instead of 0.0.0.0?',
        options: ['It makes them run faster', 'It prevents other devices on your Wi-Fi from accessing the vulnerable app', 'It enables Wi-Fi monitor mode', 'It encrypts SQLite'],
        correctIndex: 1,
        explanation: 'Binding to 127.0.0.1 keeps the practice container strictly local to your own machine.',
      },
    ],
  },
  {
    id: 'beg-04-linux-cli',
    order: 4,
    level: 'Beginner',
    category: 'Core Skills',
    title: 'Linux Terminal, Files, Permissions & Log Triage',
    subtitle: 'Daily command-line fluency: dotfiles, pipes, grep, find, permissions, and shell scripts.',
    readMinutes: 8,
    toolsCovered: ['curl', 'ghidra-strings'],
    outcomes: [
      'Navigate nested directories and uncover hidden dotfiles effortlessly.',
      'Chain commands with pipes (`|`), `grep`, `sort`, `uniq`, and `find`.',
      'Read Unix permissions (`rwxr-xr-x`) and spot risky SUID/world-writable files.',
    ],
    blocks: [
      {
        heading: 'Navigating Filesystems Like a Pro',
        paragraphs: [
          'Most servers, containers, routers, and security tools live on Linux. Fluency means navigating without guessing, revealing hidden config files (dotfiles starting with `.`), and searching huge log trees in seconds.',
        ],
        examples: [
          {
            title: '1. List all files including hidden dotfiles with permissions',
            command: 'ls -la ~/lab_backup',
            explanation: 'Standard `ls` skips dotfiles like `.env`, `.ssh`, or `.bashrc` — always inspect with `-la`.',
            runnableInLab: true,
          },
          {
            title: '2. Filter noisy logs for high-signal clues',
            command: 'grep -iE "flag|error|admin|token" access.log | head -n 20',
            explanation: 'Case-insensitive regex search extracts key events immediately without scrolling thousands of lines.',
          },
          {
            title: '3. Locate interesting files recursively',
            command: 'find ~/workspace -name "*audit*" -o -name "*.cfg" 2>/dev/null',
            explanation: 'Redirects permission-denied errors to /dev/null so real hits stand out cleanly.',
          },
          {
            title: '4. Count top requesting IP addresses in an access log',
            command: 'awk \'{print $1}\' access.log | sort | uniq -c | sort -rn | head -n 10',
            explanation: 'Classic SOC and pentester pipeline for spotting automated scanners or traffic spikes.',
          },
        ],
      },
      {
        heading: 'Understanding Linux Permissions & SUID',
        paragraphs: [
          'Every file displays 10 characters like `-rwxr-xr--`: file type (`-` file, `d` directory), then Owner, Group, and Others (`r`=4 read, `w`=2 write, `x`=1 execute). A `755` script is readable/runnable by everyone but editable only by its owner. Seeing an `s` (`-rwsr-xr-x`) marks a SUID binary that runs with its owner’s privileges (often root) — always worth auditing.',
        ],
        callout: {
          tone: 'defense',
          title: 'Least-Privilege Tip',
          body: 'Store secrets in `.env` files with `chmod 600 .env` (owner read/write only) and never commit `.env` files to Git repositories.',
        },
      },
    ],
    defenseTakeaway: 'Routine permission audits (`find / -perm -4000`) and strict `chmod 600` rules on key/config files eliminate huge classes of accidental exposure.',
    quiz: [
      {
        id: 'b4q1',
        question: 'Which command reveals hidden dotfiles such as `.env.lab`?',
        options: ['ls', 'ls -la', 'pwd', 'whoami'],
        correctIndex: 1,
        explanation: 'The `-a` flag instructs `ls` to include filenames starting with a dot.',
      },
      {
        id: 'b4q2',
        question: 'What does `chmod 600 secret.env` grant?',
        options: ['Everyone can read and execute', 'Owner can read and write; group and others have no access', 'Root cannot read it', 'Everyone can write to it'],
        correctIndex: 1,
        explanation: '6 (4+2) for owner, 0 for group, 0 for others.',
      },
    ],
    relatedMissionId: 'm2-hidden-dotfiles',
  },
  {
    id: 'beg-05-networking',
    order: 5,
    level: 'Beginner',
    category: 'Core Skills',
    title: 'Networking Fundamentals: IPs, Subnets, DNS & Ports',
    subtitle: 'How packets travel across LANs, Wi-Fi, and the internet — plus the ports every hacker memorizes.',
    readMinutes: 8,
    toolsCovered: ['nmap', 'netcat-socat', 'wireshark-tshark'],
    outcomes: [
      'Read IPv4 CIDR notation like `10.10.14.0/24` comfortably.',
      'Explain the TCP 3-way handshake vs connectionless UDP.',
      'Recognize the top 15 ports and their security risks on sight.',
    ],
    blocks: [
      {
        heading: 'IPv4 Addresses & CIDR Notation',
        paragraphs: [
          'Every device communicating over IP has an address like `192.168.1.42` and a subnet mask expressed as CIDR (e.g., `/24`). Private ranges reserved for home/corporate LANs are `10.0.0.0/8`, `172.16.0.0/12`, and `192.168.0.0/16`. A `/24` holds 256 total addresses (254 usable hosts from `.1` to `.254`).',
        ],
      },
      {
        heading: 'TCP 3-Way Handshake vs UDP',
        paragraphs: [
          'TCP creates reliable ordered connections using `SYN → SYN-ACK → ACK`. That is why an Nmap SYN scan (`-sS`) sends only `SYN` and watches for `SYN-ACK` (open) or `RST` (closed)! UDP skips the handshake for speed (used by DNS, DHCP, VoIP, SNMP) and is slower to scan because closed/filtered ports may not reply.',
        ],
      },
      {
        heading: 'High-Value Ports Every Ethical Hacker Knows',
        bullets: [
          '21 (FTP): Often misconfigured with anonymous login or cleartext credentials.',
          '22 (SSH): Secure remote shell — check key auth vs weak passwords.',
          '23 (Telnet): Legacy unencrypted remote login — immediate high-severity finding.',
          '25 / 587 (SMTP): Email relay & user enumeration risks.',
          '53 (DNS): Name resolution, zone transfers (AXFR), internal topology clues.',
          '80 / 443 / 8080 / 8443 (HTTP/HTTPS): Web apps, REST APIs, admin consoles.',
          '139 / 445 (SMB): Windows/Samba file shares — prime internal enum target.',
          '161/udp (SNMP): Network device metadata — watch for default `public` community string.',
          '3306 (MySQL) / 5432 (PostgreSQL) / 6379 (Redis): Databases that should NEVER face the public internet.',
          '3389 (RDP): Windows Remote Desktop — enforce MFA & VPN.',
        ],
        examples: [
          {
            title: 'Check your local network interfaces & routes',
            command: 'ip addr && ip route',
            explanation: 'Confirms your LAN IP, VPN tunnel (`tun0`), and default gateway immediately.',
          },
          {
            title: 'Inspect DNS records with dig',
            command: 'dig +short A example.com && dig +short MX example.com',
            explanation: 'Maps domain IPv4 addresses and mail servers cleanly.',
          },
        ],
      },
    ],
    defenseTakeaway: 'Never expose internal databases (3306/5432/6379), SMB (445), or RDP (3389) directly to the public internet — place them behind VPN/Zero-Trust gateways.',
    quiz: [
      {
        id: 'b5q1',
        question: 'Which packet sequence establishes a TCP connection?',
        options: ['ACK → FIN → RST', 'SYN → SYN-ACK → ACK', 'GET → POST → OK', 'PING → PONG → ACK'],
        correctIndex: 1,
        explanation: 'The classic 3-way handshake synchronizes sequence numbers before sending data.',
      },
      {
        id: 'b5q2',
        question: 'How many total IPv4 addresses exist in a `/24` subnet?',
        options: ['24', '64', '256', '1024'],
        correctIndex: 2,
        explanation: '32 - 24 = 8 host bits; 2^8 = 256 total addresses (254 usable host IPs).',
      },
    ],
  },
  {
    id: 'beg-06-recon',
    order: 6,
    level: 'Beginner',
    category: 'Methodology',
    title: 'Passive & Active Reconnaissance Workflow',
    subtitle: 'Gathering public intelligence (OSINT) and running structured, low-noise Nmap scans.',
    readMinutes: 7,
    toolsCovered: ['nmap', 'searchsploit', 'curl'],
    outcomes: [
      'Separate passive OSINT (zero packets to target) from active scanning.',
      'Follow a repeatable 3-stage Nmap scanning strategy.',
      'Verify software versions safely with SearchSploit.',
    ],
    blocks: [
      {
        heading: 'Stage 1: Passive Recon (Zero Packets Sent to Target)',
        paragraphs: [
          'Before touching a target’s infrastructure directly, gather publicly indexed facts so your active scans are sharp and focused: DNS records, certificate transparency logs (`crt.sh`), public GitHub repos (accidental leaks), job postings (revealing tech stack), and Shodan/Censys indexed summaries.',
        ],
      },
      {
        heading: 'Stage 2: Structured Active Recon With Nmap',
        paragraphs: [
          'Instead of running one slow, giant scan, use a clean 3-step funnel:',
        ],
        examples: [
          {
            title: 'Step A — Fast sweep to map open ports',
            command: 'nmap -p- --min-rate 1000 -T4 -oN ports.txt 10.10.14.2',
            explanation: 'Finds ALL open TCP ports rapidly without waiting on heavy version scripts against closed ports.',
          },
          {
            title: 'Step B — Targeted deep scan on discovered ports only',
            command: 'nmap -sC -sV -p 22,80,8080 -oA target_detail 10.10.14.2',
            explanation: 'Collects exact versions, HTTP titles, TLS cert details, and safe NSE script checks cleanly.',
          },
          {
            title: 'Step C — Cross-check versions offline',
            command: 'searchsploit "nginx 1.18" && searchsploit "OpenSSH 8.2"',
            explanation: 'Identifies public advisories to investigate manually (always verify OS patch backports!).',
          },
        ],
      },
    ],
    defenseTakeaway: 'Minimize public metadata leakage (disable verbose version banners, monitor GitHub for leaked keys, audit exposed subdomains monthly).',
    quiz: [
      {
        id: 'b6q1',
        question: 'Which reconnaissance action is purely PASSIVE?',
        options: ['Running `nmap -sV` against target IPs', 'Checking Certificate Transparency logs for public subdomains', 'Fuzzing `/admin` with ffuf', 'Running `nikto`'],
        correctIndex: 1,
        explanation: 'Passive OSINT uses public third-party sources without sending packets to the target itself.',
      },
    ],
    relatedMissionId: 'm1-termux-recon',
  },
  {
    id: 'beg-07-web-basics',
    order: 7,
    level: 'Beginner',
    category: 'Web Security',
    title: 'Web Fundamentals & Your First Safe Web Audit',
    subtitle: 'HTTP requests, status codes, cookies, JWTs, security headers, and OWASP Top 10 overview.',
    readMinutes: 8,
    toolsCovered: ['curl', 'ffuf-gobuster', 'nikto'],
    outcomes: [
      'Read HTTP request/response headers and status codes effortlessly.',
      'Spot missing security headers and exposed files like `.git` or `robots.txt`.',
      'Explain the core OWASP Top 10 vulnerability classes in plain English.',
    ],
    blocks: [
      {
        heading: 'How Web Apps Actually Talk',
        paragraphs: [
          'Every click, login, and mobile API call is an HTTP message with a Method (`GET`, `POST`, `PUT`, `DELETE`), Path, Headers (`Host`, `Cookie`, `Authorization`), and optional Body (form or JSON). Servers reply with a status code (`200 OK`, `301/302 Redirect`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `500 Server Error`).',
        ],
        examples: [
          {
            title: '1. Inspect HTTP headers & security posture with curl',
            command: 'curl -I http://10.10.14.2/status',
            explanation: 'Check for `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, and leaked `Server`/`X-Powered-By` headers.',
            runnableInLab: true,
          },
          {
            title: '2. Check robots.txt & sitemap.xml first',
            command: 'curl -s http://10.10.14.2/robots.txt && curl -s http://10.10.14.2/sitemap.xml',
            explanation: 'Often reveals forgotten admin panels, staging paths, or API routes developers asked search engines to skip.',
          },
        ],
      },
      {
        heading: 'OWASP Top 10 Cheat Sheet (High-Level)',
        bullets: [
          'Broken Access Control (IDOR): Accessing another user’s invoice/profile just by changing an ID in the URL.',
          'Cryptographic Failures: Storing plaintext passwords, weak MD5 hashes, or serving logins over HTTP.',
          'Injection (SQLi / Command / SSTI): Untrusted input concatenated directly into database or shell queries.',
          'Security Misconfiguration: Exposed `.env`/`.git/`, default creds, verbose stack traces, missing headers.',
          'Vulnerable Components: Outdated frameworks/plugins with public unpatched CVEs.',
          'Identification & Auth Failures: Weak passwords, missing MFA, predictable session tokens.',
        ],
      },
    ],
    defenseTakeaway: 'Most web breaches stem from missing server-side access checks and unparameterized inputs — fix both at the framework layer with automated tests.',
    quiz: [
      {
        id: 'b7q1',
        question: 'What is an IDOR (Insecure Direct Object Reference)?',
        options: ['A slow DNS lookup', 'Changing a resource ID (e.g., `/api/invoice/102`) and reading another user’s data due to missing authorization', 'A Wi-Fi handshake capture', 'An outdated TLS cipher'],
        correctIndex: 1,
        explanation: 'Authentication proves who you are; authorization must still verify you own the requested record.',
      },
    ],
  },
];
