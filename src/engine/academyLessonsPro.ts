import type { AcademyLesson } from './academyTypes';

export const INTERMEDIATE_LESSONS: AcademyLesson[] = [
  {
    id: 'int-01-enum',
    order: 1,
    level: 'Intermediate',
    category: 'Network Assessment',
    title: 'Deep Service Enumeration: SMB, SNMP, DNS & FTP',
    subtitle: 'Turning raw Nmap port lists into a clear, prioritized vulnerability matrix.',
    readMinutes: 8,
    toolsCovered: ['nmap', 'enum4linux-smbclient', 'netcat-socat'],
    outcomes: [
      'Systematically enumerate every open TCP/UDP port discovered by Nmap.',
      'Spot anonymous shares, SNMP leaks, and SMTP/DNS misconfigurations.',
      'Build a repeatable port-to-playbook checklist.',
    ],
    blocks: [
      {
        heading: 'Enumeration Wins Assessments (Not Fancy Exploits)',
        paragraphs: [
          'Ask any experienced pentester why beginners miss flags or real-world bugs: it is almost always shallow enumeration. Every single open port deserves its own dedicated follow-up before touching an exploit framework.',
        ],
        examples: [
          {
            title: '1. Audit SMB anonymous/guest access',
            command: 'smbclient -L //10.10.14.12 -N && enum4linux-ng -A 10.10.14.12',
            explanation: 'Checks for exposed internal backups, HR configs, scripts, or password policy clues on port 445.',
          },
          {
            title: '2. Query SNMPv2c metadata (lab check)',
            command: 'snmpwalk -v2c -c public 10.10.14.12 1.3.6.1.2.1.1',
            explanation: 'Default community strings (`public`/`private`) can disclose installed software, routes, and internal usernames.',
          },
          {
            title: '3. Test DNS zone transfer (AXFR) on internal lab DNS',
            command: 'dig axfr @10.10.14.12 lab.local',
            explanation: 'A misconfigured DNS server may dump every single internal hostname and IP record in one request.',
          },
        ],
      },
      {
        heading: 'Turning Raw Output into an Attack Surface Matrix',
        bullets: [
          'Rank exposed services by impact: unauthenticated admin panels / SMB shares / DBs FIRST.',
          'Cross-reference usernames, hostnames, and version banners across services (credential reuse is huge in labs and real audits).',
          'Log every dead end so you never waste time scanning the same port twice.',
        ],
      },
    ],
    defenseTakeaway: 'Disable anonymous SMB/FTP, restrict DNS AXFR to secondary servers only, migrate SNMP to v3 with auth/encryption, and alert on enumeration bursts.',
    quiz: [
      {
        id: 'i1q1',
        question: 'Which DNS misconfiguration lets a requester dump an entire zone’s internal records?',
        options: ['HTTPS redirect', 'Unrestricted AXFR (zone transfer)', 'SPF record', 'TTL caching'],
        correctIndex: 1,
        explanation: 'AXFR should be restricted exclusively to authorized secondary DNS servers.',
      },
    ],
  },
  {
    id: 'int-02-vuln-research',
    order: 2,
    level: 'Intermediate',
    category: 'Exploit Research',
    title: 'Vulnerability Analysis, CVEs, CVSS & Safe PoCs',
    subtitle: 'Validating real risk vs false positives using SearchSploit and Metasploit check mode.',
    readMinutes: 7,
    toolsCovered: ['searchsploit', 'metasploit', 'nmap'],
    outcomes: [
      'Interpret CVE advisories and CVSS v3/v4 severity vectors accurately.',
      'Account for Linux distro security backports to avoid false positives.',
      'Use Metasploit’s non-destructive `check` command safely.',
    ],
    blocks: [
      {
        heading: 'Version Strings Can Lie (Distro Backports)',
        paragraphs: [
          'Automated vulnerability scanners often panic when they see `OpenSSH 8.2p1` or `Apache 2.4.41`. However, Ubuntu, Debian, and Red Hat regularly backport security patches WITHOUT changing the base upstream version string! Always inspect the exact package suffix (`8.2p1-4ubuntu0.9`) or run non-destructive checks before reporting a Critical CVE.',
        ],
        examples: [
          {
            title: '1. Research advisories offline with SearchSploit',
            command: 'searchsploit --cve 2021-41773 && searchsploit -x 50383',
            explanation: 'Inspects the exact vulnerable endpoint and prerequisites before ever testing it.',
          },
          {
            title: '2. Safe validation inside Metasploit',
            command: 'use auxiliary/scanner/http/apache_normalize_path && set RHOSTS 10.10.14.20 && run',
            explanation: 'Non-destructive auxiliary checks confirm real exposure without crashing production daemons.',
          },
        ],
      },
      {
        heading: 'How Professionals Prioritize Findings',
        bullets: [
          'Exposure: Is it internet-facing or buried behind VPN & MFA?',
          'Exploitability: Does a reliable public exploit exist (check CISA KEV catalog)?',
          'Business Impact: Could it leak PII, halt revenue, or grant Domain Admin?',
        ],
      },
    ],
    defenseTakeaway: 'Combine automated CVE scanning with manual validation and CISA KEV prioritization so engineering teams fix genuinely exploitable risks first.',
    quiz: [
      {
        id: 'i2q1',
        question: 'Why might an Nmap banner match a CVE even when the server is actually safe?',
        options: ['Nmap always guesses wrong', 'Linux distributions backport security patches without changing the base version banner', 'TCP encrypts the version', 'Firewalls upgrade OpenSSH'],
        correctIndex: 1,
        explanation: 'Always check distro package revision numbers and perform safe non-destructive verification.',
      },
    ],
  },
  {
    id: 'int-03-web-exploit',
    order: 3,
    level: 'Intermediate',
    category: 'Web Security',
    title: 'Web App Auditing: SQLi, XSS, SSRF, IDOR & APIs',
    subtitle: 'Hands-on workflows pairing Burp Suite, ffuf, curl, and sqlmap on authorized apps.',
    readMinutes: 9,
    toolsCovered: ['burpsuite', 'sqlmap', 'ffuf-gobuster', 'curl'],
    outcomes: [
      'Spot and safely prove SQL Injection, Reflected/Stored XSS, and SSRF.',
      'Audit REST/JSON APIs for broken object-level authorization (IDOR).',
      'Fuzz hidden endpoints and virtual hosts accurately with ffuf.',
    ],
    blocks: [
      {
        heading: 'Systematic Web Audit Playbook',
        paragraphs: [
          'Walk through the app like a normal user FIRST while routing traffic through Burp Suite. Create two separate test accounts (User A and User B) so you can compare permissions on every single state-changing and data-returning request.',
        ],
        examples: [
          {
            title: '1. Find hidden API endpoints & backup files',
            command: 'ffuf -u http://10.10.14.3/api/FUZZ -w api-endpoints.txt -mc 200,201,401,403',
            explanation: 'Including 401/403 catches real authenticated routes worth inspecting later.',
          },
          {
            title: '2. Safe manual SQLi probe check with curl',
            command: 'curl -s "http://10.10.14.3/item?id=1%27" | grep -iE "sql|syntax|mysql|postgres"',
            explanation: 'Checks for raw database error leaks caused by unparameterized string concatenation.',
          },
          {
            title: '3. Verify SQLi minimally with sqlmap (authorized lab)',
            command: 'sqlmap -u "http://10.10.14.3/item?id=1" --batch --banner',
            explanation: 'Proves vulnerability with minimal impact (DB banner only) — stop here for professional PoCs!',
          },
        ],
      },
      {
        heading: 'High-Impact Modern Bugs to Watch For',
        bullets: [
          'IDOR / BOLA: Swap `user_id` or `order_id` between User A and User B in Burp Repeater.',
          'XSS (Cross-Site Scripting): Test harmless markers like `<script>console.log(1)</script>` or `"><u>test</u>` to see if output is escaped properly.',
          'SSRF (Server-Side Request Forgery): Watch webhook/avatar-fetch URLs that might reach internal `127.0.0.1` or cloud metadata.',
          'Mass Assignment: Adding `"role":"admin"` or `"isVerified":true` in JSON profile update payloads.',
        ],
      },
    ],
    defenseTakeaway: 'Use parameterized queries, strict output encoding (React/framework defaults), server-side ownership checks, URL allowlists for outbound fetches, and DTO field allowlists.',
    quiz: [
      {
        id: 'i3q1',
        question: 'What is the single strongest defense against SQL injection?',
        options: ['Hiding the URL behind Base64', 'Using parameterized prepared statements / ORM bindings', 'Disabling HTTPS', 'Removing CSS'],
        correctIndex: 1,
        explanation: 'Parameterized queries strictly separate code (SQL syntax) from untrusted data values.',
      },
    ],
    relatedMissionId: 'm5-sqli-audit',
  },
  {
    id: 'int-04-wireless-iot',
    order: 4,
    level: 'Intermediate',
    category: 'Wireless & IoT',
    title: 'Wireless, BLE & Smart-Home IoT Security Auditing',
    subtitle: 'Wi-Fi WPA2/WPA3, Rogue AP risks, Bluetooth Low Energy, and smart-home pivot paths.',
    readMinutes: 8,
    toolsCovered: ['aircrack-ng', 'wireshark-tshark', 'nmap'],
    outcomes: [
      'Explain how WPA2 4-way handshakes work and why WPA3-SAE is stronger.',
      'Identify common Bluetooth Low Energy (BLE) and IoT risks in home networks.',
      'Audit smart lights, fridges, TVs, cameras, and robot vacuums as LAN entry points.',
    ],
    blocks: [
      {
        heading: '802.11 Wi-Fi Security Auditing',
        paragraphs: [
          'WPA2-PSK protects traffic using a 4-way handshake derived from the Wi-Fi passphrase. If an auditor captures that handshake on an authorized lab network, they can test passphrase strength completely offline using `aircrack-ng` or `hashcat -m 22000`. WPA3-SAE replaces the vulnerable handshake exchange with Dragonfly authentication, resisting offline dictionary guessing.',
        ],
        examples: [
          {
            title: '1. Observe lab AP encryption & channel (aircrack-ng)',
            command: 'sudo airodump-ng -c 6 --bssid AA:BB:CC:11:22:33 -w ~/captures/home_lab wlan1mon',
            explanation: 'Targets exclusively your owned lab access point on its exact channel.',
          },
          {
            title: '2. Test lab handshake passphrase resilience offline',
            command: 'aircrack-ng -w rockyou.txt -b AA:BB:CC:11:22:33 ~/captures/home_lab-01.cap',
            explanation: 'Demonstrates why weak 8-character passwords fail immediately compared to 18-character passphrases.',
          },
        ],
      },
      {
        heading: 'Smart-Home IoT Entry Points (Practice in RootShell City!)',
        bullets: [
          'Smart Lights & Plugs: Default local HTTP/MQTT control APIs without auth or outdated firmware.',
          'Smart TVs & Streaming Sticks: Exposed ADB debug port (5555), DIAL/UPnP APIs, unencrypted casting.',
          'Robot Vacuums & IP Cameras: Default RTSP streams (554), hardcoded vendor credentials, local web panels.',
          'Smart Fridges & Washers: Unsegmented flat Wi-Fi allowing lateral discovery of home laptops & NAS drives.',
        ],
        callout: {
          tone: 'defense',
          title: 'Home & Office IoT Architecture Rule',
          body: 'Place EVERY IoT device on a separate Guest/IoT VLAN with client isolation enabled so a compromised smart bulb can never scan your workstation or NAS.',
        },
      },
    ],
    defenseTakeaway: 'Upgrade to WPA3-SAE + PMF (802.11w), isolate IoT devices onto a dedicated VLAN, disable UPnP/remote management, and patch firmware regularly.',
    quiz: [
      {
        id: 'i4q1',
        question: 'Which network architecture change best limits damage if a smart TV or robot vacuum is compromised?',
        options: ['Giving it a static public IP', 'Placing IoT devices on an isolated VLAN/guest network separated from laptops & NAS', 'Disabling Wi-Fi encryption', 'Turning on Telnet'],
        correctIndex: 1,
        explanation: 'Segmentation prevents compromised IoT devices from pivoting to trusted devices on your LAN.',
      },
    ],
    relatedMissionId: 'm7-wpa2-handshake',
  },
  {
    id: 'int-05-passwords-crypto',
    order: 5,
    level: 'Intermediate',
    category: 'Password & Crypto',
    title: 'Password Auditing, Hashing & Practical Cryptography',
    subtitle: 'Hashing vs encryption, salts, offline GPU cracking (`hashcat` / `john`), and safe online sprays (`hydra`).',
    readMinutes: 7,
    toolsCovered: ['john', 'hashcat', 'hydra', 'openssl'],
    outcomes: [
      'Distinguish encoding (Base64), hashing (SHA-256/bcrypt), and encryption (AES/RSA).',
      'Audit weak passwords efficiently using rule-based dictionary attacks.',
      'Explain why password spraying beats aggressive brute-forcing in real audits.',
    ],
    blocks: [
      {
        heading: 'Encoding ≠ Hashing ≠ Encryption',
        paragraphs: [
          'Beginners frequently mix these up. Base64 (`echo aGVsbG8= | base64 -d`) is reversible encoding — ZERO security! Hashing (SHA-256, bcrypt, Argon2id) is one-way verification used for passwords and integrity. Encryption (AES-256-GCM, ChaCha20) protects confidentiality using a secret key.',
        ],
        examples: [
          {
            title: '1. Audit an encrypted ZIP backup with John the Ripper',
            command: 'zip2john lab_backup.zip > zip.hash && john --wordlist=rockyou.txt --rules zip.hash',
            explanation: 'Shows how weak archive passwords fall fast even without knowing the plaintext length.',
          },
          {
            title: '2. Run rule-based NTLM audit on a lab hash with Hashcat',
            command: 'hashcat -m 1000 -a 0 ntlm.txt rockyou.txt -r rules/best64.rule',
            explanation: 'GPU rules simulate real human habits (capital first letter, `!` or `2025` appended).',
          },
          {
            title: '3. Gentle online check with Hydra (lockout-safe)',
            command: 'hydra -l testuser -P short_list.txt -t 4 -f ssh://10.10.14.5',
            explanation: 'Caps concurrency (`-t 4`) and halts immediately on first match (`-f`).',
          },
        ],
      },
    ],
    defenseTakeaway: 'Never store plaintext or raw MD5/SHA-1 passwords. Enforce Argon2id/bcrypt with unique per-user salts, password managers, breached-list blocking, and MFA.',
    quiz: [
      {
        id: 'i5q1',
        question: 'Which statement about Base64 is TRUE?',
        options: ['It is military-grade encryption', 'It is reversible encoding that provides zero confidentiality', 'It is a salted password hash', 'It requires an RSA key'],
        correctIndex: 1,
        explanation: 'Anyone can decode Base64 instantly without a key.',
      },
    ],
  },
  {
    id: 'int-06-shells-post',
    order: 6,
    level: 'Intermediate',
    category: 'Post-Exploitation',
    title: 'Shells, Listeners & Clean Post-Exploitation Hygiene',
    subtitle: 'Bind vs reverse shells, upgrading interactive TTYs, and leaving zero mess behind.',
    readMinutes: 7,
    toolsCovered: ['netcat-socat', 'metasploit'],
    outcomes: [
      'Differentiate bind shells and reverse shells (and why firewalls favor reverse).',
      'Upgrade a raw lab shell to a full interactive terminal safely.',
      'Maintain an exact cleanup log during every authorized assessment.',
    ],
    blocks: [
      {
        heading: 'Bind Shells vs Reverse Shells',
        paragraphs: [
          'In a bind shell, the target opens a listening port and waits for you to connect — usually blocked by inbound firewalls. In a reverse shell, the authorized test target initiates an outbound connection back to your listener (`nc -lvnp 9001` or Metasploit `multi/handler`). This is why defensive egress firewall rules matter so much!',
        ],
        examples: [
          {
            title: '1. Start a clean numeric listener in your lab',
            command: 'nc -lvnp 9001',
            explanation: 'Always pass `-n` to prevent slow DNS lookups and `-v` to confirm incoming lab connections.',
          },
          {
            title: '2. Upgrade a dumb shell to a proper interactive TTY (Python)',
            command: 'python3 -c "import pty; pty.spawn(\'/bin/bash\')"',
            explanation: 'Restores command prompts, `su`/`sudo` password input, and clean navigation inside Linux lab sessions.',
          },
        ],
      },
      {
        heading: 'Professional Cleanup Discipline',
        paragraphs: [
          'Log EVERY single test account, temporary script, `/tmp` upload, or config change created during an assessment. Removing artifacts cleanly and verifying hashes at closeout separates seasoned consultants from amateurs.',
        ],
      },
    ],
    defenseTakeaway: 'Restrict outbound egress traffic strictly to approved destinations (default-deny egress), and monitor unexpected shell processes spawned by web or DB services.',
    quiz: [
      {
        id: 'i6q1',
        question: 'Why are reverse connections more common than bind shells in assessments?',
        options: ['Inbound firewalls usually block new listening ports while outbound traffic is often less restricted', 'Reverse shells do not use IP addresses', 'Bind shells only work on Windows', 'Reverse shells bypass encryption'],
        correctIndex: 0,
        explanation: 'Default-deny inbound + permissive outbound firewall rules allow outbound callbacks easily.',
      },
    ],
  },
  {
    id: 'int-07-privesc',
    order: 7,
    level: 'Intermediate',
    category: 'Privilege Escalation',
    title: 'Linux & Windows Privilege Escalation Essentials',
    subtitle: 'Auditing sudo rules, SUID binaries, cron jobs, services, tokens, and automated triage.',
    readMinutes: 9,
    toolsCovered: ['linpeas-winpeas', 'ghidra-strings'],
    outcomes: [
      'Spot classic Linux escalation paths manually (`sudo -l`, SUID, cron, writable PATH).',
      'Spot classic Windows misconfigs (unquoted service paths, weak service ACLs, tokens).',
      'Run LinPEAS/WinPEAS efficiently and save output for offline analysis.',
    ],
    blocks: [
      {
        heading: 'Manual Linux Triage Checklist First',
        paragraphs: [
          'Run quick high-signal checks before reaching for automated scripts — half the time the misconfiguration jumps straight off the screen!',
        ],
        examples: [
          {
            title: '1. Inspect identity, groups, sudo rules, and cron',
            command: 'id && sudo -l && ls -la /etc/cron* && cat /etc/crontab',
            explanation: 'Checks for unexpected `docker`/`lxd`/`adm` groups, risky NOPASSWD sudo entries, and writable scheduled scripts.',
          },
          {
            title: '2. Hunt unusual SUID binaries',
            command: 'find / -perm -4000 -type f 2>/dev/null',
            explanation: 'Compare discovered binaries against standard OS defaults (and cross-check GTFOBins conceptually).',
          },
          {
            title: '3. Run structured automated audit (saved to file)',
            command: './linpeas.sh -s | tee /tmp/linpeas_out.txt',
            explanation: 'Highlights misconfigurations, leaked secrets in env/logs, and writable service units cleanly.',
          },
        ],
      },
      {
        heading: 'Windows Privilege Escalation Quick Concepts',
        bullets: [
          'Unquoted Service Paths: Spaces in service binary paths without quotes can let writable parent directories hijack execution.',
          'Weak Service Permissions: Low-privilege accounts allowed to modify a SYSTEM service binary path.',
          'SeImpersonatePrivilege: Service accounts (like IIS/SQL) holding impersonation rights require careful isolation.',
          'Stored Credentials: Saved registry/env secrets, unattended install XMLs, and PowerShell history files.',
        ],
      },
    ],
    defenseTakeaway: 'Follow strict least privilege, remove unnecessary sudo NOPASSWD rules and SUID bits, quote all Windows service paths, and restrict service ACLs.',
    quiz: [
      {
        id: 'i7q1',
        question: 'Which Linux command lists commands your current user is allowed to run via `sudo`?',
        options: ['ls -la /root', 'sudo -l', 'whoami -a', 'ps aux'],
        correctIndex: 1,
        explanation: '`sudo -l` prints the effective sudoers privileges granted to your account.',
      },
    ],
    relatedMissionId: 'm8-privesc-root',
  },
];

