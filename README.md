# RootShell: NetHunter (Beta) — Complete Guide, Reference & Printable Workbook

> **Interactive Android Termux & Rootless Kali NetHunter Ethical Hacking Lab**  
> **188 Hands-On Challenges · 27 Structured Lessons · 37 Tool Field Manuals · 43 Simulated Packages · 440-Device Open-World City Grid**

*Use this README both as complete technical documentation and—when printed (A4 / US Letter, portrait)—as a hands-on **training workbook & personal reference binder** with dedicated space for notes, commands, flags, grades, and defensive takeaways for every single level.*

---

## Table of Contents

1. [Overview & Ethics](#1-overview--ethics)
2. [Getting Started (Quick Start)](#2-getting-started-quick-start)
3. [Core Features & Navigation](#3-core-features--navigation)
4. [CLI Assist Modes (Beginner / Novice / Expert)](#4-cli-assist-modes-beginner--novice--expert)
5. [Terminal Command & Package Reference (43 Packages)](#5-terminal-command--package-reference)
6. [FTP & MySQL Lab Suite (30 Dedicated Levels)](#6-ftp--mysql-lab-suite)
7. [Learning Course & Tool Field Manual (27 Lessons)](#7-learning-course--tool-field-manual)
8. [Open-World 3D City Grid (Neo-Veridia Metro)](#8-open-world-3d-city-grid-neo-veridia-metro)
9. [Scoring, Ranks & Achievements](#9-scoring-ranks--achievements)
10. [Memberships, Ad-Free Plans & Stripe Billing](#10-memberships-ad-free-plans--stripe-billing)
11. [Offline Use & Installation Instructions (Lifetime Access)](#11-offline-use--installation-instructions-lifetime-access)
12. [Admin Dashboard & Affiliate Manager](#12-admin-dashboard--affiliate-manager)
13. [Architecture, Tech Stack & Security Notes](#13-architecture-tech-stack--security-notes)
14. [Local Development, Environment Variables & Testing](#14-local-development-environment-variables--testing)
15. [Printing Tips (Using This README as a Workbook)](#15-printing-tips-using-this-readme-as-a-workbook)
16. [Full Level Index & Printable Workbook (188 Levels)](#16-full-level-index--printable-workbook)

---

## 1. Overview & Ethics

**RootShell: NetHunter (Beta)** is a safe, browser-based ethical hacking simulator modeled after Android **Termux** and **rootless Kali NetHunter (PRoot)**. Everything runs inside a simulated virtual filesystem (VFS) and isolated lab network—no real external attacks, sockets, or pre-rooted Android devices are ever required or performed.

- **Authorized Training Only:** Apply what you learn strictly inside lab environments or on systems where you hold explicit written permission.
- **Blue-Team Paired:** Every lab challenge and academy lesson includes defensive mitigations explaining how to fix the underlying weakness.

---

## 2. Getting Started (Quick Start)

1. Open **RootShell: NetHunter (Beta)** in your browser (desktop or mobile).
2. Choose your **CLI Level** on the start screen: **Beginner**, **Novice**, or **Expert**.
3. Click **Start Mission** to enter the terminal lab, **Mission Select** to jump to any of the 188 levels, **Learn Course** for the 27-lesson course and tool field manuals, or **Open-World City** to explore the 3D Neo-Veridia Metro grid.
4. Use `help`, `objectives`, `hint`, and `submit RS{FLAG}` inside the terminal.
5. Use the **Main Menu** button in the top bar of every view and modal to return cleanly to the start page.

### Operator Profile (Print & Fill In)

| Field | Value |
|---|---|
| Operator Codename | ________________________________________ |
| Account / Plan | [ ] Free &nbsp; [ ] Monthly &nbsp; [ ] Yearly &nbsp; [ ] Lifetime (Offline) |
| Start Date | __________________ &nbsp;&nbsp; Target Completion: __________________ |
| Preferred CLI Level | [ ] Beginner &nbsp; [ ] Novice &nbsp; [ ] Expert |
| Total Points / Level | __________________ pts &nbsp;&nbsp; Lv. ______ |

---

## 3. Core Features & Navigation

- **Interactive Terminal Emulator:** Realistic Termux (`u0_a194@termux:~$`) and rootless Kali NetHunter (`root@kali:~#`) shells with Tab autocomplete, ↑/↓ history, quote-aware chaining (`;`, `&&`), piping (`|`), and redirection (`>`, `>>`).
- **Virtual Filesystem & Editors:** Full simulated filesystem with `ls`, `cd`, `cat`, `find`, `grep`, `base64`, `chmod`, plus interactive **nano** and modal **vi/vim** editors.
- **Scripting Studio:** Write, save, mark executable, and run custom **Bash** and **Python 3** automation scripts.
- **Live Package Manager:** Install/remove/search 19 simulated packages (`pkg update`, `pkg install <name>`).
- **Sandbox Mode:** Free-play terminal sandbox for experimenting with commands without affecting mission scoring.
- **Main Menu Navigation:** Every page and modal (Terminal, Mission Select, Learn Course, 3D City Explorer, Pause, Victory, Remove Ads, Admin Settings, and Splash Screen) features a consistent **Main Menu** button.
- **Cross-Device Sync & Global Leaderboard:** Sign in with Google or Email/Password (+ optional SMS 2FA) to sync progress, scores, academy completion, and scripts across devices.

---

## 4. CLI Assist Modes (Beginner / Novice / Expert)

| Mode | Selectable CLI Suggestions | Tab Autocomplete | Best For |
|---|---|---|---|
| **Beginner** | Exact curated commands | Enabled | First-time learners building command muscle memory |
| **Novice** | Curated commands mixed with realistic distractors | Enabled | Testing judgment so you pick the right tool and flags |
| **Expert** | Hidden (type every command manually) | Disabled | Exam prep, speed drills, and true CLI mastery |

---

## 5. Terminal Command & Package Reference

### Built-in Shell Command Groups
- **Filesystem & Text:** `ls [-la]`, `cd`, `pwd`, `cat`, `head`, `tail`, `grep`, `strings`, `echo`, `find`, `mkdir`, `touch`, `rm`, `cp`, `mv`, `chmod`, `base64`
- **Packages:** `pkg update | upgrade | install <name> | remove <name> | search | list-installed`
- **Rootless NetHunter:** `nh`, `proot-distro login kali`, `tsu`, `id`, `whoami`, `uname -a`, `exit`
- **Editors & Scripts:** `nano <file>`, `vi <file>`, `bash <file.sh>`, `python3 <file.py>`, `./<script>`
- **Security & Databases:** `nmap`, `ping`, `curl`, `gobuster`, `nikto`, `sqlmap`, `john`, `hashcat`, `hydra`, `tcpdump`, `iwconfig`, `airodump-ng`, `aircrack-ng`, `nc`, `ftp`, `mysql` / `mariadb`
- **Open-World City:** `city [stats|districts|list|audit <ip>]`, `wifi-scan`, `bt-scan`, `cell-scan`, `iot-scan`, `travel`, `wallet`, `broker`, `shop`, `buy`, `wear`
- **Game Utilities:** `objectives`, `hint`, `submit <RS{FLAG}>`, `sandbox`, `clear`, `help`

### Package Catalog (43 Packages)

| Package | Version | Size | Category | Default | NH Rootless | Example Command |
|---|---|---|---|---:|---:|---|
| `coreutils` | 9.5-1 | 1.4 MB | utility | Yes | No | `ls, cat, cp, mv, chmod, base64` |
| `bash` | 5.2.37 | 1.1 MB | scripting | Yes | No | `bash script.sh` |
| `curl` | 8.11.0 | 0.8 MB | web | Yes | No | `curl -i http://10.10.14.2` |
| `nano` | 8.2 | 0.4 MB | utility | Yes | No | `nano ~/scripts/sweep.sh` |
| `vi` | 9.1-tiny | 1.6 MB | utility | No | No | `vi ~/scripts/sweep.sh` |
| `proot-distro` | 4.17.1 | 2.2 MB | utility | Yes | No | `proot-distro login kali  \|  nh` |
| `nmap` | 7.95 | 5.8 MB | recon | No | No | `nmap -sV 10.10.14.2` |
| `python` | 3.12.7 | 24.6 MB | scripting | No | No | `python3 scanner.py` |
| `gobuster` | 3.6.0 | 3.9 MB | web | No | No | `gobuster dir -u http://10.10.22.8` |
| `sqlmap` | 1.8.11 | 14.2 MB | web | No | No | `sqlmap -u http://10.10.44.15/login --dump` |
| `nikto` | 2.5.0 | 2.7 MB | web | No | No | `nikto -h http://10.10.44.15` |
| `john` | 1.9.0-jumbo | 9.4 MB | crypto | No | No | `john hash.txt --wordlist=rockyou.txt` |
| `hashcat` | 6.2.6 | 18.1 MB | crypto | No | No | `hashcat -m 0 hash.txt rockyou.txt` |
| `hydra` | 9.5 | 3.4 MB | crypto | No | No | `hydra -l admin -P rockyou.txt ssh://10.10.14.2` |
| `tcpdump` | 4.99.5 | 1.9 MB | recon | No | Yes | `tcpdump -i wlan0 -n` |
| `aircrack-ng` | 1.7 | 4.6 MB | wireless | No | Yes | `aircrack-ng -w rockyou.txt capture.cap` |
| `netcat` | 1.226 | 0.3 MB | recon | No | No | `nc 10.10.14.2 22` |
| `ftp` | 2.5-inetutils | 0.6 MB | recon | No | No | `ftp -p -u anonymous 10.10.60.11 -c "ls; get readme.txt"` |
| `mysql` | 10.11-mariadb | 6.8 MB | web | No | No | `mysql -h 10.10.60.12 -u reader -pread123 -D labdb -e "SHOW TABLES;"` |
| `metasploit` | 6.4.42 | 312.0 MB | recon | No | Yes | `msfconsole -q` |
| `tshark` | 4.4.3 | 16.5 MB | recon | No | Yes | `tshark -r capture.pcap -Y "http"` |
| `burpsuite` | 2025.1-ce | 285.0 MB | web | No | No | `burpsuite` |
| `ffuf` | 2.1.0 | 4.8 MB | web | No | No | `ffuf -u http://10.10.22.8/FUZZ -w wordlist.txt` |
| `socat` | 1.8.0.1 | 0.6 MB | utility | No | No | `socat - TCP:10.10.14.2:22` |
| `openssl` | 3.4.0 | 3.2 MB | crypto | No | No | `openssl s_client -connect target:443` |
| `enum4linux` | 0.9.1 | 0.4 MB | recon | No | Yes | `enum4linux -a 10.10.14.2` |
| `smbclient` | 4.21.2 | 5.1 MB | recon | No | No | `smbclient -L //10.10.14.2 -N` |
| `impacket` | 0.12.0 | 8.7 MB | recon | No | Yes | `impacket-smbclient lab/user@10.10.14.2` |
| `bloodhound` | 5.12.0 | 142.0 MB | recon | No | No | `bloodhound` |
| `linpeas` | 2025.2 | 0.9 MB | recon | No | No | `./linpeas.sh` |
| `winpeas` | 2025.2 | 1.8 MB | recon | No | No | `winpeas.exe` |
| `chisel` | 1.10.1 | 6.4 MB | utility | No | No | `chisel client server:8080 R:socks` |
| `openssh` | 9.9p1 | 2.9 MB | utility | No | No | `ssh -L 8080:127.0.0.1:80 user@lab-host` |
| `responder` | 3.1.4.0 | 2.1 MB | recon | No | Yes | `responder -I eth0 -A` |
| `ghidra` | 11.2.1 | 410.0 MB | utility | No | No | `ghidra` |
| `binutils` | 2.43.1 | 7.6 MB | utility | No | No | `strings sample.bin \| grep -i flag` |
| `jadx` | 1.5.1 | 54.0 MB | utility | No | No | `jadx -d out app.apk` |
| `apktool` | 2.10.0 | 24.5 MB | utility | No | No | `apktool d app.apk` |
| `volatility` | 3.11.0 | 19.4 MB | recon | No | No | `vol -f memory.raw windows.pslist` |
| `searchsploit` | 2025.2 | 48.0 MB | recon | No | No | `searchsploit --cve 2021-41773` |
| `golang` | 1.23.4 | 68.0 MB | scripting | No | No | `go version` |
| `perl` | 5.40.0 | 15.2 MB | scripting | No | No | `perl -v` |
| `git` | 2.47.1 | 12.1 MB | utility | No | No | `git clone <repo-url>` |

---

## 6. FTP & MySQL Lab Suite

RootShell includes **installable `ftp` and `mysql` (`mariadb`) clients**, **30 dedicated training levels** (10 Beginner, 10 Novice, 10 Expert), **6 dedicated academy lessons**, and **full tool field manuals**.

### FTP Key Parameters
- `-p` / `--passive`: Passive Mode (PASV) — essential behind NAT & firewalls.
- `-P <port>`: Custom control port (default `21`).
- `-n`: Disable auto-login (inspect banner cleanly).
- `-v`: Verbose numeric status codes (`220`, `227`, `230`, `425`, `530`, `550`).
- `-d`: Debug raw control commands.
- `-u <user>`, `--pass <pass>` (`-w`), `--anon`, `user:pass@host`.
- `-c "<cmd1; cmd2>"`: Non-interactive batch subcommands (`ls`, `dir`, `pwd`, `get`, `mget`, `put`, `cat`, `binary`, `ascii`, `passive`, `status`, `help`).

### MySQL / MariaDB Key Parameters
- `-h <host>`, `-P <port>` (default `3306`), `-u <user>`, `-p<pass>`, `-D <db>`.
- `-e "<SQL>"`: Non-interactive semicolon-separated SQL (`SHOW DATABASES`, `USE`, `SHOW TABLES`, `DESCRIBE`, `SHOW GRANTS`, `SHOW VARIABLES`, `SELECT ... WHERE ... LIKE ... LIMIT ...`, `STATUS`).
- `-B` (batch TSV), `-N` (skip headers), `-t` (ASCII table), `-v` (verbose), `--ssl-mode=REQUIRED` (enforce TLS).

---

## 7. Learning Course & Tool Field Manual

- **Beginner Track:** 9 lessons
- **Intermediate Track:** 9 lessons
- **Advanced Track:** 9 lessons
- **Tool Field Manuals:** 37 comprehensive guides

### Complete Lesson Index (27 Lessons)

| # | Level | Lesson ID | Title | Category | Read | Tools | Done |
|---:|---|---|---|---|---:|---|:---:|
| 1 | Beginner | `beg-01-start-ethics` | Where to Start: Ethics, Law & Career Paths | Foundations & Career | 7m | `nmap, curl` | [ ] |
| 2 | Beginner | `beg-02-hardware` | Hardware Essentials: From Phone to Home Lab | Lab Setup | 6m | `aircrack-ng, nmap` | [ ] |
| 3 | Beginner | `beg-03-software` | Software & OS Setup: Termux, Kali, Parrot & Lab Tools | Lab Setup | 7m | `nmap, curl, burpsuite, wireshark-tshark` | [ ] |
| 4 | Beginner | `beg-04-linux-cli` | Linux Terminal, Files, Permissions & Log Triage | Core Skills | 8m | `curl, ghidra-strings` | [ ] |
| 5 | Beginner | `beg-05-networking` | Networking Fundamentals: IPs, Subnets, DNS & Ports | Core Skills | 8m | `nmap, netcat-socat, wireshark-tshark` | [ ] |
| 6 | Beginner | `beg-06-recon` | Passive & Active Reconnaissance Workflow | Methodology | 7m | `nmap, searchsploit, curl` | [ ] |
| 7 | Beginner | `beg-07-web-basics` | Web Fundamentals & Your First Safe Web Audit | Web Security | 8m | `curl, ffuf-gobuster, nikto` | [ ] |
| 8 | Beginner | `beg-08-ftp-fundamentals` | FTP Fundamentals, Flags & Safe File Inspection | File Transfer (FTP) | 8m | `ftp, nmap, cat, grep` | [ ] |
| 9 | Beginner | `beg-09-mysql-fundamentals` | MySQL CLI Fundamentals & Safe Query Basics | Databases (MySQL) | 9m | `mysql, nmap, grep` | [ ] |
| 1 | Intermediate | `int-01-enum` | Deep Service Enumeration: SMB, SNMP, DNS & FTP | Network Assessment | 8m | `nmap, enum4linux-smbclient, netcat-socat` | [ ] |
| 2 | Intermediate | `int-02-vuln-research` | Vulnerability Analysis, CVEs, CVSS & Safe PoCs | Exploit Research | 7m | `searchsploit, metasploit, nmap` | [ ] |
| 3 | Intermediate | `int-03-web-exploit` | Web App Auditing: SQLi, XSS, SSRF, IDOR & APIs | Web Security | 9m | `burpsuite, sqlmap, ffuf-gobuster, curl` | [ ] |
| 4 | Intermediate | `int-04-wireless-iot` | Wireless, BLE & Smart-Home IoT Security Auditing | Wireless & IoT | 8m | `aircrack-ng, wireshark-tshark, nmap` | [ ] |
| 5 | Intermediate | `int-05-passwords-crypto` | Password Auditing, Hashing & Practical Cryptography | Password & Crypto | 7m | `john, hashcat, hydra, openssl` | [ ] |
| 6 | Intermediate | `int-06-shells-post` | Shells, Listeners & Clean Post-Exploitation Hygiene | Post-Exploitation | 7m | `netcat-socat, metasploit` | [ ] |
| 7 | Intermediate | `int-07-privesc` | Linux & Windows Privilege Escalation Essentials | Privilege Escalation | 9m | `linpeas-winpeas, ghidra-strings` | [ ] |
| 15 | Intermediate | `int-08-ftp-auditing-workflows` | Novice/Intermediate FTP Auditing: Ports, mget & Write Checks | File Transfer (FTP) | 9m | `ftp, nmap, grep, echo` | [ ] |
| 16 | Intermediate | `int-09-mysql-auditing-automation` | Novice/Intermediate MySQL: Grants, Variables & TSV Scripting | Databases (MySQL) | 9m | `mysql, nmap, grep` | [ ] |
| 1 | Advanced | `adv-01-active-directory` | Active Directory & Enterprise Attack Paths | Enterprise Red Team | 10m | `impacket-bloodhound, hashcat, responder` | [ ] |
| 2 | Advanced | `adv-02-pivoting` | Pivoting, Tunneling & Multi-Subnet Lateral Movement | Enterprise Red Team | 8m | `ssh-chisel, netcat-socat, nmap` | [ ] |
| 3 | Advanced | `adv-03-re-bin` | Binary Analysis, Reverse Engineering & Memory Mitigations | Reverse Engineering | 9m | `ghidra-strings, volatility` | [ ] |
| 4 | Advanced | `adv-04-cloud-devsecops` | Cloud, Container & CI/CD Security Architecture | Cloud & DevSecOps | 8m | `curl, openssl` | [ ] |
| 5 | Advanced | `adv-05-mobile` | Android & Mobile App Security (OWASP MASVS) | Mobile Security | 8m | `jadx-apktool, burpsuite` | [ ] |
| 6 | Advanced | `adv-06-dfir-purple` | Packet Forensics, Memory Triage & Purple Teaming | DFIR & Purple Team | 9m | `wireshark-tshark, volatility, tcpdump` | [ ] |
| 7 | Advanced | `adv-07-reporting-career` | Reporting, Certifications & Launching Your Career | Career & Leadership | 8m | `nmap, burpsuite, metasploit` | [ ] |
| 22 | Advanced | `adv-08-ftp-mysql-pivoting` | Cross-Protocol Chaining: FTP Leaks to MySQL Pivoting | Dual-Protocol Auditing | 10m | `nmap, ftp, mysql, base64, grep` | [ ] |
| 23 | Advanced | `adv-09-hardened-ftps-mysql-tls` | Hardening FTPS & MySQL TLS in Production | Transport Security | 9m | `mysql, ftp, openssl` | [ ] |

### Tool Field Manual Index (37 Guides)

- **Nmap (Network Mapper)** (`nmap` · Recon & Scanning · Beginner)
- **Metasploit Framework** (`msfconsole` · Exploitation · Intermediate)
- **Aircrack-ng Suite** (`aircrack-ng` · Wireless & IoT · Intermediate)
- **Wireshark & TShark** (`tshark` · Sniffing & Forensics · Beginner)
- **tcpdump** (`tcpdump` · Sniffing & Forensics · Beginner)
- **Burp Suite** (`burpsuite` · Web Auditing · Intermediate)
- **sqlmap** (`sqlmap` · Web Auditing · Intermediate)
- **ffuf & Gobuster** (`ffuf` · Web Auditing · Beginner)
- **Nikto** (`nikto` · Web Auditing · Beginner)
- **THC-Hydra** (`hydra` · Password & Crypto · Intermediate)
- **John the Ripper** (`john` · Password & Crypto · Beginner)
- **Hashcat** (`hashcat` · Password & Crypto · Intermediate)
- **Netcat & Socat** (`nc` · Pivoting & Utility · Beginner)
- **cURL** (`curl` · Web Auditing · Beginner)
- **OpenSSL** (`openssl` · Password & Crypto · Intermediate)
- **Enum4linux & smbclient** (`enum4linux` · Recon & Scanning · Intermediate)
- **Impacket & BloodHound** (`bloodhound` · Post-Exploitation · Advanced)
- **LinPEAS & WinPEAS** (`linpeas` · Post-Exploitation · Intermediate)
- **SSH Tunnels & Chisel** (`chisel` · Pivoting & Utility · Advanced)
- **Responder (Audit Concept)** (`responder` · Sniffing & Forensics · Advanced)
- **Ghidra & strings** (`ghidra` · Reverse Engineering & Mobile · Advanced)
- **JADX & Apktool** (`jadx` · Reverse Engineering & Mobile · Intermediate)
- **Volatility 3** (`vol` · Sniffing & Forensics · Advanced)
- **SearchSploit** (`searchsploit` · Recon & Scanning · Beginner)
- **FTP (File Transfer Protocol Client)** (`ftp` · Pivoting & Utility · Beginner)
- **MySQL / MariaDB CLI Client** (`mysql` · Web Auditing · Beginner)
- **GNU Coreutils** (`ls` · Pivoting & Utility · Beginner)
- **Bash (Bourne-Again Shell)** (`bash` · Pivoting & Utility · Beginner)
- **GNU nano Editor** (`nano` · Pivoting & Utility · Beginner)
- **Vi / Vim Modal Editor** (`vi` · Pivoting & Utility · Beginner)
- **PRoot Distro (Rootless Containers)** (`proot-distro` · Pivoting & Utility · Beginner)
- **Python 3** (`python3` · Pivoting & Utility · Beginner)
- **OpenSSH (ssh / scp / sftp)** (`ssh` · Pivoting & Utility · Beginner)
- **GNU Binutils (strings / objdump / readelf)** (`strings` · Reverse Engineering & Mobile · Intermediate)
- **Git Version Control** (`git` · Pivoting & Utility · Beginner)
- **Go (Golang Toolchain)** (`go` · Pivoting & Utility · Intermediate)
- **Perl Interpreter** (`perl` · Pivoting & Utility · Intermediate)

---

## 8. Open-World 3D City Grid (Neo-Veridia Metro)

Explore **440 simulated devices** across **8 districts** in interactive 3D/2D map views, earn in-game cash from audits, travel between districts, visit the broker/shop, and equip disguises/hardware upgrades.

| District ID | Name | Focus |
|---|---|---|
| `financial` | Harbor Financial | Business servers, laptops & printers |
| `hospital` | Civic Medical Center | Wireless pagers, BLE & badge access |
| `market` | Neon Market Row | POS terminals, cafés & open hotspots |
| `university` | University Quarter | Student phones, labs & guest APs |
| `residential` | Southside Commons | Smart streetlights, EV chargers & home Wi-Fi |
| `foundry` | Foundry Tech Park | Cloud gateways, 5G edge & corporate LAN |
| `transit` | Central Transit Hub | Public Wi-Fi, commuters & ticketing kiosks |
| `telecom` | Skyline Telecom Ridge | 4G LTE / 5G mmWave towers & backhaul |

---

## 9. Scoring, Ranks & Achievements

RootShell uses an **accuracy-first scoring engine** where clean execution and minimal errors/hints outweigh raw speed.

### Achievements (10 Badges)

| Badge ID | Title | Description | XP Bonus | Unlocked |
|---|---|---|---:|:---:|
| `first-blood` | First Packet | Complete your first Termux recon mission. | +50 | [ ] |
| `rootless-pilot` | Rootless Operator | Boot into Kali NetHunter PRoot mode without a rooted device. | +75 | [ ] |
| `pkg-hoarder` | Toolbox Builder | Install 8 or more Termux / NetHunter packages. | +100 | [ ] |
| `script-kiddie-no-more` | Script Architect | Write and execute your first custom Bash or Python script. | +100 | [ ] |
| `automator` | Terminal Automator | Execute 5 custom scripts across missions or sandbox. | +150 | [ ] |
| `sandbox-explorer` | Safe Lab Explorer | Launch Sandbox Mode to experiment freely. | +50 | [ ] |
| `web-auditor` | Query Guardian | Complete the SQL Injection & Hash Audit challenge. | +120 | [ ] |
| `wireless-phantom` | Spectrum Listener | Capture a handshake and audit a WPA2 lab AP. | +150 | [ ] |
| `command-veteran` | Muscle Memory | Run 50 terminal commands. | +100 | [ ] |
| `root-master` | Zero-to-Root Master | Clear all 8 progressive missions in the curriculum. | +500 | [ ] |

---

## 10. Memberships, Ad-Free Plans & Stripe Billing

| Plan | Price | Duration | Benefits |
|---|---|---|---|
| **1 Month Access** | £1 | £1 / month | Removes all affiliate splash screens; Includes all app updates during membership; Syncs across signed-in devices |
| **1 Year Access** (Best Value) | £8 | £8 / year | Removes all affiliate splash screens; Includes all app updates during membership; Syncs across signed-in devices |
| **Lifetime Access** (Founder) | £15 | £15 one-time | Permanent ad-free experience; Offline Use (installable app & full cached labs); Includes all future app updates; Priority support for new lab packs |

- Powered by **Stripe Checkout** (server-side sessions), **Stripe Customer Portal** (self-serve cancel/upgrade/card updates), and verified **`/api/stripe-webhook`** signature handling syncing entitlements into Firestore.
- Only the **Lifetime Access (£15 one-time)** package includes **Offline Use** and installable offline app caching.

---

## 11. Offline Use & Installation Instructions (Lifetime Access)

**Offline Use is included exclusively with the Lifetime Access package (£15 one-time).** Once your account is verified with Lifetime Access, RootShell enables its Progressive Web App (PWA) Service Worker and caches the application shell, icons, fonts, all **188 simulated labs**, all **27 academy lessons**, and all **37 tool field manuals** on your device.

### Step 1: Activate Offline Use (Required Once While Online)
1. Open RootShell while connected to the internet.
2. Click **Remove Ads** (or open your account menu) and sign in to your **Lifetime Access** account.
3. Scroll to the **Offline Use & App Install** section.
4. Click **Enable Offline Use** (status changes to **Offline Ready** with cached asset count).

### Step 2: Install RootShell on Your Device

#### Android (Chrome / Brave / Edge)
1. With Lifetime Access active and **Offline Ready** shown, tap **Install App** inside the app (or tap Chrome menu **⋮ → Install app** / **Add to Home screen**).
2. Confirm **Install**.
3. Launch **RootShell** from your Android home screen or app drawer. It opens standalone without a browser bar and works completely offline.

#### iPhone & iPad (iOS / iPadOS Safari)
1. Open RootShell in **Safari** (note: iOS requires Safari for Home Screen PWA installs).
2. Sign in with Lifetime Access and tap **Enable Offline Use**.
3. Tap the **Share** button (square with upward arrow) in Safari's toolbar.
4. Scroll down and tap **Add to Home Screen**, then tap **Add**.
5. Launch **RootShell** once from your Home Screen while still online so iOS finishes populating the app container cache.

#### Desktop (Windows / macOS / Linux — Chrome, Edge, or Brave)
1. Sign in with Lifetime Access and click **Enable Offline Use**.
2. Click **Install App** inside the app (or click the **Install** icon on the right side of the browser address bar).
3. Launch **RootShell** from your Start Menu, Applications folder, or app dock.

### What Works Offline vs Online
- **Works 100% Offline:** All 188 training challenges, FTP/MySQL/Nmap/SQL/Wi-Fi terminal simulations, Scripting Studio, Sandbox Mode, 27 academy lessons, 37 tool manuals, progress saving, achievements, and 3D/2D city simulations (cached assets).
- **Requires Internet:** Google/Email sign-in, Stripe Checkout & Customer Portal, cloud cross-device sync, live global leaderboard updates, live content updates, and admin cloud management.

### Updating or Clearing Offline Data
- **Update:** Reconnect online, open **Remove Ads → Offline Use & App Install**, and click **Update Offline Cache**.
- **Reset / Sign Out:** Clicking **Sign Out** or **Clear Cache** removes the cached offline bundle and unregisters the service worker on that device.

---

## 12. Admin Dashboard & Affiliate Manager

Authorized administrators can open **Admin** to manage:
- **Splash Screen Settings:** Headline, subheadline, CTA, theme accent, and disclosure text.
- **Affiliate Products:** Create, edit, activate/deactivate, and feature products with single-product weighted random rotation favoring higher click-through items.
- **Local Affiliate Images:** Upload images directly from your device into `public/affiliate-images/`.
- **Stats:** Impressions, clicks, and CTR per affiliate product.
- **Memberships & Stripe Diagnostics:** Inspect member status and run the read-only **Verify Stripe** connection check.

---

## 13. Architecture, Tech Stack & Security Notes

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide icons, Three.js (3D city explorer), `vite-plugin-pwa` (Workbox service worker).
- **Backend:** Express (`server.ts`, port 3000) serving Vite middleware in dev, static `dist/` in production, local affiliate image API, Stripe checkout/portal/webhook routes, and Firebase Admin Firestore writes.
- **Persistence:** Firebase Firestore + Authentication (cross-device sync for signed-in users) + `localStorage` (fast local saves & verified Lifetime offline entitlement).
- **Security Notes:**
  - Real server secrets (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GEMINI_API_KEY`) stay strictly in server-side environment variables and are never committed to Git.
  - `firebase-applet-config.json` holds the **Firebase web client configuration**, which is designed to be public in browser apps. Data protection is enforced by `firestore.rules` and Firebase Authentication. Restrict the web API key by HTTP referrer in Google Cloud Console for extra hardening.
  - All hacking tools (`ftp`, `mysql`, `nmap`, `sqlmap`, etc.) are 100% isolated simulations.

---

## 14. Local Development, Environment Variables & Testing

### Environment Variables (`.env.example`)
```env
GEMINI_API_KEY="MY_GEMINI_API_KEY"
APP_URL="MY_APP_URL"
STRIPE_SECRET_KEY="MY_STRIPE_SECRET_KEY"
STRIPE_WEBHOOK_SECRET="MY_STRIPE_WEBHOOK_SECRET"
```

### Commands
```bash
# Install dependencies
npm install

# Start development server (Express + Vite on port 3000)
npm run dev

# Type-check & production build
npm run lint
npm run build

# Run unit test suite
npx tsx --test src/engine/*.test.ts
```

---

## 15. Printing Tips (Using This README as a Workbook)

1. Open `README.md` in VS Code Markdown Preview, GitHub, or any Markdown-to-PDF viewer (e.g., Obsidian, Typora, or Chrome Print).
2. Paper size: **A4** or **US Letter**, orientation **Portrait**, margins **Normal / 15mm**.
3. Every level below includes a compact index row **plus** a dedicated blank notes block for recording exact commands, recovered flags, grades, and defensive fixes—making your printed copy a complete study workbook and long-term reference binder.

---

## 16. Full Level Index & Printable Workbook (188 Levels)

### A. Core Flagship Labs (8 Levels)

Foundational hands-on missions introducing Termux, NetHunter rootless mode, scripting, web auditing, and wireless labs.

| # | ID | Title | Category | XP | Est. | Target IP(s) | Packages | Done | Grade / Pts |
|---:|---|---|---|---|---:|---|---|:---:|---|
| 1 | `m1-termux-recon` | Termux Boot & First Recon | Reconnaissance | 150 | 3m | `10.10.14.2` | `nmap, curl` | [ ] | _________ |
| 2 | `m2-hidden-dotfiles` | Hidden Dotfiles & Base64 | Linux Basics | 200 | 4m | `10.10.18.4` | `coreutils` | [ ] | _________ |
| 3 | `m3-nethunter-rootless` | NetHunter Rootless Container | NetHunter Setup | 250 | 4m | `10.10.22.8` | `gobuster, curl` | [ ] | _________ |
| 4 | `m4-script-automation` | Custom Recon Script Studio | Scripting | 320 | 5m | `10.10.30.12, 10.10.30.15` | `python, nmap, curl` | [ ] | _________ |
| 5 | `m5-sqli-audit` | SQL Injection & Hash Audit | Web Exploitation | 400 | 6m | `10.10.44.15` | `sqlmap, john, curl` | [ ] | _________ |
| 6 | `m6-packet-sniff` | Packet Sniffing on wlan0 | Network Forensics | 460 | 5m | `10.10.55.9` | `tcpdump` | [ ] | _________ |
| 7 | `m7-wpa2-handshake` | WPA2 Handshake Audit | Wireless Security | 550 | 6m | `10.10.64.1` | `aircrack-ng` | [ ] | _________ |
| 8 | `m8-privesc-root` | SUID Audit & Root Proof | Privilege Escalation | 700 | 7m | `10.10.88.100` | `coreutils` | [ ] | _________ |

#### Printable Workbook Notes — A. Core Flagship Labs

**1. Termux Boot & First Recon** (`m1-termux-recon` · Beginner · Reconnaissance · 150 XP · Target: `10.10.14.2` · Tools: `nmap, curl`)
- *Brief:* Update repositories, install nmap, and map your first target.
- *Objectives:* Run pkg update → Install nmap package → Scan 10.10.14.2 with nmap → Submit flag from /status
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**2. Hidden Dotfiles & Base64** (`m2-hidden-dotfiles` · Beginner · Linux Basics · 200 XP · Target: `10.10.18.4` · Tools: `coreutils`)
- *Brief:* Locate concealed configuration files and decode leaked tokens.
- *Objectives:* Reveal hidden files with ls -la → Inspect .env.staging → Decode token using base64 -d → Submit decoded flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**3. NetHunter Rootless Container** (`m3-nethunter-rootless` · Beginner · NetHunter Setup · 250 XP · Target: `10.10.22.8` · Tools: `gobuster, curl`)
- *Brief:* Enter simulated UID 0 via PRoot without rooting your Android device.
- *Objectives:* Enter NetHunter rootless mode (nh) → Confirm uid=0 with id → Install gobuster → Enumerate 10.10.22.8 with gobuster → Submit flag from /vault-9
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**4. Custom Recon Script Studio** (`m4-script-automation` · Intermediate · Scripting · 320 XP · Target: `10.10.30.12, 10.10.30.15` · Tools: `python, nmap, curl`)
- *Brief:* Write, chmod, and run a custom Bash or Python script in Termux.
- *Objectives:* Create a script in ~/scripts/ → Execute a custom script → Scan or query 10.10.30.12 → Submit beacon flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**5. SQL Injection & Hash Audit** (`m5-sqli-audit` · Intermediate · Web Exploitation · 400 XP · Target: `10.10.44.15` · Tools: `sqlmap, john, curl`)
- *Brief:* Enumerate HTTP headers, dump a lab database, and crack an MD5 hash.
- *Objectives:* Inspect headers with curl -i → Install sqlmap → Dump database with sqlmap → Install and run john → Submit extracted flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**6. Packet Sniffing on wlan0** (`m6-packet-sniff` · Intermediate · Network Forensics · 460 XP · Target: `10.10.55.9` · Tools: `tcpdump`)
- *Brief:* Capture cleartext lab traffic inside NetHunter rootless mode.
- *Objectives:* Activate NetHunter rootless mode → Install tcpdump → Capture packets on wlan0 → Submit sniffed session flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**7. WPA2 Handshake Audit** (`m7-wpa2-handshake` · Expert · Wireless Security · 550 XP · Target: `10.10.64.1` · Tools: `aircrack-ng`)
- *Brief:* Enable monitor mode on a virtual lab radio and run a dictionary check.
- *Objectives:* Enter NetHunter rootless mode → Install aircrack-ng → Inspect radio with iwconfig → Capture handshake with airodump-ng → Crack capture.cap with aircrack-ng → Submit wireless audit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**8. SUID Audit & Root Proof** (`m8-privesc-root` · Expert · Privilege Escalation · 700 XP · Target: `10.10.88.100` · Tools: `coreutils`)
- *Brief:* Find misconfigured SUID binaries and inspect protected /root/proof.txt.
- *Objectives:* Scan SUID files with find / -perm -4000 → Audit /etc/crontab → Elevate to NetHunter rootless (nh) → Read /root/proof.txt → Submit final proof flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

### B. Beginner Track (50 Levels)

Core Linux, Termux, networking, recon, scripting, and hygiene fundamentals.

| # | ID | Title | Category | XP | Est. | Target IP(s) | Packages | Done | Grade / Pts |
|---:|---|---|---|---|---:|---|---|:---:|---|
| 9 | `beg-01` | Shell Navigation Check | Dotfile Hunt | 120 | 3m | `10.20.1.10` | `nmap` | [ ] | _________ |
| 10 | `beg-02` | Directory Tree Audit | Log Triage | 135 | 4m | `10.21.1.11` | `curl` | [ ] | _________ |
| 11 | `beg-03` | Permission Mask Review | Encoded Backup | 150 | 5m | `10.22.1.12` | `coreutils` | [ ] | _________ |
| 12 | `beg-04` | Environment Variable Check | Deep File Hunt | 165 | 3m | `10.20.1.13` | `nmap` | [ ] | _________ |
| 13 | `beg-05` | Dotfile Discovery Lab | Config + Recon | 180 | 4m | `10.21.1.14` | `curl` | [ ] | _________ |
| 14 | `beg-06` | Alias Hygiene Audit | Dotfile Hunt | 120 | 5m | `10.22.1.15` | `coreutils` | [ ] | _________ |
| 15 | `beg-07` | Text Stream Filtering | Log Triage | 135 | 3m | `10.20.1.16` | `nmap` | [ ] | _________ |
| 16 | `beg-08` | Process List Inspection | Encoded Backup | 150 | 4m | `10.21.1.17` | `curl` | [ ] | _________ |
| 17 | `beg-09` | Cron Schedule Review | Deep File Hunt | 165 | 5m | `10.22.1.18` | `coreutils` | [ ] | _________ |
| 18 | `beg-10` | SSH Banner Check | Config + Recon | 180 | 3m | `10.20.1.19` | `nmap` | [ ] | _________ |
| 19 | `beg-11` | Open Port Triage | Dotfile Hunt | 120 | 4m | `10.21.1.20` | `curl` | [ ] | _________ |
| 20 | `beg-12` | HTTP Header Check | Log Triage | 135 | 5m | `10.22.1.21` | `coreutils` | [ ] | _________ |
| 21 | `beg-13` | Robots.txt Discovery | Encoded Backup | 150 | 3m | `10.20.1.22` | `nmap` | [ ] | _________ |
| 22 | `beg-14` | DNS Record Overview | Deep File Hunt | 165 | 4m | `10.21.1.23` | `curl` | [ ] | _________ |
| 23 | `beg-15` | Ping Latency Check | Config + Recon | 180 | 5m | `10.22.1.24` | `coreutils` | [ ] | _________ |
| 24 | `beg-16` | ICMP Reachability Test | Dotfile Hunt | 120 | 3m | `10.20.1.25` | `nmap` | [ ] | _________ |
| 25 | `beg-17` | Package Index Sync | Log Triage | 135 | 4m | `10.21.1.26` | `curl` | [ ] | _________ |
| 26 | `beg-18` | Local Tool Inventory | Encoded Backup | 150 | 5m | `10.22.1.27` | `coreutils` | [ ] | _________ |
| 27 | `beg-19` | Base64 Token Decode | Deep File Hunt | 165 | 3m | `10.20.1.28` | `nmap` | [ ] | _________ |
| 28 | `beg-20` | Checksum Verification | Config + Recon | 180 | 4m | `10.21.1.29` | `curl` | [ ] | _________ |
| 29 | `beg-21` | Log Timestamp Search | Dotfile Hunt | 120 | 5m | `10.22.2.30` | `coreutils` | [ ] | _________ |
| 30 | `beg-22` | Error Pattern Grep | Log Triage | 135 | 3m | `10.20.2.31` | `nmap` | [ ] | _________ |
| 31 | `beg-23` | User Group Audit | Encoded Backup | 150 | 4m | `10.21.2.32` | `curl` | [ ] | _________ |
| 32 | `beg-24` | Symlink Target Check | Deep File Hunt | 165 | 5m | `10.22.2.33` | `coreutils` | [ ] | _________ |
| 33 | `beg-25` | Temp Folder Hygiene | Config + Recon | 180 | 3m | `10.20.2.34` | `nmap` | [ ] | _________ |
| 34 | `beg-26` | Path Variable Audit | Dotfile Hunt | 120 | 4m | `10.21.2.35` | `curl` | [ ] | _________ |
| 35 | `beg-27` | Bash Echo Script | Log Triage | 135 | 5m | `10.22.2.36` | `coreutils` | [ ] | _________ |
| 36 | `beg-28` | Loop Automation Intro | Encoded Backup | 150 | 3m | `10.20.2.37` | `nmap` | [ ] | _________ |
| 37 | `beg-29` | File Redirect Output | Deep File Hunt | 165 | 4m | `10.21.2.38` | `curl` | [ ] | _________ |
| 38 | `beg-30` | Pipe Chaining Practice | Config + Recon | 180 | 5m | `10.22.2.39` | `coreutils` | [ ] | _________ |
| 39 | `beg-31` | JSON Status Inspection | Dotfile Hunt | 120 | 3m | `10.20.2.40` | `nmap` | [ ] | _________ |
| 40 | `beg-32` | TLS Certificate Note | Log Triage | 135 | 4m | `10.21.2.41` | `curl` | [ ] | _________ |
| 41 | `beg-33` | Default Welcome Page | Encoded Backup | 150 | 5m | `10.22.2.42` | `coreutils` | [ ] | _________ |
| 42 | `beg-34` | Guest Account Review | Deep File Hunt | 165 | 3m | `10.20.2.43` | `nmap` | [ ] | _________ |
| 43 | `beg-35` | Static Asset Listing | Config + Recon | 180 | 4m | `10.21.2.44` | `curl` | [ ] | _________ |
| 44 | `beg-36` | Backup Naming Audit | Dotfile Hunt | 120 | 5m | `10.22.2.45` | `coreutils` | [ ] | _________ |
| 45 | `beg-37` | Config File Permissions | Log Triage | 135 | 3m | `10.20.2.46` | `nmap` | [ ] | _________ |
| 46 | `beg-38` | Service Version Check | Encoded Backup | 150 | 4m | `10.21.2.47` | `curl` | [ ] | _________ |
| 47 | `beg-39` | Loopback Port Review | Deep File Hunt | 165 | 5m | `10.22.2.48` | `coreutils` | [ ] | _________ |
| 48 | `beg-40` | Interface Status Read | Config + Recon | 180 | 3m | `10.20.2.49` | `nmap` | [ ] | _________ |
| 49 | `beg-41` | MTU Configuration Check | Dotfile Hunt | 120 | 4m | `10.21.3.50` | `curl` | [ ] | _________ |
| 50 | `beg-42` | ARP Neighbor Overview | Log Triage | 135 | 5m | `10.22.3.51` | `coreutils` | [ ] | _________ |
| 51 | `beg-43` | Route Table Basics | Encoded Backup | 150 | 3m | `10.20.3.52` | `nmap` | [ ] | _________ |
| 52 | `beg-44` | Localhost Listener Check | Deep File Hunt | 165 | 4m | `10.21.3.53` | `curl` | [ ] | _________ |
| 53 | `beg-45` | Archive Extraction Note | Config + Recon | 180 | 5m | `10.22.3.54` | `coreutils` | [ ] | _________ |
| 54 | `beg-46` | Read-Only Mount Check | Dotfile Hunt | 120 | 3m | `10.20.3.55` | `nmap` | [ ] | _________ |
| 55 | `beg-47` | Sudo Policy Overview | Log Triage | 135 | 4m | `10.21.3.56` | `curl` | [ ] | _________ |
| 56 | `beg-48` | MOTD Banner Review | Encoded Backup | 150 | 5m | `10.22.3.57` | `coreutils` | [ ] | _________ |
| 57 | `beg-49` | World-Readable File Check | Deep File Hunt | 165 | 3m | `10.20.3.58` | `nmap` | [ ] | _________ |
| 58 | `beg-50` | Starter Flag Submission | Config + Recon | 180 | 4m | `10.21.3.59` | `curl` | [ ] | _________ |

#### Printable Workbook Notes — B. Beginner Track

**9. Shell Navigation Check** (`beg-01` · Beginner · Dotfile Hunt · 120 XP · Target: `10.20.1.10` · Tools: `nmap`)
- *Brief:* Dotfile & Folder Hunt · ~/labs/beg-01
- *Objectives:* Reveal hidden files with ls -la → Inspect hidden .env.lab file → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**10. Directory Tree Audit** (`beg-02` · Beginner · Log Triage · 135 XP · Target: `10.21.1.11` · Tools: `curl`)
- *Brief:* Log Inspection & Grep · ~/logs/beg-02
- *Objectives:* Navigate to ~/logs/beg-02 → Filter access.log with grep → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**11. Permission Mask Review** (`beg-03` · Beginner · Encoded Backup · 150 XP · Target: `10.22.1.12` · Tools: `coreutils`)
- *Brief:* Base64 Backup Audit · ~/backups/beg-03
- *Objectives:* Inspect token.b64 → Decode token with base64 -d → Submit decoded flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**12. Environment Variable Check** (`beg-04` · Beginner · Deep File Hunt · 165 XP · Target: `10.20.1.13` · Tools: `nmap`)
- *Brief:* Recursive Find Lab · ~/workspace/beg-04
- *Objectives:* Locate audit-04.txt with find → Inspect audit-04.txt → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**13. Dotfile Discovery Lab** (`beg-05` · Beginner · Config + Recon · 180 XP · Target: `10.21.1.14` · Tools: `curl`)
- *Brief:* Local Config & Web Basics · ~/targets/beg-05
- *Objectives:* Inspect target.cfg → Ensure curl is installed → Inspect HTTP headers on 10.21.1.14 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**14. Alias Hygiene Audit** (`beg-06` · Beginner · Dotfile Hunt · 120 XP · Target: `10.22.1.15` · Tools: `coreutils`)
- *Brief:* Dotfile & Folder Hunt · ~/labs/beg-06
- *Objectives:* Reveal hidden files with ls -la → Inspect hidden .env.lab file → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**15. Text Stream Filtering** (`beg-07` · Beginner · Log Triage · 135 XP · Target: `10.20.1.16` · Tools: `nmap`)
- *Brief:* Log Inspection & Grep · ~/logs/beg-07
- *Objectives:* Navigate to ~/logs/beg-07 → Filter access.log with grep → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**16. Process List Inspection** (`beg-08` · Beginner · Encoded Backup · 150 XP · Target: `10.21.1.17` · Tools: `curl`)
- *Brief:* Base64 Backup Audit · ~/backups/beg-08
- *Objectives:* Inspect token.b64 → Decode token with base64 -d → Submit decoded flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**17. Cron Schedule Review** (`beg-09` · Beginner · Deep File Hunt · 165 XP · Target: `10.22.1.18` · Tools: `coreutils`)
- *Brief:* Recursive Find Lab · ~/workspace/beg-09
- *Objectives:* Locate audit-09.txt with find → Inspect audit-09.txt → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**18. SSH Banner Check** (`beg-10` · Beginner · Config + Recon · 180 XP · Target: `10.20.1.19` · Tools: `nmap`)
- *Brief:* Local Config & Reconnaissance · ~/targets/beg-10
- *Objectives:* Inspect target.cfg → Ensure nmap is installed → Scan 10.20.1.19 with nmap → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**19. Open Port Triage** (`beg-11` · Beginner · Dotfile Hunt · 120 XP · Target: `10.21.1.20` · Tools: `curl`)
- *Brief:* Dotfile & Folder Hunt · ~/labs/beg-11
- *Objectives:* Reveal hidden files with ls -la → Inspect hidden .env.lab file → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**20. HTTP Header Check** (`beg-12` · Beginner · Log Triage · 135 XP · Target: `10.22.1.21` · Tools: `coreutils`)
- *Brief:* Log Inspection & Grep · ~/logs/beg-12
- *Objectives:* Navigate to ~/logs/beg-12 → Filter access.log with grep → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**21. Robots.txt Discovery** (`beg-13` · Beginner · Encoded Backup · 150 XP · Target: `10.20.1.22` · Tools: `nmap`)
- *Brief:* Base64 Backup Audit · ~/backups/beg-13
- *Objectives:* Inspect token.b64 → Decode token with base64 -d → Submit decoded flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**22. DNS Record Overview** (`beg-14` · Beginner · Deep File Hunt · 165 XP · Target: `10.21.1.23` · Tools: `curl`)
- *Brief:* Recursive Find Lab · ~/workspace/beg-14
- *Objectives:* Locate audit-14.txt with find → Inspect audit-14.txt → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**23. Ping Latency Check** (`beg-15` · Beginner · Config + Recon · 180 XP · Target: `10.22.1.24` · Tools: `coreutils`)
- *Brief:* Local Config & Linux Basics · ~/targets/beg-15
- *Objectives:* Inspect target.cfg → Ensure coreutils is installed → Verify reachability to 10.22.1.24 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**24. ICMP Reachability Test** (`beg-16` · Beginner · Dotfile Hunt · 120 XP · Target: `10.20.1.25` · Tools: `nmap`)
- *Brief:* Dotfile & Folder Hunt · ~/labs/beg-16
- *Objectives:* Reveal hidden files with ls -la → Inspect hidden .env.lab file → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**25. Package Index Sync** (`beg-17` · Beginner · Log Triage · 135 XP · Target: `10.21.1.26` · Tools: `curl`)
- *Brief:* Log Inspection & Grep · ~/logs/beg-17
- *Objectives:* Navigate to ~/logs/beg-17 → Filter access.log with grep → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**26. Local Tool Inventory** (`beg-18` · Beginner · Encoded Backup · 150 XP · Target: `10.22.1.27` · Tools: `coreutils`)
- *Brief:* Base64 Backup Audit · ~/backups/beg-18
- *Objectives:* Inspect token.b64 → Decode token with base64 -d → Submit decoded flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**27. Base64 Token Decode** (`beg-19` · Beginner · Deep File Hunt · 165 XP · Target: `10.20.1.28` · Tools: `nmap`)
- *Brief:* Recursive Find Lab · ~/workspace/beg-19
- *Objectives:* Locate audit-19.txt with find → Inspect audit-19.txt → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**28. Checksum Verification** (`beg-20` · Beginner · Config + Recon · 180 XP · Target: `10.21.1.29` · Tools: `curl`)
- *Brief:* Local Config & Web Basics · ~/targets/beg-20
- *Objectives:* Inspect target.cfg → Ensure curl is installed → Inspect HTTP headers on 10.21.1.29 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**29. Log Timestamp Search** (`beg-21` · Beginner · Dotfile Hunt · 120 XP · Target: `10.22.2.30` · Tools: `coreutils`)
- *Brief:* Dotfile & Folder Hunt · ~/labs/beg-21
- *Objectives:* Reveal hidden files with ls -la → Inspect hidden .env.lab file → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**30. Error Pattern Grep** (`beg-22` · Beginner · Log Triage · 135 XP · Target: `10.20.2.31` · Tools: `nmap`)
- *Brief:* Log Inspection & Grep · ~/logs/beg-22
- *Objectives:* Navigate to ~/logs/beg-22 → Filter access.log with grep → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**31. User Group Audit** (`beg-23` · Beginner · Encoded Backup · 150 XP · Target: `10.21.2.32` · Tools: `curl`)
- *Brief:* Base64 Backup Audit · ~/backups/beg-23
- *Objectives:* Inspect token.b64 → Decode token with base64 -d → Submit decoded flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**32. Symlink Target Check** (`beg-24` · Beginner · Deep File Hunt · 165 XP · Target: `10.22.2.33` · Tools: `coreutils`)
- *Brief:* Recursive Find Lab · ~/workspace/beg-24
- *Objectives:* Locate audit-24.txt with find → Inspect audit-24.txt → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**33. Temp Folder Hygiene** (`beg-25` · Beginner · Config + Recon · 180 XP · Target: `10.20.2.34` · Tools: `nmap`)
- *Brief:* Local Config & Reconnaissance · ~/targets/beg-25
- *Objectives:* Inspect target.cfg → Ensure nmap is installed → Scan 10.20.2.34 with nmap → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**34. Path Variable Audit** (`beg-26` · Beginner · Dotfile Hunt · 120 XP · Target: `10.21.2.35` · Tools: `curl`)
- *Brief:* Dotfile & Folder Hunt · ~/labs/beg-26
- *Objectives:* Reveal hidden files with ls -la → Inspect hidden .env.lab file → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**35. Bash Echo Script** (`beg-27` · Beginner · Log Triage · 135 XP · Target: `10.22.2.36` · Tools: `coreutils`)
- *Brief:* Log Inspection & Grep · ~/logs/beg-27
- *Objectives:* Navigate to ~/logs/beg-27 → Filter access.log with grep → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**36. Loop Automation Intro** (`beg-28` · Beginner · Encoded Backup · 150 XP · Target: `10.20.2.37` · Tools: `nmap`)
- *Brief:* Base64 Backup Audit · ~/backups/beg-28
- *Objectives:* Inspect token.b64 → Decode token with base64 -d → Submit decoded flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**37. File Redirect Output** (`beg-29` · Beginner · Deep File Hunt · 165 XP · Target: `10.21.2.38` · Tools: `curl`)
- *Brief:* Recursive Find Lab · ~/workspace/beg-29
- *Objectives:* Locate audit-29.txt with find → Inspect audit-29.txt → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**38. Pipe Chaining Practice** (`beg-30` · Beginner · Config + Recon · 180 XP · Target: `10.22.2.39` · Tools: `coreutils`)
- *Brief:* Local Config & Linux Basics · ~/targets/beg-30
- *Objectives:* Inspect target.cfg → Ensure coreutils is installed → Verify reachability to 10.22.2.39 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**39. JSON Status Inspection** (`beg-31` · Beginner · Dotfile Hunt · 120 XP · Target: `10.20.2.40` · Tools: `nmap`)
- *Brief:* Dotfile & Folder Hunt · ~/labs/beg-31
- *Objectives:* Reveal hidden files with ls -la → Inspect hidden .env.lab file → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**40. TLS Certificate Note** (`beg-32` · Beginner · Log Triage · 135 XP · Target: `10.21.2.41` · Tools: `curl`)
- *Brief:* Log Inspection & Grep · ~/logs/beg-32
- *Objectives:* Navigate to ~/logs/beg-32 → Filter access.log with grep → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**41. Default Welcome Page** (`beg-33` · Beginner · Encoded Backup · 150 XP · Target: `10.22.2.42` · Tools: `coreutils`)
- *Brief:* Base64 Backup Audit · ~/backups/beg-33
- *Objectives:* Inspect token.b64 → Decode token with base64 -d → Submit decoded flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**42. Guest Account Review** (`beg-34` · Beginner · Deep File Hunt · 165 XP · Target: `10.20.2.43` · Tools: `nmap`)
- *Brief:* Recursive Find Lab · ~/workspace/beg-34
- *Objectives:* Locate audit-34.txt with find → Inspect audit-34.txt → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**43. Static Asset Listing** (`beg-35` · Beginner · Config + Recon · 180 XP · Target: `10.21.2.44` · Tools: `curl`)
- *Brief:* Local Config & Web Basics · ~/targets/beg-35
- *Objectives:* Inspect target.cfg → Ensure curl is installed → Inspect HTTP headers on 10.21.2.44 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**44. Backup Naming Audit** (`beg-36` · Beginner · Dotfile Hunt · 120 XP · Target: `10.22.2.45` · Tools: `coreutils`)
- *Brief:* Dotfile & Folder Hunt · ~/labs/beg-36
- *Objectives:* Reveal hidden files with ls -la → Inspect hidden .env.lab file → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**45. Config File Permissions** (`beg-37` · Beginner · Log Triage · 135 XP · Target: `10.20.2.46` · Tools: `nmap`)
- *Brief:* Log Inspection & Grep · ~/logs/beg-37
- *Objectives:* Navigate to ~/logs/beg-37 → Filter access.log with grep → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**46. Service Version Check** (`beg-38` · Beginner · Encoded Backup · 150 XP · Target: `10.21.2.47` · Tools: `curl`)
- *Brief:* Base64 Backup Audit · ~/backups/beg-38
- *Objectives:* Inspect token.b64 → Decode token with base64 -d → Submit decoded flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**47. Loopback Port Review** (`beg-39` · Beginner · Deep File Hunt · 165 XP · Target: `10.22.2.48` · Tools: `coreutils`)
- *Brief:* Recursive Find Lab · ~/workspace/beg-39
- *Objectives:* Locate audit-39.txt with find → Inspect audit-39.txt → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**48. Interface Status Read** (`beg-40` · Beginner · Config + Recon · 180 XP · Target: `10.20.2.49` · Tools: `nmap`)
- *Brief:* Local Config & Reconnaissance · ~/targets/beg-40
- *Objectives:* Inspect target.cfg → Ensure nmap is installed → Scan 10.20.2.49 with nmap → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**49. MTU Configuration Check** (`beg-41` · Beginner · Dotfile Hunt · 120 XP · Target: `10.21.3.50` · Tools: `curl`)
- *Brief:* Dotfile & Folder Hunt · ~/labs/beg-41
- *Objectives:* Reveal hidden files with ls -la → Inspect hidden .env.lab file → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**50. ARP Neighbor Overview** (`beg-42` · Beginner · Log Triage · 135 XP · Target: `10.22.3.51` · Tools: `coreutils`)
- *Brief:* Log Inspection & Grep · ~/logs/beg-42
- *Objectives:* Navigate to ~/logs/beg-42 → Filter access.log with grep → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**51. Route Table Basics** (`beg-43` · Beginner · Encoded Backup · 150 XP · Target: `10.20.3.52` · Tools: `nmap`)
- *Brief:* Base64 Backup Audit · ~/backups/beg-43
- *Objectives:* Inspect token.b64 → Decode token with base64 -d → Submit decoded flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**52. Localhost Listener Check** (`beg-44` · Beginner · Deep File Hunt · 165 XP · Target: `10.21.3.53` · Tools: `curl`)
- *Brief:* Recursive Find Lab · ~/workspace/beg-44
- *Objectives:* Locate audit-44.txt with find → Inspect audit-44.txt → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**53. Archive Extraction Note** (`beg-45` · Beginner · Config + Recon · 180 XP · Target: `10.22.3.54` · Tools: `coreutils`)
- *Brief:* Local Config & Linux Basics · ~/targets/beg-45
- *Objectives:* Inspect target.cfg → Ensure coreutils is installed → Verify reachability to 10.22.3.54 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**54. Read-Only Mount Check** (`beg-46` · Beginner · Dotfile Hunt · 120 XP · Target: `10.20.3.55` · Tools: `nmap`)
- *Brief:* Dotfile & Folder Hunt · ~/labs/beg-46
- *Objectives:* Reveal hidden files with ls -la → Inspect hidden .env.lab file → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**55. Sudo Policy Overview** (`beg-47` · Beginner · Log Triage · 135 XP · Target: `10.21.3.56` · Tools: `curl`)
- *Brief:* Log Inspection & Grep · ~/logs/beg-47
- *Objectives:* Navigate to ~/logs/beg-47 → Filter access.log with grep → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**56. MOTD Banner Review** (`beg-48` · Beginner · Encoded Backup · 150 XP · Target: `10.22.3.57` · Tools: `coreutils`)
- *Brief:* Base64 Backup Audit · ~/backups/beg-48
- *Objectives:* Inspect token.b64 → Decode token with base64 -d → Submit decoded flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**57. World-Readable File Check** (`beg-49` · Beginner · Deep File Hunt · 165 XP · Target: `10.20.3.58` · Tools: `nmap`)
- *Brief:* Recursive Find Lab · ~/workspace/beg-49
- *Objectives:* Locate audit-49.txt with find → Inspect audit-49.txt → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**58. Starter Flag Submission** (`beg-50` · Beginner · Config + Recon · 180 XP · Target: `10.21.3.59` · Tools: `curl`)
- *Brief:* Local Config & Web Basics · ~/targets/beg-50
- *Objectives:* Inspect target.cfg → Ensure curl is installed → Inspect HTTP headers on 10.21.3.59 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

### C. Intermediate Track (50 Levels)

Service enumeration, web auditing, wireless/IoT, credentials, shells, and privilege escalation.

| # | ID | Title | Category | XP | Est. | Target IP(s) | Packages | Done | Grade / Pts |
|---:|---|---|---|---|---:|---|---|:---:|---|
| 59 | `int-01` | API Route Enumeration | Web Auditing | 260 | 5m | `10.30.1.10` | `gobuster, curl` | [ ] | _________ |
| 60 | `int-02` | Header Security Audit | Database & Crypto | 275 | 6m | `10.31.1.11` | `sqlmap, john` | [ ] | _________ |
| 61 | `int-03` | Cookie Flag Review | Network Forensics | 290 | 7m | `10.32.1.12` | `tcpdump` | [ ] | _________ |
| 62 | `int-04` | CORS Policy Check | Web Auditing | 305 | 5m | `10.30.1.13` | `gobuster, curl` | [ ] | _________ |
| 63 | `int-05` | Session Token Entropy | Database & Crypto | 320 | 6m | `10.31.1.14` | `sqlmap, john` | [ ] | _________ |
| 64 | `int-06` | Directory Wordlist Sweep | Network Forensics | 260 | 7m | `10.32.1.15` | `tcpdump` | [ ] | _________ |
| 65 | `int-07` | Admin Endpoint Discovery | Web Auditing | 275 | 5m | `10.30.1.16` | `gobuster, curl` | [ ] | _________ |
| 66 | `int-08` | Query Parameter Audit | Database & Crypto | 290 | 6m | `10.31.1.17` | `sqlmap, john` | [ ] | _________ |
| 67 | `int-09` | Database Schema Exposure | Network Forensics | 305 | 7m | `10.32.1.18` | `tcpdump` | [ ] | _________ |
| 68 | `int-10` | Error Leakage Triage | Web Auditing | 320 | 5m | `10.30.1.19` | `gobuster, curl` | [ ] | _________ |
| 69 | `int-11` | Hash Format Identification | Database & Crypto | 260 | 6m | `10.31.1.20` | `sqlmap, john` | [ ] | _________ |
| 70 | `int-12` | Wordlist Policy Audit | Network Forensics | 275 | 7m | `10.32.1.21` | `tcpdump` | [ ] | _________ |
| 71 | `int-13` | FTP Anonymous Check | Web Auditing | 290 | 5m | `10.30.1.22` | `gobuster, curl` | [ ] | _________ |
| 72 | `int-14` | Telnet Cleartext Audit | Database & Crypto | 305 | 6m | `10.31.1.23` | `sqlmap, john` | [ ] | _________ |
| 73 | `int-15` | SNMP Community Review | Network Forensics | 320 | 7m | `10.32.1.24` | `tcpdump` | [ ] | _________ |
| 74 | `int-16` | SMB Share Listing | Web Auditing | 260 | 5m | `10.30.1.25` | `gobuster, curl` | [ ] | _________ |
| 75 | `int-17` | Reverse Proxy Headers | Database & Crypto | 275 | 6m | `10.31.1.26` | `sqlmap, john` | [ ] | _________ |
| 76 | `int-18` | WebSocket Handshake Check | Network Forensics | 290 | 7m | `10.32.1.27` | `tcpdump` | [ ] | _________ |
| 77 | `int-19` | JWT Claim Inspection | Web Auditing | 305 | 5m | `10.30.1.28` | `gobuster, curl` | [ ] | _________ |
| 78 | `int-20` | OAuth Redirect Review | Database & Crypto | 320 | 6m | `10.31.1.29` | `sqlmap, john` | [ ] | _________ |
| 79 | `int-21` | Rate Limit Verification | Network Forensics | 260 | 7m | `10.32.2.30` | `tcpdump` | [ ] | _________ |
| 80 | `int-22` | Password Reset Flow Check | Web Auditing | 275 | 5m | `10.30.2.31` | `gobuster, curl` | [ ] | _________ |
| 81 | `int-23` | File Upload Validation | Database & Crypto | 290 | 6m | `10.31.2.32` | `sqlmap, john` | [ ] | _________ |
| 82 | `int-24` | MIME Type Mismatch Check | Network Forensics | 305 | 7m | `10.32.2.33` | `tcpdump` | [ ] | _________ |
| 83 | `int-25` | SSRF Boundary Review | Web Auditing | 320 | 5m | `10.30.2.34` | `gobuster, curl` | [ ] | _________ |
| 84 | `int-26` | Path Traversal Safeguard | Database & Crypto | 260 | 6m | `10.31.2.35` | `sqlmap, john` | [ ] | _________ |
| 85 | `int-27` | XML Parser Hardening | Network Forensics | 275 | 7m | `10.32.2.36` | `tcpdump` | [ ] | _________ |
| 86 | `int-28` | Template Output Escaping | Web Auditing | 290 | 5m | `10.30.2.37` | `gobuster, curl` | [ ] | _________ |
| 87 | `int-29` | Bash Recon Pipeline | Database & Crypto | 305 | 6m | `10.31.2.38` | `sqlmap, john` | [ ] | _________ |
| 88 | `int-30` | Python Banner Parser | Network Forensics | 320 | 7m | `10.32.2.39` | `tcpdump` | [ ] | _________ |
| 89 | `int-31` | Cron Job Integrity Audit | Web Auditing | 260 | 5m | `10.30.2.40` | `gobuster, curl` | [ ] | _________ |
| 90 | `int-32` | Systemd Unit Permissions | Database & Crypto | 275 | 6m | `10.31.2.41` | `sqlmap, john` | [ ] | _________ |
| 91 | `int-33` | SUID Binary Inventory | Network Forensics | 290 | 7m | `10.32.2.42` | `tcpdump` | [ ] | _________ |
| 92 | `int-34` | Container Escape Boundary | Web Auditing | 305 | 5m | `10.30.2.43` | `gobuster, curl` | [ ] | _________ |
| 93 | `int-35` | Docker Socket Exposure | Database & Crypto | 320 | 6m | `10.31.2.44` | `sqlmap, john` | [ ] | _________ |
| 94 | `int-36` | Git Config Secret Leak | Network Forensics | 260 | 7m | `10.32.2.45` | `tcpdump` | [ ] | _________ |
| 95 | `int-37` | CI Artifact Hygiene | Web Auditing | 275 | 5m | `10.30.2.46` | `gobuster, curl` | [ ] | _________ |
| 96 | `int-38` | Webhook Signature Check | Database & Crypto | 290 | 6m | `10.31.2.47` | `sqlmap, john` | [ ] | _________ |
| 97 | `int-39` | Packet Capture Filtering | Network Forensics | 305 | 7m | `10.32.2.48` | `tcpdump` | [ ] | _________ |
| 98 | `int-40` | DNS Query Leak Audit | Web Auditing | 320 | 5m | `10.30.2.49` | `gobuster, curl` | [ ] | _________ |
| 99 | `int-41` | HTTP Basic Auth Capture | Database & Crypto | 260 | 6m | `10.31.3.50` | `sqlmap, john` | [ ] | _________ |
| 100 | `int-42` | TLS Cipher Audit | Network Forensics | 275 | 7m | `10.32.3.51` | `tcpdump` | [ ] | _________ |
| 101 | `int-43` | Certificate Pinning Note | Web Auditing | 290 | 5m | `10.30.3.52` | `gobuster, curl` | [ ] | _________ |
| 102 | `int-44` | VPN Split-Tunnel Check | Database & Crypto | 305 | 6m | `10.31.3.53` | `sqlmap, john` | [ ] | _________ |
| 103 | `int-45` | MFA Enforcement Review | Network Forensics | 320 | 7m | `10.32.3.54` | `tcpdump` | [ ] | _________ |
| 104 | `int-46` | RBAC Matrix Audit | Web Auditing | 260 | 5m | `10.30.3.55` | `gobuster, curl` | [ ] | _________ |
| 105 | `int-47` | IDOR Access Check | Database & Crypto | 275 | 6m | `10.31.3.56` | `sqlmap, john` | [ ] | _________ |
| 106 | `int-48` | Pagination Bound Audit | Network Forensics | 290 | 7m | `10.32.3.57` | `tcpdump` | [ ] | _________ |
| 107 | `int-49` | Backup Encryption Review | Web Auditing | 305 | 5m | `10.30.3.58` | `gobuster, curl` | [ ] | _________ |
| 108 | `int-50` | Incident Log Correlation | Database & Crypto | 320 | 6m | `10.31.3.59` | `sqlmap, john` | [ ] | _________ |

#### Printable Workbook Notes — C. Intermediate Track

**59. API Route Enumeration** (`int-01` · Intermediate · Web Auditing · 260 XP · Target: `10.30.1.10` · Tools: `gobuster, curl`)
- *Brief:* Web Auditing · Target 10.30.1.10
- *Objectives:* Ensure gobuster is installed → Enumerate web routes on 10.30.1.10 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**60. Header Security Audit** (`int-02` · Intermediate · Database & Crypto · 275 XP · Target: `10.31.1.11` · Tools: `sqlmap, john`)
- *Brief:* Database & Crypto · Target 10.31.1.11
- *Objectives:* Ensure sqlmap is installed → Audit query safety on 10.31.1.11 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**61. Cookie Flag Review** (`int-03` · Intermediate · Network Forensics · 290 XP · Target: `10.32.1.12` · Tools: `tcpdump`)
- *Brief:* Network Forensics · Target 10.32.1.12
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure tcpdump is installed → Capture virtual wlan0 traffic → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**62. CORS Policy Check** (`int-04` · Intermediate · Web Auditing · 305 XP · Target: `10.30.1.13` · Tools: `gobuster, curl`)
- *Brief:* Web Auditing · Target 10.30.1.13
- *Objectives:* Ensure gobuster is installed → Enumerate web routes on 10.30.1.13 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**63. Session Token Entropy** (`int-05` · Intermediate · Database & Crypto · 320 XP · Target: `10.31.1.14` · Tools: `sqlmap, john`)
- *Brief:* Database & Crypto · Target 10.31.1.14
- *Objectives:* Ensure sqlmap is installed → Audit query safety on 10.31.1.14 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**64. Directory Wordlist Sweep** (`int-06` · Intermediate · Network Forensics · 260 XP · Target: `10.32.1.15` · Tools: `tcpdump`)
- *Brief:* Network Forensics · Target 10.32.1.15
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure tcpdump is installed → Capture virtual wlan0 traffic → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**65. Admin Endpoint Discovery** (`int-07` · Intermediate · Web Auditing · 275 XP · Target: `10.30.1.16` · Tools: `gobuster, curl`)
- *Brief:* Web Auditing · Target 10.30.1.16
- *Objectives:* Ensure gobuster is installed → Enumerate web routes on 10.30.1.16 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**66. Query Parameter Audit** (`int-08` · Intermediate · Database & Crypto · 290 XP · Target: `10.31.1.17` · Tools: `sqlmap, john`)
- *Brief:* Database & Crypto · Target 10.31.1.17
- *Objectives:* Ensure sqlmap is installed → Audit query safety on 10.31.1.17 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**67. Database Schema Exposure** (`int-09` · Intermediate · Network Forensics · 305 XP · Target: `10.32.1.18` · Tools: `tcpdump`)
- *Brief:* Network Forensics · Target 10.32.1.18
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure tcpdump is installed → Capture virtual wlan0 traffic → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**68. Error Leakage Triage** (`int-10` · Intermediate · Web Auditing · 320 XP · Target: `10.30.1.19` · Tools: `gobuster, curl`)
- *Brief:* Web Auditing · Target 10.30.1.19
- *Objectives:* Ensure gobuster is installed → Enumerate web routes on 10.30.1.19 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**69. Hash Format Identification** (`int-11` · Intermediate · Database & Crypto · 260 XP · Target: `10.31.1.20` · Tools: `sqlmap, john`)
- *Brief:* Database & Crypto · Target 10.31.1.20
- *Objectives:* Ensure sqlmap is installed → Audit query safety on 10.31.1.20 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**70. Wordlist Policy Audit** (`int-12` · Intermediate · Network Forensics · 275 XP · Target: `10.32.1.21` · Tools: `tcpdump`)
- *Brief:* Network Forensics · Target 10.32.1.21
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure tcpdump is installed → Capture virtual wlan0 traffic → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**71. FTP Anonymous Check** (`int-13` · Intermediate · Web Auditing · 290 XP · Target: `10.30.1.22` · Tools: `gobuster, curl`)
- *Brief:* Web Auditing · Target 10.30.1.22
- *Objectives:* Ensure gobuster is installed → Enumerate web routes on 10.30.1.22 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**72. Telnet Cleartext Audit** (`int-14` · Intermediate · Database & Crypto · 305 XP · Target: `10.31.1.23` · Tools: `sqlmap, john`)
- *Brief:* Database & Crypto · Target 10.31.1.23
- *Objectives:* Ensure sqlmap is installed → Audit query safety on 10.31.1.23 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**73. SNMP Community Review** (`int-15` · Intermediate · Network Forensics · 320 XP · Target: `10.32.1.24` · Tools: `tcpdump`)
- *Brief:* Network Forensics · Target 10.32.1.24
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure tcpdump is installed → Capture virtual wlan0 traffic → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**74. SMB Share Listing** (`int-16` · Intermediate · Web Auditing · 260 XP · Target: `10.30.1.25` · Tools: `gobuster, curl`)
- *Brief:* Web Auditing · Target 10.30.1.25
- *Objectives:* Ensure gobuster is installed → Enumerate web routes on 10.30.1.25 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**75. Reverse Proxy Headers** (`int-17` · Intermediate · Database & Crypto · 275 XP · Target: `10.31.1.26` · Tools: `sqlmap, john`)
- *Brief:* Database & Crypto · Target 10.31.1.26
- *Objectives:* Ensure sqlmap is installed → Audit query safety on 10.31.1.26 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**76. WebSocket Handshake Check** (`int-18` · Intermediate · Network Forensics · 290 XP · Target: `10.32.1.27` · Tools: `tcpdump`)
- *Brief:* Network Forensics · Target 10.32.1.27
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure tcpdump is installed → Capture virtual wlan0 traffic → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**77. JWT Claim Inspection** (`int-19` · Intermediate · Web Auditing · 305 XP · Target: `10.30.1.28` · Tools: `gobuster, curl`)
- *Brief:* Web Auditing · Target 10.30.1.28
- *Objectives:* Ensure gobuster is installed → Enumerate web routes on 10.30.1.28 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**78. OAuth Redirect Review** (`int-20` · Intermediate · Database & Crypto · 320 XP · Target: `10.31.1.29` · Tools: `sqlmap, john`)
- *Brief:* Database & Crypto · Target 10.31.1.29
- *Objectives:* Ensure sqlmap is installed → Audit query safety on 10.31.1.29 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**79. Rate Limit Verification** (`int-21` · Intermediate · Network Forensics · 260 XP · Target: `10.32.2.30` · Tools: `tcpdump`)
- *Brief:* Network Forensics · Target 10.32.2.30
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure tcpdump is installed → Capture virtual wlan0 traffic → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**80. Password Reset Flow Check** (`int-22` · Intermediate · Web Auditing · 275 XP · Target: `10.30.2.31` · Tools: `gobuster, curl`)
- *Brief:* Web Auditing · Target 10.30.2.31
- *Objectives:* Ensure gobuster is installed → Enumerate web routes on 10.30.2.31 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**81. File Upload Validation** (`int-23` · Intermediate · Database & Crypto · 290 XP · Target: `10.31.2.32` · Tools: `sqlmap, john`)
- *Brief:* Database & Crypto · Target 10.31.2.32
- *Objectives:* Ensure sqlmap is installed → Audit query safety on 10.31.2.32 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**82. MIME Type Mismatch Check** (`int-24` · Intermediate · Network Forensics · 305 XP · Target: `10.32.2.33` · Tools: `tcpdump`)
- *Brief:* Network Forensics · Target 10.32.2.33
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure tcpdump is installed → Capture virtual wlan0 traffic → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**83. SSRF Boundary Review** (`int-25` · Intermediate · Web Auditing · 320 XP · Target: `10.30.2.34` · Tools: `gobuster, curl`)
- *Brief:* Web Auditing · Target 10.30.2.34
- *Objectives:* Ensure gobuster is installed → Enumerate web routes on 10.30.2.34 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**84. Path Traversal Safeguard** (`int-26` · Intermediate · Database & Crypto · 260 XP · Target: `10.31.2.35` · Tools: `sqlmap, john`)
- *Brief:* Database & Crypto · Target 10.31.2.35
- *Objectives:* Ensure sqlmap is installed → Audit query safety on 10.31.2.35 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**85. XML Parser Hardening** (`int-27` · Intermediate · Network Forensics · 275 XP · Target: `10.32.2.36` · Tools: `tcpdump`)
- *Brief:* Network Forensics · Target 10.32.2.36
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure tcpdump is installed → Capture virtual wlan0 traffic → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**86. Template Output Escaping** (`int-28` · Intermediate · Web Auditing · 290 XP · Target: `10.30.2.37` · Tools: `gobuster, curl`)
- *Brief:* Web Auditing · Target 10.30.2.37
- *Objectives:* Ensure gobuster is installed → Enumerate web routes on 10.30.2.37 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**87. Bash Recon Pipeline** (`int-29` · Intermediate · Database & Crypto · 305 XP · Target: `10.31.2.38` · Tools: `sqlmap, john`)
- *Brief:* Database & Crypto · Target 10.31.2.38
- *Objectives:* Ensure sqlmap is installed → Audit query safety on 10.31.2.38 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**88. Python Banner Parser** (`int-30` · Intermediate · Network Forensics · 320 XP · Target: `10.32.2.39` · Tools: `tcpdump`)
- *Brief:* Network Forensics · Target 10.32.2.39
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure tcpdump is installed → Capture virtual wlan0 traffic → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**89. Cron Job Integrity Audit** (`int-31` · Intermediate · Web Auditing · 260 XP · Target: `10.30.2.40` · Tools: `gobuster, curl`)
- *Brief:* Web Auditing · Target 10.30.2.40
- *Objectives:* Ensure gobuster is installed → Enumerate web routes on 10.30.2.40 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**90. Systemd Unit Permissions** (`int-32` · Intermediate · Database & Crypto · 275 XP · Target: `10.31.2.41` · Tools: `sqlmap, john`)
- *Brief:* Database & Crypto · Target 10.31.2.41
- *Objectives:* Ensure sqlmap is installed → Audit query safety on 10.31.2.41 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**91. SUID Binary Inventory** (`int-33` · Intermediate · Network Forensics · 290 XP · Target: `10.32.2.42` · Tools: `tcpdump`)
- *Brief:* Network Forensics · Target 10.32.2.42
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure tcpdump is installed → Capture virtual wlan0 traffic → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**92. Container Escape Boundary** (`int-34` · Intermediate · Web Auditing · 305 XP · Target: `10.30.2.43` · Tools: `gobuster, curl`)
- *Brief:* Web Auditing · Target 10.30.2.43
- *Objectives:* Ensure gobuster is installed → Enumerate web routes on 10.30.2.43 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**93. Docker Socket Exposure** (`int-35` · Intermediate · Database & Crypto · 320 XP · Target: `10.31.2.44` · Tools: `sqlmap, john`)
- *Brief:* Database & Crypto · Target 10.31.2.44
- *Objectives:* Ensure sqlmap is installed → Audit query safety on 10.31.2.44 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**94. Git Config Secret Leak** (`int-36` · Intermediate · Network Forensics · 260 XP · Target: `10.32.2.45` · Tools: `tcpdump`)
- *Brief:* Network Forensics · Target 10.32.2.45
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure tcpdump is installed → Capture virtual wlan0 traffic → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**95. CI Artifact Hygiene** (`int-37` · Intermediate · Web Auditing · 275 XP · Target: `10.30.2.46` · Tools: `gobuster, curl`)
- *Brief:* Web Auditing · Target 10.30.2.46
- *Objectives:* Ensure gobuster is installed → Enumerate web routes on 10.30.2.46 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**96. Webhook Signature Check** (`int-38` · Intermediate · Database & Crypto · 290 XP · Target: `10.31.2.47` · Tools: `sqlmap, john`)
- *Brief:* Database & Crypto · Target 10.31.2.47
- *Objectives:* Ensure sqlmap is installed → Audit query safety on 10.31.2.47 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**97. Packet Capture Filtering** (`int-39` · Intermediate · Network Forensics · 305 XP · Target: `10.32.2.48` · Tools: `tcpdump`)
- *Brief:* Network Forensics · Target 10.32.2.48
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure tcpdump is installed → Capture virtual wlan0 traffic → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**98. DNS Query Leak Audit** (`int-40` · Intermediate · Web Auditing · 320 XP · Target: `10.30.2.49` · Tools: `gobuster, curl`)
- *Brief:* Web Auditing · Target 10.30.2.49
- *Objectives:* Ensure gobuster is installed → Enumerate web routes on 10.30.2.49 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**99. HTTP Basic Auth Capture** (`int-41` · Intermediate · Database & Crypto · 260 XP · Target: `10.31.3.50` · Tools: `sqlmap, john`)
- *Brief:* Database & Crypto · Target 10.31.3.50
- *Objectives:* Ensure sqlmap is installed → Audit query safety on 10.31.3.50 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**100. TLS Cipher Audit** (`int-42` · Intermediate · Network Forensics · 275 XP · Target: `10.32.3.51` · Tools: `tcpdump`)
- *Brief:* Network Forensics · Target 10.32.3.51
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure tcpdump is installed → Capture virtual wlan0 traffic → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**101. Certificate Pinning Note** (`int-43` · Intermediate · Web Auditing · 290 XP · Target: `10.30.3.52` · Tools: `gobuster, curl`)
- *Brief:* Web Auditing · Target 10.30.3.52
- *Objectives:* Ensure gobuster is installed → Enumerate web routes on 10.30.3.52 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**102. VPN Split-Tunnel Check** (`int-44` · Intermediate · Database & Crypto · 305 XP · Target: `10.31.3.53` · Tools: `sqlmap, john`)
- *Brief:* Database & Crypto · Target 10.31.3.53
- *Objectives:* Ensure sqlmap is installed → Audit query safety on 10.31.3.53 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**103. MFA Enforcement Review** (`int-45` · Intermediate · Network Forensics · 320 XP · Target: `10.32.3.54` · Tools: `tcpdump`)
- *Brief:* Network Forensics · Target 10.32.3.54
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure tcpdump is installed → Capture virtual wlan0 traffic → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**104. RBAC Matrix Audit** (`int-46` · Intermediate · Web Auditing · 260 XP · Target: `10.30.3.55` · Tools: `gobuster, curl`)
- *Brief:* Web Auditing · Target 10.30.3.55
- *Objectives:* Ensure gobuster is installed → Enumerate web routes on 10.30.3.55 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**105. IDOR Access Check** (`int-47` · Intermediate · Database & Crypto · 275 XP · Target: `10.31.3.56` · Tools: `sqlmap, john`)
- *Brief:* Database & Crypto · Target 10.31.3.56
- *Objectives:* Ensure sqlmap is installed → Audit query safety on 10.31.3.56 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**106. Pagination Bound Audit** (`int-48` · Intermediate · Network Forensics · 290 XP · Target: `10.32.3.57` · Tools: `tcpdump`)
- *Brief:* Network Forensics · Target 10.32.3.57
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure tcpdump is installed → Capture virtual wlan0 traffic → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**107. Backup Encryption Review** (`int-49` · Intermediate · Web Auditing · 305 XP · Target: `10.30.3.58` · Tools: `gobuster, curl`)
- *Brief:* Web Auditing · Target 10.30.3.58
- *Objectives:* Ensure gobuster is installed → Enumerate web routes on 10.30.3.58 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**108. Incident Log Correlation** (`int-50` · Intermediate · Database & Crypto · 320 XP · Target: `10.31.3.59` · Tools: `sqlmap, john`)
- *Brief:* Database & Crypto · Target 10.31.3.59
- *Objectives:* Ensure sqlmap is installed → Audit query safety on 10.31.3.59 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

### D. Expert Track (50 Levels)

Advanced pivoting, cloud/mobile/AD security, DFIR, reverse engineering, and multi-stage assessments.

| # | ID | Title | Category | XP | Est. | Target IP(s) | Packages | Done | Grade / Pts |
|---:|---|---|---|---|---:|---|---|:---:|---|
| 109 | `exp-01` | WPA2 Handshake Assessment | Wireless & RF | 480 | 7m | `10.40.1.10` | `aircrack-ng` | [ ] | _________ |
| 110 | `exp-02` | WPA3 Transition Audit | Infrastructure & Kernel | 495 | 8m | `10.41.1.11` | `nmap` | [ ] | _________ |
| 111 | `exp-03` | Rogue AP Detection Lab | Telecom & Cloud Defense | 510 | 9m | `10.42.1.12` | `curl` | [ ] | _________ |
| 112 | `exp-04` | Evil Twin Signal Triage | Wireless & RF | 525 | 7m | `10.40.1.13` | `aircrack-ng` | [ ] | _________ |
| 113 | `exp-05` | BLE Beacon Spoof Review | Infrastructure & Kernel | 540 | 8m | `10.41.1.14` | `nmap` | [ ] | _________ |
| 114 | `exp-06` | Bluetooth Pairing Audit | Telecom & Cloud Defense | 480 | 9m | `10.42.1.15` | `curl` | [ ] | _________ |
| 115 | `exp-07` | NFC Card Policy Review | Wireless & RF | 495 | 7m | `10.40.1.16` | `aircrack-ng` | [ ] | _________ |
| 116 | `exp-08` | RF Spectrum Anomaly Check | Infrastructure & Kernel | 510 | 8m | `10.41.1.17` | `nmap` | [ ] | _________ |
| 117 | `exp-09` | 5G Core Slice Isolation | Telecom & Cloud Defense | 525 | 9m | `10.42.1.18` | `curl` | [ ] | _________ |
| 118 | `exp-10` | 4G LTE IMSI Exposure Note | Wireless & RF | 540 | 7m | `10.40.1.19` | `aircrack-ng` | [ ] | _________ |
| 119 | `exp-11` | SIP VoIP Signaling Audit | Infrastructure & Kernel | 480 | 8m | `10.41.1.20` | `nmap` | [ ] | _________ |
| 120 | `exp-12` | BGP Route Hygiene Check | Telecom & Cloud Defense | 495 | 9m | `10.42.1.21` | `curl` | [ ] | _________ |
| 121 | `exp-13` | DNSSEC Validation Review | Wireless & RF | 510 | 7m | `10.40.1.22` | `aircrack-ng` | [ ] | _________ |
| 122 | `exp-14` | Kernel Namespace Audit | Infrastructure & Kernel | 525 | 8m | `10.41.1.23` | `nmap` | [ ] | _________ |
| 123 | `exp-15` | Seccomp Profile Review | Telecom & Cloud Defense | 540 | 9m | `10.42.1.24` | `curl` | [ ] | _________ |
| 124 | `exp-16` | Cgroups Resource Guard | Wireless & RF | 480 | 7m | `10.40.1.25` | `aircrack-ng` | [ ] | _________ |
| 125 | `exp-17` | PRoot Syscall Boundary | Infrastructure & Kernel | 495 | 8m | `10.41.1.26` | `nmap` | [ ] | _________ |
| 126 | `exp-18` | LD_PRELOAD Risk Audit | Telecom & Cloud Defense | 510 | 9m | `10.42.1.27` | `curl` | [ ] | _________ |
| 127 | `exp-19` | Capability Drop Review | Wireless & RF | 525 | 7m | `10.40.1.28` | `aircrack-ng` | [ ] | _________ |
| 128 | `exp-20` | AppArmor Policy Check | Infrastructure & Kernel | 540 | 8m | `10.41.1.29` | `nmap` | [ ] | _________ |
| 129 | `exp-21` | SELinux Context Audit | Telecom & Cloud Defense | 480 | 9m | `10.42.2.30` | `curl` | [ ] | _________ |
| 130 | `exp-22` | eBPF Telemetry Verification | Wireless & RF | 495 | 7m | `10.40.2.31` | `aircrack-ng` | [ ] | _________ |
| 131 | `exp-23` | Firmware Entropy Review | Infrastructure & Kernel | 510 | 8m | `10.41.2.32` | `nmap` | [ ] | _________ |
| 132 | `exp-24` | Bootloader Lock Audit | Telecom & Cloud Defense | 525 | 9m | `10.42.2.33` | `curl` | [ ] | _________ |
| 133 | `exp-25` | UART Debug Exposure Note | Wireless & RF | 540 | 7m | `10.40.2.34` | `aircrack-ng` | [ ] | _________ |
| 134 | `exp-26` | JTAG Access Hardening | Infrastructure & Kernel | 480 | 8m | `10.41.2.35` | `nmap` | [ ] | _________ |
| 135 | `exp-27` | OTA Update Signing Check | Telecom & Cloud Defense | 495 | 9m | `10.42.2.36` | `curl` | [ ] | _________ |
| 136 | `exp-28` | TPM Attestation Review | Wireless & RF | 510 | 7m | `10.40.2.37` | `aircrack-ng` | [ ] | _________ |
| 137 | `exp-29` | Cloud IAM Least Privilege | Infrastructure & Kernel | 525 | 8m | `10.41.2.38` | `nmap` | [ ] | _________ |
| 138 | `exp-30` | Metadata Endpoint Guard | Telecom & Cloud Defense | 540 | 9m | `10.42.2.39` | `curl` | [ ] | _________ |
| 139 | `exp-31` | K8s RBAC Escalation Audit | Wireless & RF | 480 | 7m | `10.40.2.40` | `aircrack-ng` | [ ] | _________ |
| 140 | `exp-32` | Secret Manager Rotation | Infrastructure & Kernel | 495 | 8m | `10.41.2.41` | `nmap` | [ ] | _________ |
| 141 | `exp-33` | Zero-Trust mTLS Check | Telecom & Cloud Defense | 510 | 9m | `10.42.2.42` | `curl` | [ ] | _________ |
| 142 | `exp-34` | Service Mesh Policy Audit | Wireless & RF | 525 | 7m | `10.40.2.43` | `aircrack-ng` | [ ] | _________ |
| 143 | `exp-35` | GraphQL Depth Limit Audit | Infrastructure & Kernel | 540 | 8m | `10.41.2.44` | `nmap` | [ ] | _________ |
| 144 | `exp-36` | gRPC Auth Interceptor Check | Telecom & Cloud Defense | 480 | 9m | `10.42.2.45` | `curl` | [ ] | _________ |
| 145 | `exp-37` | Supply Chain Hash Check | Wireless & RF | 495 | 7m | `10.40.2.46` | `aircrack-ng` | [ ] | _________ |
| 146 | `exp-38` | SBOM Dependency Audit | Infrastructure & Kernel | 510 | 8m | `10.41.2.47` | `nmap` | [ ] | _________ |
| 147 | `exp-39` | Binary Hardening PIE/NX | Telecom & Cloud Defense | 525 | 9m | `10.42.2.48` | `curl` | [ ] | _________ |
| 148 | `exp-40` | ASLR Status Assessment | Wireless & RF | 540 | 7m | `10.40.2.49` | `aircrack-ng` | [ ] | _________ |
| 149 | `exp-41` | Memory Safety Audit | Infrastructure & Kernel | 480 | 8m | `10.41.3.50` | `nmap` | [ ] | _________ |
| 150 | `exp-42` | Side-Channel Timing Note | Telecom & Cloud Defense | 495 | 9m | `10.42.3.51` | `curl` | [ ] | _________ |
| 151 | `exp-43` | HSM Key Separation Audit | Wireless & RF | 510 | 7m | `10.40.3.52` | `aircrack-ng` | [ ] | _________ |
| 152 | `exp-44` | PKI CA Hierarchy Review | Infrastructure & Kernel | 525 | 8m | `10.41.3.53` | `nmap` | [ ] | _________ |
| 153 | `exp-45` | SIEM Alert Tuning Lab | Telecom & Cloud Defense | 540 | 9m | `10.42.3.54` | `curl` | [ ] | _________ |
| 154 | `exp-46` | Lateral Movement Triage | Wireless & RF | 480 | 7m | `10.40.3.55` | `aircrack-ng` | [ ] | _________ |
| 155 | `exp-47` | Egress Filtering Audit | Infrastructure & Kernel | 495 | 8m | `10.41.3.56` | `nmap` | [ ] | _________ |
| 156 | `exp-48` | Data Loss Prevention Check | Telecom & Cloud Defense | 510 | 9m | `10.42.3.57` | `curl` | [ ] | _________ |
| 157 | `exp-49` | Purple Team Validation | Wireless & RF | 525 | 7m | `10.40.3.58` | `aircrack-ng` | [ ] | _________ |
| 158 | `exp-50` | Metro Infrastructure Exam | Infrastructure & Kernel | 540 | 8m | `10.41.3.59` | `nmap` | [ ] | _________ |

#### Printable Workbook Notes — D. Expert Track

**109. WPA2 Handshake Assessment** (`exp-01` · Expert · Wireless & RF · 480 XP · Target: `10.40.1.10` · Tools: `aircrack-ng`)
- *Brief:* Wireless & RF · Target 10.40.1.10
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure aircrack-ng is installed → Inspect wireless radio state → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**110. WPA3 Transition Audit** (`exp-02` · Expert · Infrastructure & Kernel · 495 XP · Target: `10.41.1.11` · Tools: `nmap`)
- *Brief:* Infrastructure & Kernel · Target 10.41.1.11
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure nmap is installed → Audit service surface on 10.41.1.11 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**111. Rogue AP Detection Lab** (`exp-03` · Expert · Telecom & Cloud Defense · 510 XP · Target: `10.42.1.12` · Tools: `curl`)
- *Brief:* Telecom & Cloud Defense · Target 10.42.1.12
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure curl is installed → Inspect edge telemetry on 10.42.1.12 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**112. Evil Twin Signal Triage** (`exp-04` · Expert · Wireless & RF · 525 XP · Target: `10.40.1.13` · Tools: `aircrack-ng`)
- *Brief:* Wireless & RF · Target 10.40.1.13
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure aircrack-ng is installed → Inspect wireless radio state → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**113. BLE Beacon Spoof Review** (`exp-05` · Expert · Infrastructure & Kernel · 540 XP · Target: `10.41.1.14` · Tools: `nmap`)
- *Brief:* Infrastructure & Kernel · Target 10.41.1.14
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure nmap is installed → Audit service surface on 10.41.1.14 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**114. Bluetooth Pairing Audit** (`exp-06` · Expert · Telecom & Cloud Defense · 480 XP · Target: `10.42.1.15` · Tools: `curl`)
- *Brief:* Telecom & Cloud Defense · Target 10.42.1.15
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure curl is installed → Inspect edge telemetry on 10.42.1.15 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**115. NFC Card Policy Review** (`exp-07` · Expert · Wireless & RF · 495 XP · Target: `10.40.1.16` · Tools: `aircrack-ng`)
- *Brief:* Wireless & RF · Target 10.40.1.16
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure aircrack-ng is installed → Inspect wireless radio state → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**116. RF Spectrum Anomaly Check** (`exp-08` · Expert · Infrastructure & Kernel · 510 XP · Target: `10.41.1.17` · Tools: `nmap`)
- *Brief:* Infrastructure & Kernel · Target 10.41.1.17
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure nmap is installed → Audit service surface on 10.41.1.17 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**117. 5G Core Slice Isolation** (`exp-09` · Expert · Telecom & Cloud Defense · 525 XP · Target: `10.42.1.18` · Tools: `curl`)
- *Brief:* Telecom & Cloud Defense · Target 10.42.1.18
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure curl is installed → Inspect edge telemetry on 10.42.1.18 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**118. 4G LTE IMSI Exposure Note** (`exp-10` · Expert · Wireless & RF · 540 XP · Target: `10.40.1.19` · Tools: `aircrack-ng`)
- *Brief:* Wireless & RF · Target 10.40.1.19
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure aircrack-ng is installed → Inspect wireless radio state → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**119. SIP VoIP Signaling Audit** (`exp-11` · Expert · Infrastructure & Kernel · 480 XP · Target: `10.41.1.20` · Tools: `nmap`)
- *Brief:* Infrastructure & Kernel · Target 10.41.1.20
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure nmap is installed → Audit service surface on 10.41.1.20 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**120. BGP Route Hygiene Check** (`exp-12` · Expert · Telecom & Cloud Defense · 495 XP · Target: `10.42.1.21` · Tools: `curl`)
- *Brief:* Telecom & Cloud Defense · Target 10.42.1.21
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure curl is installed → Inspect edge telemetry on 10.42.1.21 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**121. DNSSEC Validation Review** (`exp-13` · Expert · Wireless & RF · 510 XP · Target: `10.40.1.22` · Tools: `aircrack-ng`)
- *Brief:* Wireless & RF · Target 10.40.1.22
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure aircrack-ng is installed → Inspect wireless radio state → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**122. Kernel Namespace Audit** (`exp-14` · Expert · Infrastructure & Kernel · 525 XP · Target: `10.41.1.23` · Tools: `nmap`)
- *Brief:* Infrastructure & Kernel · Target 10.41.1.23
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure nmap is installed → Audit service surface on 10.41.1.23 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**123. Seccomp Profile Review** (`exp-15` · Expert · Telecom & Cloud Defense · 540 XP · Target: `10.42.1.24` · Tools: `curl`)
- *Brief:* Telecom & Cloud Defense · Target 10.42.1.24
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure curl is installed → Inspect edge telemetry on 10.42.1.24 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**124. Cgroups Resource Guard** (`exp-16` · Expert · Wireless & RF · 480 XP · Target: `10.40.1.25` · Tools: `aircrack-ng`)
- *Brief:* Wireless & RF · Target 10.40.1.25
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure aircrack-ng is installed → Inspect wireless radio state → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**125. PRoot Syscall Boundary** (`exp-17` · Expert · Infrastructure & Kernel · 495 XP · Target: `10.41.1.26` · Tools: `nmap`)
- *Brief:* Infrastructure & Kernel · Target 10.41.1.26
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure nmap is installed → Audit service surface on 10.41.1.26 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**126. LD_PRELOAD Risk Audit** (`exp-18` · Expert · Telecom & Cloud Defense · 510 XP · Target: `10.42.1.27` · Tools: `curl`)
- *Brief:* Telecom & Cloud Defense · Target 10.42.1.27
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure curl is installed → Inspect edge telemetry on 10.42.1.27 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**127. Capability Drop Review** (`exp-19` · Expert · Wireless & RF · 525 XP · Target: `10.40.1.28` · Tools: `aircrack-ng`)
- *Brief:* Wireless & RF · Target 10.40.1.28
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure aircrack-ng is installed → Inspect wireless radio state → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**128. AppArmor Policy Check** (`exp-20` · Expert · Infrastructure & Kernel · 540 XP · Target: `10.41.1.29` · Tools: `nmap`)
- *Brief:* Infrastructure & Kernel · Target 10.41.1.29
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure nmap is installed → Audit service surface on 10.41.1.29 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**129. SELinux Context Audit** (`exp-21` · Expert · Telecom & Cloud Defense · 480 XP · Target: `10.42.2.30` · Tools: `curl`)
- *Brief:* Telecom & Cloud Defense · Target 10.42.2.30
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure curl is installed → Inspect edge telemetry on 10.42.2.30 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**130. eBPF Telemetry Verification** (`exp-22` · Expert · Wireless & RF · 495 XP · Target: `10.40.2.31` · Tools: `aircrack-ng`)
- *Brief:* Wireless & RF · Target 10.40.2.31
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure aircrack-ng is installed → Inspect wireless radio state → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**131. Firmware Entropy Review** (`exp-23` · Expert · Infrastructure & Kernel · 510 XP · Target: `10.41.2.32` · Tools: `nmap`)
- *Brief:* Infrastructure & Kernel · Target 10.41.2.32
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure nmap is installed → Audit service surface on 10.41.2.32 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**132. Bootloader Lock Audit** (`exp-24` · Expert · Telecom & Cloud Defense · 525 XP · Target: `10.42.2.33` · Tools: `curl`)
- *Brief:* Telecom & Cloud Defense · Target 10.42.2.33
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure curl is installed → Inspect edge telemetry on 10.42.2.33 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**133. UART Debug Exposure Note** (`exp-25` · Expert · Wireless & RF · 540 XP · Target: `10.40.2.34` · Tools: `aircrack-ng`)
- *Brief:* Wireless & RF · Target 10.40.2.34
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure aircrack-ng is installed → Inspect wireless radio state → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**134. JTAG Access Hardening** (`exp-26` · Expert · Infrastructure & Kernel · 480 XP · Target: `10.41.2.35` · Tools: `nmap`)
- *Brief:* Infrastructure & Kernel · Target 10.41.2.35
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure nmap is installed → Audit service surface on 10.41.2.35 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**135. OTA Update Signing Check** (`exp-27` · Expert · Telecom & Cloud Defense · 495 XP · Target: `10.42.2.36` · Tools: `curl`)
- *Brief:* Telecom & Cloud Defense · Target 10.42.2.36
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure curl is installed → Inspect edge telemetry on 10.42.2.36 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**136. TPM Attestation Review** (`exp-28` · Expert · Wireless & RF · 510 XP · Target: `10.40.2.37` · Tools: `aircrack-ng`)
- *Brief:* Wireless & RF · Target 10.40.2.37
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure aircrack-ng is installed → Inspect wireless radio state → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**137. Cloud IAM Least Privilege** (`exp-29` · Expert · Infrastructure & Kernel · 525 XP · Target: `10.41.2.38` · Tools: `nmap`)
- *Brief:* Infrastructure & Kernel · Target 10.41.2.38
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure nmap is installed → Audit service surface on 10.41.2.38 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**138. Metadata Endpoint Guard** (`exp-30` · Expert · Telecom & Cloud Defense · 540 XP · Target: `10.42.2.39` · Tools: `curl`)
- *Brief:* Telecom & Cloud Defense · Target 10.42.2.39
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure curl is installed → Inspect edge telemetry on 10.42.2.39 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**139. K8s RBAC Escalation Audit** (`exp-31` · Expert · Wireless & RF · 480 XP · Target: `10.40.2.40` · Tools: `aircrack-ng`)
- *Brief:* Wireless & RF · Target 10.40.2.40
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure aircrack-ng is installed → Inspect wireless radio state → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**140. Secret Manager Rotation** (`exp-32` · Expert · Infrastructure & Kernel · 495 XP · Target: `10.41.2.41` · Tools: `nmap`)
- *Brief:* Infrastructure & Kernel · Target 10.41.2.41
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure nmap is installed → Audit service surface on 10.41.2.41 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**141. Zero-Trust mTLS Check** (`exp-33` · Expert · Telecom & Cloud Defense · 510 XP · Target: `10.42.2.42` · Tools: `curl`)
- *Brief:* Telecom & Cloud Defense · Target 10.42.2.42
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure curl is installed → Inspect edge telemetry on 10.42.2.42 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**142. Service Mesh Policy Audit** (`exp-34` · Expert · Wireless & RF · 525 XP · Target: `10.40.2.43` · Tools: `aircrack-ng`)
- *Brief:* Wireless & RF · Target 10.40.2.43
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure aircrack-ng is installed → Inspect wireless radio state → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**143. GraphQL Depth Limit Audit** (`exp-35` · Expert · Infrastructure & Kernel · 540 XP · Target: `10.41.2.44` · Tools: `nmap`)
- *Brief:* Infrastructure & Kernel · Target 10.41.2.44
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure nmap is installed → Audit service surface on 10.41.2.44 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**144. gRPC Auth Interceptor Check** (`exp-36` · Expert · Telecom & Cloud Defense · 480 XP · Target: `10.42.2.45` · Tools: `curl`)
- *Brief:* Telecom & Cloud Defense · Target 10.42.2.45
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure curl is installed → Inspect edge telemetry on 10.42.2.45 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**145. Supply Chain Hash Check** (`exp-37` · Expert · Wireless & RF · 495 XP · Target: `10.40.2.46` · Tools: `aircrack-ng`)
- *Brief:* Wireless & RF · Target 10.40.2.46
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure aircrack-ng is installed → Inspect wireless radio state → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**146. SBOM Dependency Audit** (`exp-38` · Expert · Infrastructure & Kernel · 510 XP · Target: `10.41.2.47` · Tools: `nmap`)
- *Brief:* Infrastructure & Kernel · Target 10.41.2.47
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure nmap is installed → Audit service surface on 10.41.2.47 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**147. Binary Hardening PIE/NX** (`exp-39` · Expert · Telecom & Cloud Defense · 525 XP · Target: `10.42.2.48` · Tools: `curl`)
- *Brief:* Telecom & Cloud Defense · Target 10.42.2.48
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure curl is installed → Inspect edge telemetry on 10.42.2.48 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**148. ASLR Status Assessment** (`exp-40` · Expert · Wireless & RF · 540 XP · Target: `10.40.2.49` · Tools: `aircrack-ng`)
- *Brief:* Wireless & RF · Target 10.40.2.49
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure aircrack-ng is installed → Inspect wireless radio state → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**149. Memory Safety Audit** (`exp-41` · Expert · Infrastructure & Kernel · 480 XP · Target: `10.41.3.50` · Tools: `nmap`)
- *Brief:* Infrastructure & Kernel · Target 10.41.3.50
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure nmap is installed → Audit service surface on 10.41.3.50 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**150. Side-Channel Timing Note** (`exp-42` · Expert · Telecom & Cloud Defense · 495 XP · Target: `10.42.3.51` · Tools: `curl`)
- *Brief:* Telecom & Cloud Defense · Target 10.42.3.51
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure curl is installed → Inspect edge telemetry on 10.42.3.51 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**151. HSM Key Separation Audit** (`exp-43` · Expert · Wireless & RF · 510 XP · Target: `10.40.3.52` · Tools: `aircrack-ng`)
- *Brief:* Wireless & RF · Target 10.40.3.52
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure aircrack-ng is installed → Inspect wireless radio state → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**152. PKI CA Hierarchy Review** (`exp-44` · Expert · Infrastructure & Kernel · 525 XP · Target: `10.41.3.53` · Tools: `nmap`)
- *Brief:* Infrastructure & Kernel · Target 10.41.3.53
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure nmap is installed → Audit service surface on 10.41.3.53 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**153. SIEM Alert Tuning Lab** (`exp-45` · Expert · Telecom & Cloud Defense · 540 XP · Target: `10.42.3.54` · Tools: `curl`)
- *Brief:* Telecom & Cloud Defense · Target 10.42.3.54
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure curl is installed → Inspect edge telemetry on 10.42.3.54 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**154. Lateral Movement Triage** (`exp-46` · Expert · Wireless & RF · 480 XP · Target: `10.40.3.55` · Tools: `aircrack-ng`)
- *Brief:* Wireless & RF · Target 10.40.3.55
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure aircrack-ng is installed → Inspect wireless radio state → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**155. Egress Filtering Audit** (`exp-47` · Expert · Infrastructure & Kernel · 495 XP · Target: `10.41.3.56` · Tools: `nmap`)
- *Brief:* Infrastructure & Kernel · Target 10.41.3.56
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure nmap is installed → Audit service surface on 10.41.3.56 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**156. Data Loss Prevention Check** (`exp-48` · Expert · Telecom & Cloud Defense · 510 XP · Target: `10.42.3.57` · Tools: `curl`)
- *Brief:* Telecom & Cloud Defense · Target 10.42.3.57
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure curl is installed → Inspect edge telemetry on 10.42.3.57 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**157. Purple Team Validation** (`exp-49` · Expert · Wireless & RF · 525 XP · Target: `10.40.3.58` · Tools: `aircrack-ng`)
- *Brief:* Wireless & RF · Target 10.40.3.58
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure aircrack-ng is installed → Inspect wireless radio state → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**158. Metro Infrastructure Exam** (`exp-50` · Expert · Infrastructure & Kernel · 540 XP · Target: `10.41.3.59` · Tools: `nmap`)
- *Brief:* Infrastructure & Kernel · Target 10.41.3.59
- *Objectives:* Enter NetHunter rootless mode (nh) → Ensure nmap is installed → Audit service surface on 10.41.3.59 → Submit verification flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

### E. FTP & MySQL — Beginner (10 Levels)

10 guided Beginner challenges teaching ftp and mysql CLI essentials.

| # | ID | Title | Category | XP | Est. | Target IP(s) | Packages | Done | Grade / Pts |
|---:|---|---|---|---|---:|---|---|:---:|---|
| 201 | `fm-beg-01` | FM-B01 · Anonymous FTP First Listing | FTP & MySQL · Beginner | 130 | 3m | `10.10.61.11` | `ftp` | [ ] | _________ |
| 202 | `fm-beg-02` | FM-B02 · Pull a File With FTP get | FTP & MySQL · Beginner | 135 | 3m | `10.10.61.12` | `ftp` | [ ] | _________ |
| 203 | `fm-beg-03` | FM-B03 · FTP Login With Credentials | FTP & MySQL · Beginner | 140 | 3m | `10.10.61.13` | `ftp` | [ ] | _________ |
| 204 | `fm-beg-04` | FM-B04 · FTP Banner Check (-n -v) | FTP & MySQL · Beginner | 140 | 3m | `10.10.61.14` | `ftp` | [ ] | _________ |
| 205 | `fm-beg-05` | FM-B05 · Binary Transfer & File Check | FTP & MySQL · Beginner | 145 | 3m | `10.10.61.15` | `ftp` | [ ] | _________ |
| 206 | `fm-beg-06` | FM-B06 · Install MySQL & List Databases | FTP & MySQL · Beginner | 135 | 3m | `10.10.61.21` | `mysql` | [ ] | _________ |
| 207 | `fm-beg-07` | FM-B07 · Select Database & Show Tables | FTP & MySQL · Beginner | 140 | 3m | `10.10.61.22` | `mysql` | [ ] | _________ |
| 208 | `fm-beg-08` | FM-B08 · Inspect Columns With DESCRIBE | FTP & MySQL · Beginner | 145 | 3m | `10.10.61.23` | `mysql` | [ ] | _________ |
| 209 | `fm-beg-09` | FM-B09 · Filter Rows With WHERE | FTP & MySQL · Beginner | 150 | 3m | `10.10.61.24` | `mysql` | [ ] | _________ |
| 210 | `fm-beg-10` | FM-B10 · Check MySQL Version & User | FTP & MySQL · Beginner | 155 | 3m | `10.10.61.25` | `mysql` | [ ] | _________ |

#### Printable Workbook Notes — E. FTP & MySQL — Beginner

**201. FM-B01 · Anonymous FTP First Listing** (`fm-beg-01` · Beginner · FTP & MySQL · Beginner · 130 XP · Target: `10.10.61.11` · Tools: `ftp`)
- *Brief:* Beginner · Install ftp, connect anonymously, and list remote files.
- *Objectives:* Install the ftp package → Read files via FTP client → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**202. FM-B02 · Pull a File With FTP get** (`fm-beg-02` · Beginner · FTP & MySQL · Beginner · 135 XP · Target: `10.10.61.12` · Tools: `ftp`)
- *Brief:* Beginner · Download notice.txt into your local Termux directory.
- *Objectives:* Install ftp → Download notice.txt via FTP get → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**203. FM-B03 · FTP Login With Credentials** (`fm-beg-03` · Beginner · FTP & MySQL · Beginner · 140 XP · Target: `10.10.61.13` · Tools: `ftp`)
- *Brief:* Beginner · Authenticate with -u and --pass to view staff notes.
- *Objectives:* Install ftp → Authenticate as trainee → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**204. FM-B04 · FTP Banner Check (-n -v)** (`fm-beg-04` · Beginner · FTP & MySQL · Beginner · 140 XP · Target: `10.10.61.14` · Tools: `ftp`)
- *Brief:* Beginner · Capture FTP service metadata without auto-login.
- *Objectives:* Run ftp with -n flag → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**205. FM-B05 · Binary Transfer & File Check** (`fm-beg-05` · Beginner · FTP & MySQL · Beginner · 145 XP · Target: `10.10.61.15` · Tools: `ftp`)
- *Brief:* Beginner · Switch to binary mode and download release.bin.
- *Objectives:* Switch to binary mode and fetch file → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**206. FM-B06 · Install MySQL & List Databases** (`fm-beg-06` · Beginner · FTP & MySQL · Beginner · 135 XP · Target: `10.10.61.21` · Tools: `mysql`)
- *Brief:* Beginner · Connect with mysql CLI and run SHOW DATABASES.
- *Objectives:* Install the mysql package → Execute SHOW DATABASES → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**207. FM-B07 · Select Database & Show Tables** (`fm-beg-07` · Beginner · FTP & MySQL · Beginner · 140 XP · Target: `10.10.61.22` · Tools: `mysql`)
- *Brief:* Beginner · Use -D and SHOW TABLES to map a database schema.
- *Objectives:* Install mysql → Run SHOW TABLES with -D inventory → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**208. FM-B08 · Inspect Columns With DESCRIBE** (`fm-beg-08` · Beginner · FTP & MySQL · Beginner · 145 XP · Target: `10.10.61.23` · Tools: `mysql`)
- *Brief:* Beginner · Learn table structure before selecting specific columns.
- *Objectives:* Run DESCRIBE on assets table → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**209. FM-B09 · Filter Rows With WHERE** (`fm-beg-09` · Beginner · FTP & MySQL · Beginner · 150 XP · Target: `10.10.61.24` · Tools: `mysql`)
- *Brief:* Beginner · Target a single record using SQL WHERE filtering.
- *Objectives:* Filter tickets using WHERE → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**210. FM-B10 · Check MySQL Version & User** (`fm-beg-10` · Beginner · FTP & MySQL · Beginner · 155 XP · Target: `10.10.61.25` · Tools: `mysql`)
- *Brief:* Beginner · Use SELECT VERSION() and SELECT USER() for auditing.
- *Objectives:* Run SELECT VERSION() → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

### F. FTP & MySQL — Novice (10 Levels)

10 Novice challenges covering alternate ports, passive mode, mget, put, batch TSV, LIKE, grants, and variables.

| # | ID | Title | Category | XP | Est. | Target IP(s) | Packages | Done | Grade / Pts |
|---:|---|---|---|---|---:|---|---|:---:|---|
| 211 | `fm-nov-01` | FM-N01 · Non-Standard FTP Port (-P) | FTP & MySQL · Novice | 240 | 4m | `10.10.62.11` | `nmap, ftp` | [ ] | _________ |
| 212 | `fm-nov-02` | FM-N02 · Passive-Only Firewall FTP | FTP & MySQL · Novice | 250 | 4m | `10.10.62.12` | `ftp` | [ ] | _________ |
| 213 | `fm-nov-03` | FM-N03 · Bulk Download With mget | FTP & MySQL · Novice | 255 | 4m | `10.10.62.13` | `ftp` | [ ] | _________ |
| 214 | `fm-nov-04` | FM-N04 · Writable FTP Drop Audit (put) | FTP & MySQL · Novice | 265 | 4m | `10.10.62.14` | `ftp` | [ ] | _________ |
| 215 | `fm-nov-05` | FM-N05 · FTP Debug Trace & URI Login | FTP & MySQL · Novice | 265 | 4m | `10.10.62.15` | `ftp` | [ ] | _________ |
| 216 | `fm-nov-06` | FM-N06 · MySQL Non-Standard Port (-P) | FTP & MySQL · Novice | 255 | 4m | `10.10.62.21` | `nmap, mysql` | [ ] | _________ |
| 217 | `fm-nov-07` | FM-N07 · Batch TSV Export (-B -N) | FTP & MySQL · Novice | 260 | 4m | `10.10.62.22` | `mysql` | [ ] | _________ |
| 218 | `fm-nov-08` | FM-N08 · SQL LIKE Wildcard Hunting | FTP & MySQL · Novice | 265 | 4m | `10.10.62.23` | `mysql` | [ ] | _________ |
| 219 | `fm-nov-09` | FM-N09 · Audit Account Privileges (SHOW GRANTS) | FTP & MySQL · Novice | 270 | 4m | `10.10.62.24` | `mysql` | [ ] | _________ |
| 220 | `fm-nov-10` | FM-N10 · Read-Only Sandbox Policy Check | FTP & MySQL · Novice | 275 | 4m | `10.10.62.25` | `mysql` | [ ] | _________ |

#### Printable Workbook Notes — F. FTP & MySQL — Novice

**211. FM-N01 · Non-Standard FTP Port (-P)** (`fm-nov-01` · Intermediate · FTP & MySQL · Novice · 240 XP · Target: `10.10.62.11` · Tools: `nmap, ftp`)
- *Brief:* Novice · Discover FTP running on port 2121 with nmap and connect.
- *Objectives:* Scan 10.10.62.11 → Connect on port 2121 with -P → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**212. FM-N02 · Passive-Only Firewall FTP** (`fm-nov-02` · Intermediate · FTP & MySQL · Novice · 250 XP · Target: `10.10.62.12` · Tools: `ftp`)
- *Brief:* Novice · Diagnose a 425 Active mode failure and fix with -p.
- *Objectives:* Use passive flag -p with ftp → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**213. FM-N03 · Bulk Download With mget** (`fm-nov-03` · Intermediate · FTP & MySQL · Novice · 255 XP · Target: `10.10.62.13` · Tools: `ftp`)
- *Brief:* Novice · Pull matching .cfg files with mget and grep the flag.
- *Objectives:* Use mget to pull config files → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**214. FM-N04 · Writable FTP Drop Audit (put)** (`fm-nov-04` · Intermediate · FTP & MySQL · Novice · 265 XP · Target: `10.10.62.14` · Tools: `ftp`)
- *Brief:* Novice · Upload a local proof file to verify write-permission exposure.
- *Objectives:* Create local proof.txt → Upload via FTP put → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**215. FM-N05 · FTP Debug Trace & URI Login** (`fm-nov-05` · Intermediate · FTP & MySQL · Novice · 265 XP · Target: `10.10.62.15` · Tools: `ftp`)
- *Brief:* Novice · Use user:pass@host URI syntax and -d control debugging.
- *Objectives:* Run ftp with debug flag -d → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**216. FM-N06 · MySQL Non-Standard Port (-P)** (`fm-nov-06` · Intermediate · FTP & MySQL · Novice · 255 XP · Target: `10.10.62.21` · Tools: `nmap, mysql`)
- *Brief:* Novice · Scan for MySQL on 3307 and query the ledger table.
- *Objectives:* Scan 10.10.62.21 → Query MySQL on port 3307 → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**217. FM-N07 · Batch TSV Export (-B -N)** (`fm-nov-07` · Intermediate · FTP & MySQL · Novice · 260 XP · Target: `10.10.62.22` · Tools: `mysql`)
- *Brief:* Novice · Export clean tab-separated records without headers for piping.
- *Objectives:* Run mysql in batch mode (-B) → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**218. FM-N08 · SQL LIKE Wildcard Hunting** (`fm-nov-08` · Intermediate · FTP & MySQL · Novice · 265 XP · Target: `10.10.62.23` · Tools: `mysql`)
- *Brief:* Novice · Search large config tables using WHERE key LIKE pattern.
- *Objectives:* Use SQL LIKE filter → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**219. FM-N09 · Audit Account Privileges (SHOW GRANTS)** (`fm-nov-09` · Intermediate · FTP & MySQL · Novice · 270 XP · Target: `10.10.62.24` · Tools: `mysql`)
- *Brief:* Novice · Check over-privileged DB users using SHOW GRANTS.
- *Objectives:* Run SHOW GRANTS → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**220. FM-N10 · Read-Only Sandbox Policy Check** (`fm-nov-10` · Intermediate · FTP & MySQL · Novice · 275 XP · Target: `10.10.62.25` · Tools: `mysql`)
- *Brief:* Novice · Test SSL & server variables using SHOW VARIABLES.
- *Objectives:* Run SHOW VARIABLES → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

### G. FTP & MySQL — Expert (10 Levels)

10 Expert challenges combining dual-protocol pivoting, TLS enforcement, encoding recovery, and capstone auditing.

| # | ID | Title | Category | XP | Est. | Target IP(s) | Packages | Done | Grade / Pts |
|---:|---|---|---|---|---:|---|---|:---:|---|
| 221 | `fm-exp-01` | FM-E01 · FTP Leak Pivots to MySQL | FTP & MySQL · Expert | 460 | 6m | `10.10.63.11` | `ftp, mysql` | [ ] | _________ |
| 222 | `fm-exp-02` | FM-E02 · Enforce TLS With --ssl-mode=REQUIRED | FTP & MySQL · Expert | 470 | 6m | `10.10.63.12` | `mysql` | [ ] | _________ |
| 223 | `fm-exp-03` | FM-E03 · Non-Default FTP + Non-Default MySQL | FTP & MySQL · Expert | 480 | 7m | `10.10.63.13` | `nmap, ftp, mysql` | [ ] | _________ |
| 224 | `fm-exp-04` | FM-E04 · MySQL Batch Pipeline Into grep | FTP & MySQL · Expert | 485 | 6m | `10.10.63.14` | `mysql` | [ ] | _________ |
| 225 | `fm-exp-05` | FM-E05 · Encoded FTP Backup Recovery | FTP & MySQL · Expert | 490 | 6m | `10.10.63.15` | `ftp` | [ ] | _________ |
| 226 | `fm-exp-06` | FM-E06 · Multi-Schema MySQL Pivoting | FTP & MySQL · Expert | 495 | 6m | `10.10.63.16` | `mysql` | [ ] | _________ |
| 227 | `fm-exp-07` | FM-E07 · Exfil Report Back to FTP Drop | FTP & MySQL · Expert | 500 | 7m | `10.10.63.17` | `ftp, mysql` | [ ] | _________ |
| 228 | `fm-exp-08` | FM-E08 · MySQL Verbose Schema Audit + TLS | FTP & MySQL · Expert | 510 | 7m | `10.10.63.18` | `mysql` | [ ] | _________ |
| 229 | `fm-exp-09` | FM-E09 · FTP Credential Matrix + FTPS Status | FTP & MySQL · Expert | 515 | 7m | `10.10.63.19` | `ftp, mysql` | [ ] | _________ |
| 230 | `fm-exp-10` | FM-E10 · Capstone: Dual-Protocol Red/Blue Audit | FTP & MySQL · Expert | 550 | 8m | `10.10.63.20` | `nmap, ftp, mysql` | [ ] | _________ |

#### Printable Workbook Notes — G. FTP & MySQL — Expert

**221. FM-E01 · FTP Leak Pivots to MySQL** (`fm-exp-01` · Expert · FTP & MySQL · Expert · 460 XP · Target: `10.10.63.11` · Tools: `ftp, mysql`)
- *Brief:* Expert · Pull db_creds.env from anonymous FTP, then log into MySQL.
- *Objectives:* Read db_creds.env via FTP → Query vault via MySQL → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**222. FM-E02 · Enforce TLS With --ssl-mode=REQUIRED** (`fm-exp-02` · Expert · FTP & MySQL · Expert · 470 XP · Target: `10.10.63.12` · Tools: `mysql`)
- *Brief:* Expert · Authenticate to a hardened MySQL node requiring TLS.
- *Objectives:* Connect with --ssl-mode=REQUIRED → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**223. FM-E03 · Non-Default FTP + Non-Default MySQL** (`fm-exp-03` · Expert · FTP & MySQL · Expert · 480 XP · Target: `10.10.63.13` · Tools: `nmap, ftp, mysql`)
- *Brief:* Expert · Enumerate dual high ports via nmap and pivot between both.
- *Objectives:* Scan 10.10.63.13 → Fetch svc.conf from port 2122 → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**224. FM-E04 · MySQL Batch Pipeline Into grep** (`fm-exp-04` · Expert · FTP & MySQL · Expert · 485 XP · Target: `10.10.63.14` · Tools: `mysql`)
- *Brief:* Expert · Pipe -B -N TSV output into grep to isolate a secret row.
- *Objectives:* Pipe mysql -B -N into grep → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**225. FM-E05 · Encoded FTP Backup Recovery** (`fm-exp-05` · Expert · FTP & MySQL · Expert · 490 XP · Target: `10.10.63.15` · Tools: `ftp`)
- *Brief:* Expert · Pull a Base64-encoded FTP backup and decode locally.
- *Objectives:* Download secret.b64 via FTP → Decode with base64 -d → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**226. FM-E06 · Multi-Schema MySQL Pivoting** (`fm-exp-06` · Expert · FTP & MySQL · Expert · 495 XP · Target: `10.10.63.16` · Tools: `mysql`)
- *Brief:* Expert · Chain USE, SHOW TABLES, and DESCRIBE across databases.
- *Objectives:* Query corp_internal schema → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**227. FM-E07 · Exfil Report Back to FTP Drop** (`fm-exp-07` · Expert · FTP & MySQL · Expert · 500 XP · Target: `10.10.63.17` · Tools: `ftp, mysql`)
- *Brief:* Expert · Query MySQL to TSV and upload audit report via FTP put.
- *Objectives:* Export report.tsv with mysql -B → Upload report.tsv with ftp put → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**228. FM-E08 · MySQL Verbose Schema Audit + TLS** (`fm-exp-08` · Expert · FTP & MySQL · Expert · 510 XP · Target: `10.10.63.18` · Tools: `mysql`)
- *Brief:* Expert · Audit grants, variables, and TLS status in one command.
- *Objectives:* Run TLS audit on port 3309 → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**229. FM-E09 · FTP Credential Matrix + FTPS Status** (`fm-exp-09` · Expert · FTP & MySQL · Expert · 515 XP · Target: `10.10.63.19` · Tools: `ftp, mysql`)
- *Brief:* Expert · Pull a rotated password file via FTPS-ready passive FTP.
- *Objectives:* Fetch rotation.sql via FTP → Query iam.keys via MySQL → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

**230. FM-E10 · Capstone: Dual-Protocol Red/Blue Audit** (`fm-exp-10` · Expert · FTP & MySQL · Expert · 550 XP · Target: `10.10.63.20` · Tools: `nmap, ftp, mysql`)
- *Brief:* Expert · Full recon, FTP mget, TLS MySQL WHERE/LIKE, and flag submit.
- *Objectives:* Scan 10.10.63.20 → Pull .ini files via FTP port 2125 → Query capstone.audit via TLS MySQL → Submit flag
- *Status:* [ ] Completed &nbsp;&nbsp; *Date:* ____________ &nbsp;&nbsp; *Grade:* ____ &nbsp;&nbsp; *Points:* ________ &nbsp;&nbsp; *Time:* ______
- *Key Commands Used:* ________________________________________________________________________________
- *Flag / Finding:* ______________________________________ &nbsp;&nbsp; *Defensive Fix:* ___________________________
- *Notes:*
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________
  _______________________________________________________________________________________________

<div style="page-break-inside: avoid;"></div>

---

## Final Reference & Capstone Notes

_______________________________________________________________________________________________

_______________________________________________________________________________________________

_______________________________________________________________________________________________

_______________________________________________________________________________________________

_______________________________________________________________________________________________

*Generated for **RootShell: NetHunter (Beta)** — 188 levels, 27 lessons, 37 tool manuals, 43 packages.*
