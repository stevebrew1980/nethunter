import type { CommandVariable } from './academyTypes';

export interface ExampleEnrichment {
  useCase: string;
  variables: CommandVariable[];
}

/**
 * Rich usage-case scenarios and complete variable-by-variable explanations keyed by
 * exact command string (or unique command prefix). Keeps lesson/tool files compact
 * while delivering deep color-coded teaching breakdowns on every key example.
 */
const EXAMPLE_DETAILS: Record<string, ExampleEnrichment> = {
  // ── Nmap ──
  'nmap -sn 10.10.14.0/24': {
    useCase: 'First step on any newly scoped office LAN or home lab: discover which IP addresses are alive before spending time scanning 65,535 ports on empty addresses.',
    variables: [
      { token: 'nmap', role: 'command', meaning: 'Starts Network Mapper to probe hosts and services.' },
      { token: '-sn', role: 'option', meaning: 'Host discovery only ("ping scan") — skips port scanning for fast, low-noise sweeps.' },
      { token: '10.10.14.0/24', role: 'argument', meaning: 'Target CIDR subnet (256 addresses from 10.10.14.0 to 10.10.14.255). Replace with your own lab range.' },
    ],
  },
  'nmap -sV 10.10.14.2': {
    useCase: 'Standard unprivileged service audit inside Termux when you need exact software names and version numbers (nginx, OpenSSH, Apache) to check for outdated components.',
    variables: [
      { token: 'nmap', role: 'command', meaning: 'Runs the network scanner.' },
      { token: '-sV', role: 'option', meaning: 'Version detection — sends lightweight probes to open ports to identify running software and versions.' },
      { token: '10.10.14.2', role: 'argument', meaning: 'Single target host IPv4 address from your authorized lab scope.' },
    ],
  },
  'nmap -sC -sV -p- -T4 -oA lab_full 10.10.14.2': {
    useCase: 'Comprehensive baseline scan of an authorized single server when you cannot afford to miss non-standard high ports (like an admin panel on port 18080) and need saved evidence for reporting.',
    variables: [
      { token: 'nmap', role: 'command', meaning: 'Network scanning executable.' },
      { token: '-sC', role: 'option', meaning: 'Runs Nmap’s default safe NSE discovery scripts (HTTP titles, TLS cert names, SMB info).' },
      { token: '-sV', role: 'option', meaning: 'Detects exact service names and version banners on every open port.' },
      { token: '-p-', role: 'option', meaning: 'Shorthand for -p 1-65535 (scans ALL TCP ports instead of only the top 1,000).' },
      { token: '-T4', role: 'option', meaning: 'Aggressive timing template — fast on stable LANs/labs (drop to -T3 over slow VPNs).' },
      { token: '-oA', role: 'option', meaning: 'Outputs results in all 3 formats simultaneously (.nmap, .gnmap, .xml).' },
      { token: 'lab_full', role: 'argument', meaning: 'Base filename prefix created in your current directory (change per target host).' },
      { token: '10.10.14.2', role: 'argument', meaning: 'Target IPv4 address being audited.' },
    ],
  },
  'sudo nmap -sU --top-ports 25 -sV 10.10.14.2': {
    useCase: 'Essential follow-up scan to uncover frequently overlooked UDP services like SNMP (161), TFTP (69), or NTP (123) that TCP scans completely miss.',
    variables: [
      { token: 'sudo', role: 'command', meaning: 'Elevates privileges because raw UDP socket probes require root.' },
      { token: 'nmap', role: 'command', meaning: 'Network mapper binary.' },
      { token: '-sU', role: 'option', meaning: 'Enables UDP scanning instead of default TCP.' },
      { token: '--top-ports', role: 'option', meaning: 'Limits scan to the N most common UDP ports so it finishes in seconds rather than hours.' },
      { token: '25', role: 'argument', meaning: 'Number of top common UDP ports to probe (increase to 100 for thorough internal audits).' },
      { token: '-sV', role: 'option', meaning: 'Sends protocol-specific probes to identify responding UDP daemons.' },
      { token: '10.10.14.2', role: 'argument', meaning: 'Target lab IP address.' },
    ],
  },
  'nmap -p- --min-rate 1000 -T4 -oN ports.txt 10.10.14.2': {
    useCase: 'Stage 1 of the fast two-pass professional Nmap workflow: find every open TCP port quickly first, then run deep scripts ONLY against the ports discovered.',
    variables: [
      { token: 'nmap', role: 'command', meaning: 'Runs Network Mapper.' },
      { token: '-p-', role: 'option', meaning: 'Covers every TCP port from 1 to 65535.' },
      { token: '--min-rate', role: 'option', meaning: 'Forces Nmap to send at least N packets per second (avoid on fragile IoT/OT devices).' },
      { token: '1000', role: 'argument', meaning: 'Target minimum packets/second rate.' },
      { token: '-T4', role: 'option', meaning: 'Faster timeout handling suited to responsive LANs.' },
      { token: '-oN', role: 'option', meaning: 'Saves readable normal text output to disk.' },
      { token: 'ports.txt', role: 'argument', meaning: 'Output report filename.' },
      { token: '10.10.14.2', role: 'argument', meaning: 'Target host IP.' },
    ],
  },
  'nmap -sC -sV -p 22,80,8080 -oA target_detail 10.10.14.2': {
    useCase: 'Stage 2 of the two-pass workflow: focus heavy version detection and safe NSE scripts strictly on open ports discovered in Stage 1.',
    variables: [
      { token: 'nmap', role: 'command', meaning: 'Runs Network Mapper.' },
      { token: '-sC', role: 'option', meaning: 'Default safe scripts (banners, titles, cert CN/SAN, SSH host keys).' },
      { token: '-sV', role: 'option', meaning: 'Service and version detection.' },
      { token: '-p', role: 'option', meaning: 'Restricts probing to the specified port list.' },
      { token: '22,80,8080', role: 'argument', meaning: 'Comma-separated open ports discovered during your initial sweep.' },
      { token: '-oA', role: 'option', meaning: 'Saves .nmap, .gnmap, and .xml reports together.' },
      { token: 'target_detail', role: 'argument', meaning: 'Filename prefix for all generated report files.' },
      { token: '10.10.14.2', role: 'argument', meaning: 'Target IPv4 address.' },
    ],
  },

  // ── Metasploit ──
  'msfconsole -q -x "search type:auxiliary smb_version; exit"': {
    useCase: 'Quickly query Metasploit’s module database from bash scripts or terminals without waiting inside an interactive session.',
    variables: [
      { token: 'msfconsole', role: 'command', meaning: 'Launches the Metasploit command-line framework.' },
      { token: '-q', role: 'option', meaning: 'Quiet mode — skips the large ASCII banner for fast, readable startup.' },
      { token: '-x', role: 'option', meaning: 'Executes one or more semicolon-separated Metasploit commands automatically.' },
      { token: '"search type:auxiliary smb_version; exit"', role: 'string', meaning: 'Filters specifically for non-destructive auxiliary SMB version scanners, then exits cleanly.' },
    ],
  },
  'use auxiliary/scanner/smb/smb_version && set RHOSTS 10.10.14.0/24 && run': {
    useCase: 'Internal corporate/lab audit to map Windows and Samba OS build versions across a subnet without modifying any host or risking crashes.',
    variables: [
      { token: 'use', role: 'command', meaning: 'Loads a Metasploit module into your active context.' },
      { token: 'auxiliary/scanner/smb/smb_version', role: 'argument', meaning: 'Module path for passive-style SMB version fingerprinting.' },
      { token: '&&', role: 'operator', meaning: 'Chains the next command (in Metasploit, press Enter between lines).' },
      { token: 'set', role: 'command', meaning: 'Assigns a configuration variable inside the active module.' },
      { token: 'RHOSTS', role: 'variable', meaning: 'Metasploit’s variable for Remote Host(s) — accepts one IP, CIDR, or file:// list.' },
      { token: '10.10.14.0/24', role: 'argument', meaning: 'Authorized subnet range to fingerprint.' },
      { token: 'run', role: 'command', meaning: 'Executes the configured scanner module.' },
    ],
  },
  'use exploit/multi/handler && set payload linux/x64/meterpreter/reverse_tcp && set LHOST 10.10.0.42 && set LPORT 4444 && run': {
    useCase: 'Setting up a local listener inside an isolated training lab to receive an authorized callback test payload and inspect Meterpreter session commands.',
    variables: [
      { token: 'exploit/multi/handler', role: 'argument', meaning: 'Universal Metasploit listener module that catches incoming lab callbacks.' },
      { token: 'payload', role: 'argument', meaning: 'Specifies the exact callback protocol/architecture matching your test binary.' },
      { token: 'linux/x64/meterpreter/reverse_tcp', role: 'argument', meaning: '64-bit Linux Meterpreter payload connecting back over TCP.' },
      { token: 'LHOST', role: 'variable', meaning: 'Local Host IP where your listener binds (use your VPN tun0 IP on lab platforms).' },
      { token: '10.10.0.42', role: 'argument', meaning: 'Your workstation or lab tunnel IPv4 address.' },
      { token: 'LPORT', role: 'variable', meaning: 'Local TCP Port listening for the incoming connection.' },
      { token: '4444', role: 'argument', meaning: 'Port number (pick an allowed port such as 443 or 8443 if testing egress rules).' },
    ],
  },

  // ── Aircrack-ng ──
  'sudo airmon-ng check kill && sudo airmon-ng start wlan1': {
    useCase: 'Preparing an external USB Wi-Fi adapter (e.g., Alfa AWUS036ACH) before an authorized wireless audit so it can listen to raw 802.11 management frames.',
    variables: [
      { token: 'sudo', role: 'command', meaning: 'Required because wireless interface mode changes need root.' },
      { token: 'airmon-ng', role: 'command', meaning: 'Utility that switches compatible wireless cards into monitor mode.' },
      { token: 'check kill', role: 'argument', meaning: 'Stops NetworkManager/wpa_supplicant so they do not reset the adapter channel mid-capture.' },
      { token: 'start', role: 'argument', meaning: 'Activates monitor mode on the named interface.' },
      { token: 'wlan1', role: 'argument', meaning: 'Interface name of your external USB adapter (verify via `iwconfig` — avoid wlan0 if that is your internet link).' },
    ],
  },
  'sudo airodump-ng -c 6 --bssid AA:BB:CC:11:22:33 -w ~/captures/lab wlan1mon': {
    useCase: 'Locking capture strictly onto a single owned test router channel so you do not drop WPA2 4-way handshake frames due to background channel hopping.',
    variables: [
      { token: 'airodump-ng', role: 'command', meaning: '802.11 packet sniffer and wireless network mapper.' },
      { token: '-c', role: 'option', meaning: 'Locks the adapter onto one fixed Wi-Fi channel.' },
      { token: '6', role: 'argument', meaning: 'Target AP channel number observed from an earlier `airodump-ng` sweep.' },
      { token: '--bssid', role: 'option', meaning: 'Filters saved packets to a single Access Point MAC address.' },
      { token: 'AA:BB:CC:11:22:33', role: 'argument', meaning: 'MAC address (BSSID) of your owned test router.' },
      { token: '-w', role: 'option', meaning: 'Writes captured packets and CSV metadata to disk.' },
      { token: '~/captures/lab', role: 'argument', meaning: 'File path prefix (produces lab-01.cap, lab-01.csv, etc.).' },
      { token: 'wlan1mon', role: 'argument', meaning: 'Monitor-mode interface created by `airmon-ng start`.' },
    ],
  },
  'aircrack-ng -w /usr/share/wordlists/rockyou.txt -b AA:BB:CC:11:22:33 ~/captures/lab-01.cap': {
    useCase: 'Validating whether your home or client test WPA2 passphrase can be guessed offline from common password dictionaries.',
    variables: [
      { token: 'aircrack-ng', role: 'command', meaning: 'Offline key/passphrase strength auditing tool.' },
      { token: '-w', role: 'option', meaning: 'Dictionary/wordlist path for testing candidate passphrases.' },
      { token: '/usr/share/wordlists/rockyou.txt', role: 'argument', meaning: 'Standard Kali Linux wordlist file (replace with your custom test list).' },
      { token: '-b', role: 'option', meaning: 'Selects the target router BSSID inside a multi-AP capture file.' },
      { token: 'AA:BB:CC:11:22:33', role: 'argument', meaning: 'MAC address of the access point being audited.' },
      { token: '~/captures/lab-01.cap', role: 'argument', meaning: 'PCAP/CAP capture file containing the WPA2 4-way handshake.' },
    ],
  },

  // ── TShark & tcpdump ──
  'tshark -r capture.pcap -Y "http.request" -T fields -e ip.src -e http.host -e http.request.uri': {
    useCase: 'Fast headless incident triage: extract every cleartext URL visited in a saved PCAP capture as clean tab-separated columns without opening the GUI.',
    variables: [
      { token: 'tshark', role: 'command', meaning: 'CLI packet analyzer bundled with Wireshark.' },
      { token: '-r', role: 'option', meaning: 'Reads packets offline from a saved capture file.' },
      { token: 'capture.pcap', role: 'argument', meaning: 'Input PCAP/PCAPNG file path.' },
      { token: '-Y', role: 'option', meaning: 'Applies a Wireshark display filter (same syntax as the GUI bar).' },
      { token: '"http.request"', role: 'string', meaning: 'Keeps only outgoing HTTP request packets.' },
      { token: '-T fields', role: 'option', meaning: 'Switches output to clean structured field columns.' },
      { token: '-e', role: 'option', meaning: 'Selects a specific protocol field to print (repeat once per column).' },
      { token: 'ip.src / http.host / http.request.uri', role: 'argument', meaning: 'Source IP, target Host header, and requested path.' },
    ],
  },
  'sudo tcpdump -i eth0 -nn -A -c 30 "tcp port 80"': {
    useCase: 'Quickly verifying on a Linux server or lab box whether an app transmits passwords, tokens, or API payloads over unencrypted HTTP.',
    variables: [
      { token: 'tcpdump', role: 'command', meaning: 'Lightweight command-line packet sniffer.' },
      { token: '-i eth0', role: 'option', meaning: 'Network interface to listen on (replace with wlan0, tun0, or any).' },
      { token: '-nn', role: 'option', meaning: 'Skips both DNS hostname and port-name resolution for fast exact numbers.' },
      { token: '-A', role: 'option', meaning: 'Prints each packet payload in readable ASCII text.' },
      { token: '-c 30', role: 'option', meaning: 'Automatically stops after 30 packets so your terminal stays clean.' },
      { token: '"tcp port 80"', role: 'string', meaning: 'BPF capture filter limiting collection strictly to HTTP traffic on port 80.' },
    ],
  },

  // ── Web: curl, ffuf, gobuster, sqlmap, nikto ──
  'curl -i http://10.10.14.2/status': {
    useCase: 'Inspecting both HTTP response headers (Server banner, CSP, HSTS, cookies) and body text in one rapid terminal command.',
    variables: [
      { token: 'curl', role: 'command', meaning: 'Command-line HTTP/HTTPS client.' },
      { token: '-i', role: 'option', meaning: 'Includes raw HTTP response headers directly above the body.' },
      { token: 'http://10.10.14.2/status', role: 'argument', meaning: 'Full target URL (scheme + IP/host + endpoint path).' },
    ],
  },
  'curl -s -H "Authorization: Bearer <token>" https://lab.local/api/profile': {
    useCase: 'Testing REST API authentication and verifying whether a Bearer JWT properly restricts access to the right user profile.',
    variables: [
      { token: 'curl', role: 'command', meaning: 'Sends the API request.' },
      { token: '-s', role: 'option', meaning: 'Silent mode — hides download progress meter so JSON pipes cleanly to `jq`.' },
      { token: '-H', role: 'option', meaning: 'Adds a custom HTTP request header.' },
      { token: '"Authorization: Bearer <token>"', role: 'string', meaning: 'Bearer token header; replace <token> with your lab test user JWT.' },
      { token: 'https://lab.local/api/profile', role: 'argument', meaning: 'Protected API endpoint URL being audited.' },
    ],
  },
  'ffuf -u http://10.10.14.2/FUZZ -w /usr/share/wordlists/dirb/common.txt -e .txt,.bak,.php -fc 404': {
    useCase: 'Uncovering forgotten staging configs, `.bak` backup files, admin panels, and hidden endpoints right after discovering an open web server.',
    variables: [
      { token: 'ffuf', role: 'command', meaning: 'Fast web fuzzer written in Go.' },
      { token: '-u', role: 'option', meaning: 'Target URL containing the placeholder keyword.' },
      { token: 'FUZZ', role: 'variable', meaning: 'Injection marker replaced by every single line from your wordlist.' },
      { token: '-w', role: 'option', meaning: 'Path to the dictionary/wordlist file.' },
      { token: '-e', role: 'option', meaning: 'Appends file extensions to each word (great for catching config.bak or login.php).' },
      { token: '-fc 404', role: 'option', meaning: 'Filters out noisy HTTP 404 Not Found responses so only real paths print.' },
    ],
  },
  'ffuf -u http://10.10.14.2 -H "Host: FUZZ.lab.local" -w subdomains.txt -fs 1248': {
    useCase: 'Discovering hidden internal web apps (e.g., dev.lab.local, admin.lab.local) hosted on the same IP address behind Nginx/Apache virtual hosts.',
    variables: [
      { token: '-H', role: 'option', meaning: 'Injects custom Host header values per request.' },
      { token: 'FUZZ', role: 'variable', meaning: 'Replaced with candidate subdomain names from subdomains.txt.' },
      { token: '-fs 1248', role: 'option', meaning: 'Filters out responses matching the default catch-all page size (1,248 bytes).' },
    ],
  },
  'sqlmap -u "http://10.10.14.3/item.php?id=1" --batch --banner': {
    useCase: 'Safe, minimal-impact verification confirming whether a query parameter is SQL-injectable without dumping sensitive user records.',
    variables: [
      { token: 'sqlmap', role: 'command', meaning: 'Automated SQL injection auditing tool.' },
      { token: '-u', role: 'option', meaning: 'Target URL including the parameter to test.' },
      { token: '"http://10.10.14.3/item.php?id=1"', role: 'string', meaning: 'Full quoted URL (quotes stop `&` in multi-param URLs from backgrounding in bash!).' },
      { token: '--batch', role: 'option', meaning: 'Non-interactive mode: automatically accepts safe defaults.' },
      { token: '--banner', role: 'option', meaning: 'Retrieves only the database version string as clean minimal proof-of-concept.' },
    ],
  },

  // ── Password & Crypto ──
  'hydra -l labuser -P weak_passes.txt -t 4 -f ssh://10.10.14.5': {
    useCase: 'Checking whether a lab SSH account relies on an easily guessed password while avoiding excessive threads that drop connections or trigger lockouts.',
    variables: [
      { token: 'hydra', role: 'command', meaning: 'Modular online login auditing utility.' },
      { token: '-l labuser', role: 'option', meaning: 'Tests a single known username (use uppercase -L for a file of usernames).' },
      { token: '-P weak_passes.txt', role: 'option', meaning: 'Wordlist file of candidate passwords (lowercase -p tests one password).' },
      { token: '-t 4', role: 'option', meaning: 'Caps parallel connections to 4 so SSH MaxStartups stays stable.' },
      { token: '-f', role: 'option', meaning: 'Stops immediately once the first valid credential pair succeeds.' },
      { token: 'ssh://10.10.14.5', role: 'argument', meaning: 'Target protocol (`ssh://`, `ftp://`, `rdp://`) and host IP.' },
    ],
  },
  'hashcat -m 1000 -a 0 ntlm.hashes rockyou.txt -r /usr/share/hashcat/rules/best64.rule': {
    useCase: 'Auditing exported corporate/lab NTLM password hashes on a GPU workstation to test resistance against common human mutation habits (capitalization + numbers).',
    variables: [
      { token: 'hashcat', role: 'command', meaning: 'GPU-accelerated offline password strength auditor.' },
      { token: '-m 1000', role: 'option', meaning: 'Hash mode ID (`1000` = Windows NTLM; `22000` = WPA2/WPA3 PMKID; `0` = MD5).' },
      { token: '-a 0', role: 'option', meaning: 'Attack mode `0` = dictionary/wordlist (`3` = mask brute force).' },
      { token: 'ntlm.hashes', role: 'argument', meaning: 'Input file containing one hash per line.' },
      { token: 'rockyou.txt', role: 'argument', meaning: 'Base dictionary file.' },
      { token: '-r', role: 'option', meaning: 'Applies a rule file that transforms each word into realistic variants.' },
      { token: '/usr/share/hashcat/rules/best64.rule', role: 'argument', meaning: 'Compact, high-efficiency rule set of 64 common password mutations.' },
    ],
  },
  'hashcat -m 22000 -a 0 wifi.hc22000 rockyou.txt': {
    useCase: 'Modern GPU auditing of converted WPA2 handshakes or PMKID captures (faster than CPU `aircrack-ng` when checking long dictionaries).',
    variables: [
      { token: '-m 22000', role: 'option', meaning: 'Unified modern Hashcat mode for WPA-PBKDF2-PMKID+EAPOL.' },
      { token: '-a 0', role: 'option', meaning: 'Straight dictionary attack mode.' },
      { token: 'wifi.hc22000', role: 'argument', meaning: 'Converted capture produced by `hcxpcapngtool`.' },
      { token: 'rockyou.txt', role: 'argument', meaning: 'Password dictionary file to test against the capture.' },
    ],
  },
  'zip2john backup.zip > zip.hash && john --wordlist=rockyou.txt zip.hash': {
    useCase: 'Testing whether an encrypted backup ZIP discovered during an authorized audit uses a weak, easily guessable password.',
    variables: [
      { token: 'zip2john', role: 'command', meaning: 'Extracts the password verification hash from an encrypted ZIP archive.' },
      { token: 'backup.zip', role: 'argument', meaning: 'Target archive file.' },
      { token: '>', role: 'operator', meaning: 'Redirects command output into a new file.' },
      { token: 'zip.hash', role: 'argument', meaning: 'File saving the extracted hash.' },
      { token: '&&', role: 'operator', meaning: 'Runs the next command only if hash extraction succeeded.' },
      { token: 'john', role: 'command', meaning: 'Starts John the Ripper offline password auditor.' },
      { token: '--wordlist=rockyou.txt', role: 'option', meaning: 'Supplies the candidate dictionary file.' },
    ],
  },

  // ── Linux CLI & Recon ──
  'grep -iE "flag|error|admin|token" access.log | head -n 20': {
    useCase: 'Triaging massive web or application logs during CTF labs and incident response without opening gigabyte files in an editor.',
    variables: [
      { token: 'grep', role: 'command', meaning: 'Searches text lines matching a pattern.' },
      { token: '-iE', role: 'option', meaning: 'Combines `-i` (case-insensitive) and `-E` (extended regex enabling `|` OR matching).' },
      { token: '"flag|error|admin|token"', role: 'string', meaning: 'Regex pattern matching any of the 4 keywords.' },
      { token: 'access.log', role: 'argument', meaning: 'Input log file to search.' },
      { token: '|', role: 'operator', meaning: 'Pipes matching lines into the next command.' },
      { token: 'head -n 20', role: 'command', meaning: 'Shows only the first 20 matching lines so terminal output stays readable.' },
    ],
  },
  'find ~/workspace -name "*audit*" -o -name "*.cfg" 2>/dev/null': {
    useCase: 'Jumping straight to interesting config or audit files buried inside deeply nested server or project directories.',
    variables: [
      { token: 'find', role: 'command', meaning: 'Recursively walks directories matching search rules.' },
      { token: '~/workspace', role: 'argument', meaning: 'Starting root directory (`~` expands to your home directory).' },
      { token: '-name', role: 'option', meaning: 'Matches filenames (case-sensitive; use `-iname` to ignore case).' },
      { token: '"*audit*"', role: 'string', meaning: 'Quoted wildcard pattern so bash passes `*` to `find` instead of expanding locally.' },
      { token: '-o', role: 'option', meaning: 'Logical OR operator combining multiple name patterns.' },
      { token: '2>/dev/null', role: 'operator', meaning: 'Discards noisy stderr "Permission denied" lines cleanly.' },
    ],
  },
  'docker run --rm -p 127.0.0.1:3001:3000 bkimminich/juice-shop': {
    useCase: 'Spinning up an intentionally vulnerable web app safely on your own laptop to practice OWASP Top 10 bugs legally without exposing it on Wi-Fi.',
    variables: [
      { token: 'docker run', role: 'command', meaning: 'Downloads (if missing) and starts an isolated container.' },
      { token: '--rm', role: 'option', meaning: 'Automatically removes the container once stopped so disk stays tidy.' },
      { token: '-p', role: 'option', meaning: 'Maps a host port to a container port.' },
      { token: '127.0.0.1:3001:3000', role: 'argument', meaning: 'Binds ONLY to localhost (`127.0.0.1`) port 3001 forwarding to container port 3000.' },
      { token: 'bkimminich/juice-shop', role: 'argument', meaning: 'Official OWASP Juice Shop training image.' },
    ],
  },

  // ── Pivoting, AD, Mobile, DFIR ──
  'ssh -N -L 8080:127.0.0.1:8080 operator@10.10.14.2': {
    useCase: 'Safely inspecting an internal admin dashboard that only listens on loopback (`127.0.0.1`) inside a remote authorized jump server.',
    variables: [
      { token: 'ssh', role: 'command', meaning: 'Opens an encrypted Secure Shell tunnel.' },
      { token: '-N', role: 'option', meaning: 'Forwards ports only without opening an interactive remote shell.' },
      { token: '-L', role: 'option', meaning: 'Local port forwarding (`localPort:targetHost:targetPort`).' },
      { token: '8080:127.0.0.1:8080', role: 'argument', meaning: 'Opens localhost:8080 on your machine routed to 127.0.0.1:8080 as seen by the jump box.' },
      { token: 'operator@10.10.14.2', role: 'argument', meaning: 'SSH username and jump-host IP address.' },
    ],
  },
  'ssh -N -D 1080 operator@10.10.14.2 && proxychains4 nmap -sT -Pn -p 22,80,445 172.16.10.5': {
    useCase: 'Reaching segmented internal subnets inside multi-host labs through a dynamic SOCKS5 proxy without altering firewall rules.',
    variables: [
      { token: '-D 1080', role: 'option', meaning: 'Creates a dynamic SOCKS5 proxy listening locally on port 1080.' },
      { token: 'proxychains4', role: 'command', meaning: 'Routes standard TCP tool connections through the configured SOCKS proxy.' },
      { token: '-sT -Pn', role: 'option', meaning: 'Mandatory over SOCKS: full TCP connect scan (`-sT`) skipping ICMP ping (`-Pn`).' },
      { token: '172.16.10.5', role: 'argument', meaning: 'Internal host reachable only through the pivot host.' },
    ],
  },
  'bloodhound-python -u auditor -p <labpass> -d corp.lab -ns 10.10.20.10 -c All': {
    useCase: 'Mapping Active Directory ACLs, group memberships, and delegated permissions in an enterprise lab to identify and break hidden escalation chains.',
    variables: [
      { token: 'bloodhound-python', role: 'command', meaning: 'Remote Python BloodHound collector.' },
      { token: '-u auditor', role: 'option', meaning: 'Authorized domain username.' },
      { token: '-p', role: 'option', meaning: 'Password flag.' },
      { token: '<labpass>', role: 'variable', meaning: 'Placeholder for the test account password.' },
      { token: '-d corp.lab', role: 'option', meaning: 'Target Active Directory DNS domain name.' },
      { token: '-ns 10.10.20.10', role: 'option', meaning: 'Domain Controller IP used as DNS nameserver.' },
      { token: '-c All', role: 'option', meaning: 'Collection scope (`All` gathers users, groups, sessions, trusts, and ACLs).' },
    ],
  },
  'apktool d my_lab.apk -o out && grep -E "exported=\"true\"|allowBackup=\"true\"|usesCleartextTraffic" out/AndroidManifest.xml': {
    useCase: 'Auditing your own Android APK build before release to verify no activities/services are accidentally exposed and HTTPS is strictly enforced.',
    variables: [
      { token: 'apktool', role: 'command', meaning: 'Android APK unpacking and decoding tool.' },
      { token: 'd', role: 'argument', meaning: 'Decode subcommand.' },
      { token: 'my_lab.apk', role: 'argument', meaning: 'Target Android package file.' },
      { token: '-o out', role: 'option', meaning: 'Directory where decoded manifest, XML resources, and smali write.' },
      { token: 'grep -E', role: 'command', meaning: 'Searches AndroidManifest.xml with extended regex OR syntax.' },
    ],
  },
  'vol -f lab_mem.raw windows.pstree': {
    useCase: 'Digital forensics & incident response (DFIR) triage of a captured RAM image to spot suspicious parent-child processes (like Word spawning PowerShell).',
    variables: [
      { token: 'vol', role: 'command', meaning: 'Volatility 3 memory forensics runner.' },
      { token: '-f lab_mem.raw', role: 'option', meaning: 'Path to the forensic RAM dump file.' },
      { token: 'windows.pstree', role: 'argument', meaning: 'Volatility 3 plugin reconstructing the running process tree hierarchy.' },
    ],
  },
};

export function getEnrichedExample(command: string): ExampleEnrichment | undefined {
  const key = command.trim();
  if (EXAMPLE_DETAILS[key]) return EXAMPLE_DETAILS[key];
  // Soft match ignoring trailing extra spaces
  const compact = key.replace(/\s+/g, ' ');
  for (const [k, v] of Object.entries(EXAMPLE_DETAILS)) {
    if (k.replace(/\s+/g, ' ') === compact) return v;
  }
  return undefined;
}