export const ADVANCED_LESSONS: AcademyLesson[] = [
  {
    id: 'adv-01-active-directory',
    order: 1,
    level: 'Advanced',
    category: 'Enterprise Red Team',
    title: 'Active Directory & Enterprise Attack Paths',
    subtitle: 'Kerberos, NTLM, LDAP, BloodHound graphs, delegation flaws, and Tier-0 hardening.',
    readMinutes: 10,
    toolsCovered: ['impacket-bloodhound', 'hashcat', 'responder'],
    outcomes: [
      'Trace how BloodHound exposes hidden privilege paths to Domain Admins.',
      'Explain Kerberoasting, AS-REP Roasting, and constrained delegation risks.',
      'Recommend practical Active Directory Tier-0 hardening defenses.',
    ],
    blocks: [
      {
        heading: 'Think in Graphs, Not Single Bugs',
        paragraphs: [
          'Modern corporate breaches rarely jump straight to Domain Admin through a single server exploit. Instead, attackers chain small everyday misconfigurations across users, groups, ACLs (`GenericWrite`, `WriteDacl`), and active sessions. BloodHound maps those relationships visually so both red and blue teams can break the shortest paths.',
        ],
        examples: [
          {
            title: '1. Map AD attack paths in an authorized lab',
            command: 'bloodhound-python -u auditor -p <labpass> -d corp.lab -ns 10.10.20.10 -c All',
            explanation: 'Collects domain ACLs, groups, and computer trusts for graph analysis.',
          },
          {
            title: '2. Audit weak service-account SPN exposure',
            command: 'impacket-GetUserSPNs corp.lab/auditor -dc-ip 10.10.20.10',
            explanation: 'Identifies human-passworded SPN accounts vulnerable to offline Kerberoasting analysis.',
          },
        ],
      },
      {
        heading: 'Essential AD Hardening Blueprint',
        bullets: [
          'Replace user-managed service accounts with gMSAs (automated 120-character rotating passwords).',
          'Enforce Tier-0 separation: Domain Admins never sign into everyday laptops or web servers.',
          'Disable LLMNR/NBT-NS, require SMB/LDAP signing, and enable Extended Protection for Authentication.',
          'Run BloodHound defensively every quarter to prune unnecessary ACL edges.',
        ],
      },
    ],
    defenseTakeaway: 'Eliminating excessive ACL delegations and switching to gMSAs breaks the vast majority of enterprise AD lateral-movement chains.',
    quiz: [
      {
        id: 'a1q1',
        question: 'What is the cleanest long-term fix for Kerberoastable service accounts?',
        options: ['Renaming the domain', 'Migrating to gMSAs with long automatically rotated passwords', 'Disabling DNS', 'Enabling SMBv1'],
        correctIndex: 1,
        explanation: 'gMSAs use high-entropy rotated passwords that resist offline cracking completely.',
      },
    ],
  },
  {
    id: 'adv-02-pivoting',
    order: 2,
    level: 'Advanced',
    category: 'Enterprise Red Team',
    title: 'Pivoting, Tunneling & Multi-Subnet Lateral Movement',
    subtitle: 'SSH local/dynamic forwarding, Chisel SOCKS5 proxies, and navigating segmented labs.',
    readMinutes: 8,
    toolsCovered: ['ssh-chisel', 'netcat-socat', 'nmap'],
    outcomes: [
      'Choose correctly between SSH `-L`, `-R`, and `-D` tunnels.',
      'Route TCP tools safely through a SOCKS5 proxy inside segmented training labs.',
      'Understand why segmentation slows real-world attackers dramatically.',
    ],
    blocks: [
      {
        heading: 'Reaching Isolated Internal Subnets Safely',
        paragraphs: [
          'Real enterprise networks segment web servers (DMZ) away from internal databases and management consoles. During authorized assessments, you may pivot through a dual-homed jump box to test whether segmentation policies actually block unintended internal paths.',
        ],
        examples: [
          {
            title: '1. Local forward a single loopback-only service',
            command: 'ssh -N -L 8080:127.0.0.1:8080 operator@10.10.14.2',
            explanation: 'Opens localhost:8080 on your workstation routed securely through SSH to the remote loopback app.',
          },
          {
            title: '2. Dynamic SOCKS5 pivot for multi-host TCP checks',
            command: 'ssh -N -D 1080 operator@10.10.14.2 && proxychains4 nmap -sT -Pn -p 22,80,445 172.16.10.5',
            explanation: 'Remember: SOCKS handles TCP only — always pass `-sT -Pn` to Nmap over proxychains.',
          },
        ],
      },
    ],
    defenseTakeaway: 'Restrict SSH TCP forwarding (`AllowTcpForwarding no`) on jump hosts, enforce micro-segmentation, and alert on anomalous east-west traffic between DMZ and internal zones.',
    quiz: [
      {
        id: 'a2q1',
        question: 'Why must Nmap use `-sT -Pn` when routed through a standard SOCKS5 proxy?',
        options: ['SOCKS5 proxies only relay TCP connections, not raw SYN or ICMP packets', 'ICMP is faster over SOCKS5', 'It bypasses passwords', 'UDP is encrypted automatically'],
        correctIndex: 0,
        explanation: 'Full TCP connect scans (`-sT`) with host-discovery disabled (`-Pn`) work reliably through TCP proxies.',
      },
    ],
  },
  {
    id: 'adv-03-re-bin',
    order: 3,
    level: 'Advanced',
    category: 'Reverse Engineering',
    title: 'Binary Analysis, Reverse Engineering & Memory Mitigations',
    subtitle: 'Static decompilation with Ghidra, ELF/PE inspection, fuzzing basics, and ASLR/DEP.',
    readMinutes: 9,
    toolsCovered: ['ghidra-strings', 'volatility'],
    outcomes: [
      'Triage compiled binaries safely inside isolated offline VMs.',
      'Explain stack layout, buffer overflows conceptually, and modern compiler defenses.',
      'Read basic decompiled logic in Ghidra to audit firmware and crackmes.',
    ],
    blocks: [
      {
        heading: 'Safe Static Triage Before Ever Running Unknown Code',
        paragraphs: [
          'Always begin reverse engineering with static tools inside a snapshotted, offline VM. Check file type, architecture, libraries, symbols, and embedded strings before spending time inside a full decompiler.',
        ],
        examples: [
          {
            title: '1. Inspect binary metadata & hardening flags',
            command: 'file target_bin && readelf -h target_bin && strings -n 6 target_bin | head -n 40',
            explanation: 'Confirms architecture (x86_64/ARM64), dynamic links, and readable strings immediately.',
          },
        ],
      },
      {
        heading: 'Modern Exploit Mitigations Every Engineer Should Know',
        bullets: [
          'NX / DEP (Non-Executable Stack): Prevents executing shellcode injected directly into data/stack regions.',
          'ASLR (Address Space Layout Randomization): Randomizes memory addresses on every launch.',
          'Stack Canaries: Secret guard values checked before function returns to catch stack overwrites.',
          'PIE & RELRO: Randomize executable base addresses and protect GOT/symbol tables from tampering.',
        ],
      },
    ],
    defenseTakeaway: 'Write new systems code in memory-safe languages (Rust, Go, managed runtimes) where possible, and compile C/C++ with `-fstack-protector-strong -D_FORTIFY_SOURCE=2 -pie -fPIE`.',
    quiz: [
      {
        id: 'a3q1',
        question: 'Which mitigation randomizes memory layout locations on every process startup?',
        options: ['Base64', 'ASLR', 'ICMP', 'DNSSEC'],
        correctIndex: 1,
        explanation: 'Address Space Layout Randomization makes hardcoded jump targets unreliable.',
      },
    ],
  },
  {
    id: 'adv-04-cloud-devsecops',
    order: 4,
    level: 'Advanced',
    category: 'Cloud & DevSecOps',
    title: 'Cloud, Container & CI/CD Security Architecture',
    subtitle: 'IAM least privilege, metadata SSRF defenses, Docker/K8s boundaries, and secret hygiene.',
    readMinutes: 8,
    toolsCovered: ['curl', 'openssl'],
    outcomes: [
      'Audit cloud IAM roles for overly broad wildcards and cross-account trust risks.',
      'Spot container misconfigurations (privileged mode, mounted Docker sockets).',
      'Integrate automated secret scanning & SAST checks inside CI pipelines.',
    ],
    blocks: [
      {
        heading: 'Cloud Security Begins With Identity (IAM)',
        paragraphs: [
          'In AWS, GCP, and Azure, identity is the perimeter. Most cloud breaches trace back to publicly accessible storage buckets, leaked long-lived API keys, SSRF against legacy instance metadata (IMDSv1), or overly permissive wildcard policies (`*:*`).',
        ],
        bullets: [
          'Enforce IMDSv2 (session-token required) to neutralize simple SSRF metadata theft.',
          'Never mount `/var/run/docker.sock` inside untrusted web containers (grants host-root equivalence!).',
          'Run containers as non-root users (`USER app`) with read-only root filesystems where possible.',
          'Block secrets before merge with pre-commit hooks (`gitleaks` / `trufflehog`).',
        ],
      },
      {
        heading: 'Quick Container Hygiene Self-Audit',
        examples: [
          {
            title: 'Check if running container enforces non-root & minimal capabilities',
            command: 'id && grep CapEff /proc/self/status',
            explanation: 'Spotting `uid=0` or full capabilities (`000001ffffffffff`) inside an app container signals an urgent hardening gap.',
          },
        ],
      },
    ],
    defenseTakeaway: 'Shift left with short-lived OIDC workload identities, automated IaC scanning (Checkov/Trivy), non-root minimal container images, and private object storage.',
    quiz: [
      {
        id: 'a4q1',
        question: 'Why is mounting `/var/run/docker.sock` inside an internet-facing web container risky?',
        options: ['It slows down CSS', 'Controlling the Docker daemon grants effective root control over the host machine', 'It disables DNS', 'It removes TLS'],
        correctIndex: 1,
        explanation: 'Any process with Docker socket access can launch a privileged container mounting the host filesystem.',
      },
    ],
  },
  {
    id: 'adv-05-mobile',
    order: 5,
    level: 'Advanced',
    category: 'Mobile Security',
    title: 'Android & Mobile App Security (OWASP MASVS)',
    subtitle: 'APK anatomy, exported components, secret scanning, and HTTPS/certificate pinning concepts.',
    readMinutes: 8,
    toolsCovered: ['jadx-apktool', 'burpsuite'],
    outcomes: [
      'Unpack and inspect owned Android APKs using `apktool` and `jadx`.',
      'Spot insecure exported activities/providers, WebViews, and cleartext HTTP URLs.',
      'Apply OWASP MASVS hardening rules to your own Android apps.',
    ],
    blocks: [
      {
        heading: 'Inside Every Android APK',
        paragraphs: [
          'An APK is simply a signed ZIP archive containing `AndroidManifest.xml`, compiled DEX bytecode, resources (`strings.xml`), and native `.so` libraries. Never assume compiled mobile apps hide backend API keys — attackers decompile them in seconds with `jadx`.',
        ],
        examples: [
          {
            title: '1. Audit manifest exports & backup flags',
            command: 'apktool d my_lab.apk -o out && grep -E "exported=\"true\"|allowBackup=\"true\"|usesCleartextTraffic" out/AndroidManifest.xml',
            explanation: 'Flags unintended external entry points, extractable backups, and unencrypted HTTP permissions.',
          },
          {
            title: '2. Decompile DEX bytecode to inspect API calls',
            command: 'jadx -d src_out my_lab.apk && grep -rnE "http://|API_KEY|SECRET" src_out/sources/',
            explanation: 'Confirms no private secrets or insecure endpoints shipped inside the client bundle.',
          },
        ],
      },
    ],
    defenseTakeaway: 'Keep private API secrets strictly on your backend proxy server, disable cleartext traffic, explicitly set `android:exported="false"`, and store sensitive tokens in Android Keystore.',
    quiz: [
      {
        id: 'a5q1',
        question: 'Where should private backend API keys for a mobile app ALWAYS live?',
        options: ['Inside `res/values/strings.xml`', 'In `BuildConfig.java`', 'On a secured backend server proxy (never inside the APK)', 'In a commented JSON file'],
        correctIndex: 2,
        explanation: 'Anything bundled inside a client APK can be recovered easily via static analysis.',
      },
    ],
  },
  {
    id: 'adv-06-dfir-purple',
    order: 6,
    level: 'Advanced',
    category: 'DFIR & Purple Team',
    title: 'Packet Forensics, Memory Triage & Purple Teaming',
    subtitle: 'Investigating incidents with TShark & Volatility 3, and mapping coverage to MITRE ATT&CK.',
    readMinutes: 9,
    toolsCovered: ['wireshark-tshark', 'volatility', 'tcpdump'],
    outcomes: [
      'Correlate network PCAP clues with host RAM process trees.',
      'Explain the Purple Team feedback loop (Simulate → Detect → Tune → Retest).',
      'Map observed TTPs cleanly to MITRE ATT&CK tactics.',
    ],
    blocks: [
      {
        heading: 'Thinking Like Both Attacker & Incident Responder',
        paragraphs: [
          'The highest-paid offensive engineers deeply understand detection. Running a lab technique is only half the exercise — inspecting what Windows Event ID, Linux `auditd` rule, or Suricata/TShark alert fired makes you vastly better at real-world security.',
        ],
        examples: [
          {
            title: '1. Review suspicious process lineage from a memory image',
            command: 'vol -f incident_lab.raw windows.pstree',
            explanation: 'Unexpected child processes (e.g., Office app spawning PowerShell/cmd) are classic compromise indicators.',
          },
          {
            title: '2. Extract anomalous HTTP User-Agents from PCAP',
            command: 'tshark -r traffic.pcap -Y "http.request" -T fields -e http.user_agent | sort | uniq -c | sort -rn',
            explanation: 'Immediately surfaces automated scanners and unusual scripted HTTP clients.',
          },
        ],
      },
    ],
    defenseTakeaway: 'Log structured telemetry (process command lines, DNS, auth events, outbound TLS), validate alerts through scheduled purple-team drills, and hash-verify incident evidence.',
    quiz: [
      {
        id: 'a6q1',
        question: 'What defines a Purple Team engagement?',
        options: ['No rules or authorization', 'Collaborative offensive + defensive exercises focused on testing and improving real detection alerts', 'Hardware soldering only', 'Deleting SIEM logs'],
        correctIndex: 1,
        explanation: 'Purple teaming tightly pairs red-team simulation with blue-team detection engineering.',
      },
    ],
  },
  {
    id: 'adv-07-reporting-career',
    order: 7,
    level: 'Advanced',
    category: 'Career & Leadership',
    title: 'Reporting, Certifications & Launching Your Career',
    subtitle: 'Writing executive-ready pentest reports, building a standout portfolio, and cert roadmap.',
    readMinutes: 8,
    toolsCovered: ['nmap', 'burpsuite', 'metasploit'],
    outcomes: [
      'Structure a crisp, actionable penetration test report from executive summary to PoC.',
      'Build an impressive ethical hacking portfolio without leaking private data.',
      'Choose the right certifications for each stage of your career.',
    ],
    blocks: [
      {
        heading: 'The Report IS the Product Clients Pay For',
        paragraphs: [
          'A brilliant finding written sloppily gets ignored; a clear, reproducible report with business impact and concrete fixes gets budgets approved and wins repeat contracts. Every finding should include:',
        ],
        bullets: [
          'Title & Severity (CVSS + plain-English risk rationale).',
          'Affected Assets (exact IP, URL, endpoint, or parameter).',
          'Business Impact (what happens if ignored — data loss, downtime, takeover).',
          'Step-by-Step Reproduction (clean screenshots + copy-paste curl/commands using test accounts).',
          'Concrete Remediation (exact code/config fix + verification retest guidance).',
        ],
      },
      {
        heading: 'Proven Certification Roadmap',
        bullets: [
          'Entry Level: CompTIA Security+, eJPT (INE), Google Cybersecurity Certificate.',
          'Hands-On Practitioner: PNPT (TCM Security), CPTS (Hack The Box), BTL1 (Blue Team Level 1).',
          'Industry Benchmark Offensive: OSCP (OffSec), CRTO (Red Team Ops), Burp Suite Certified Practitioner (BSCP).',
          'Leadership / Architecture: CISSP, CISM, Cloud Security certs (AWS/GCP Security Specialty).',
        ],
      },
      {
        heading: 'Portfolio Ideas That Actually Get Interviews',
        bullets: [
          'Publish clean writeups of retired/legal labs explaining your methodology AND how to fix each flaw.',
          'Build small open-source security scripts (Python log parser, header auditor, CIDR scanner helper).',
          'Contribute defensive detection rules (Sigma/YARA) or fix security bugs in open-source projects.',
        ],
      },
    ],
    defenseTakeaway: 'Clear communication, ethical integrity, and actionable remediation guidance are what turn technical skill into a long, respected cybersecurity career.',
    quiz: [
      {
        id: 'a7q1',
        question: 'Which deliverable ultimately defines the value of a professional penetration test?',
        options: ['The loudest Nmap scan', 'A clear, reproducible report pairing business impact with actionable remediation steps', 'Number of terminal windows open', 'Largest wordlist file'],
        correctIndex: 1,
        explanation: 'Decision makers and engineers rely on concise, accurate reporting to actually fix risk.',
      },
    ],
  },
];
