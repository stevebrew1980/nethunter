import type { AcademyLesson } from './academyTypes';

export const FTP_MYSQL_BEGINNER_LESSONS: AcademyLesson[] = [
  {
    id: 'beg-08-ftp-fundamentals',
    order: 8,
    level: 'Beginner',
    category: 'File Transfer (FTP)',
    title: 'FTP Fundamentals, Flags & Safe File Inspection',
    subtitle: 'Full guide to using the ftp CLI, passive mode, login parameters, and knowing when to use FTP vs SFTP.',
    readMinutes: 8,
    toolsCovered: ['ftp', 'nmap', 'cat', 'grep'],
    outcomes: [
      'Understand FTP control (21) vs data connections and why passive mode (-p) is essential behind NAT.',
      'Master all core ftp flags (-p, -P, -n, -v, -d, -u, --pass, --anon, -c) and subcommands (ls, get, mget, put, binary, ascii, status).',
      'Know when FTP is appropriate (legacy lab audits, public read-only mirrors) and when to migrate to SFTP/FTPS.',
    ],
    blocks: [
      {
        heading: 'What FTP Is & When You Should Use It',
        paragraphs: [
          'FTP (File Transfer Protocol, RFC 959) is a classic client-server protocol for listing, downloading, and uploading files over TCP. It uses a control channel (default port 21) for commands and responses, plus a separate data channel for directory listings and file transfers.',
          'Because standard FTP sends usernames, passwords, and file contents in cleartext, you should never deploy plain FTP for sensitive production data. Today, learning the FTP CLI is primarily useful when: (1) auditing legacy corporate or IoT servers, (2) checking public anonymous mirrors for accidentally exposed files, (3) verifying file-transfer firewalls and passive port rules, and (4) migrating legacy batch jobs to SFTP or FTPS.',
        ],
        callout: {
          tone: 'warning',
          title: 'Cleartext Warning',
          body: 'Plain FTP transmits credentials and data unencrypted. For real-world transfers, prefer SFTP (over SSH port 22) or explicit FTPS (AUTH TLS).',
        },
      },
      {
        heading: 'Full Parameter & Subcommand Reference',
        bullets: [
          '-p / --passive: Forces Passive Mode (PASV) so the client initiates both control and data sockets. Always use this behind home routers, mobile NAT, or firewalls.',
          '-P <port>: Connects to a non-standard FTP control port (e.g., 2121 instead of 21). Note uppercase -P (port) vs lowercase -p (passive).',
          '-n: Disables automatic login so you can safely inspect the 220 server banner before sending credentials.',
          '-v / --verbose: Prints server numeric reply codes (220, 227, 230, 530, 550) for troubleshooting.',
          '-d / --debug: Displays every raw control command sent (---> USER, ---> PASS, ---> PASV).',
          '-u <user> and --pass <pass> (or -w <pass>): Explicit login credentials. You can also use URI form user:pass@host, though avoid putting real passwords in shell history.',
          '--anon: Convenience shorthand for anonymous login on public or misconfigured mirrors.',
          '-c "<cmd1; cmd2>": Runs semicolon-separated FTP subcommands non-interactively (ideal for automation and labs).',
          'Subcommands: ls / dir (list files), pwd (remote folder), get <file> (download one), mget <pattern> (download multiple), put <local> (upload), cat <file> (preview text), binary / ascii (transfer mode), passive (toggle PASV), status (inspect server state).',
        ],
        examples: [
          {
            title: '1. Safe banner check without logging in',
            command: 'ftp -n -v 10.10.61.14',
            explanation: 'Useful at the start of an authorized audit to read the server software banner without transmitting any credentials.',
            useCase: 'Initial recon & version verification after Nmap finds port 21 open.',
            sampleOutput: 'Connected to 10.10.61.14 (banner-box.lab) port 21.\n220 ProFTPD 1.3.7a Ready [Audit Node 14]\nAuto-login disabled (-n). Control banner captured cleanly.',
            runnableInLab: true,
          },
          {
            title: '2. Anonymous passive listing & file download',
            command: 'ftp -p --anon 10.10.61.12 -c "ls; get notice.txt"',
            explanation: 'Connects anonymously in passive mode, lists available files, and saves notice.txt into your local Termux directory.',
            useCase: 'Auditing public mirrors or checking whether an FTP share exposes sensitive docs.',
            sampleOutput: '230 Login successful (anonymous).\n150 Here comes the directory listing.\n-rw-r--r--  1 ftp ftp  58 notice.txt\n226 Transfer complete. Saved to /data/data/com.termux/files/home/notice.txt',
            runnableInLab: true,
          },
          {
            title: '3. Authenticated binary download',
            command: 'ftp -p -u trainee --pass labpass1 10.10.61.13 -c "binary; get welcome_key.txt"',
            explanation: 'Authenticates with explicit credentials and forces binary transfer mode so checksums and archives are never corrupted by newline conversion.',
            useCase: 'Pulling firmware images, backups, or hashed artifacts from a legacy drop server.',
            runnableInLab: true,
          },
        ],
      },
    ],
    defenseTakeaway: 'Disable anonymous FTP, remove writable shares from public networks, enforce FTPS/SFTP, strip version strings from banners, and keep secrets off file mirrors.',
    quiz: [
      {
        id: 'q-beg-ftp-1',
        question: 'Which flag forces passive mode (PASV) so FTP data transfers work reliably behind NAT and firewalls?',
        options: ['-P', '-p', '-n', '-d'],
        correctIndex: 1,
        explanation: 'Lowercase `-p` enables passive mode (PASV). Uppercase `-P` sets a custom control port.',
      },
      {
        id: 'q-beg-ftp-2',
        question: 'Why should you switch to `binary` mode before downloading archives or firmware files?',
        options: [
          'It encrypts the file with AES-256 automatically.',
          'It prevents ASCII line-ending conversion from corrupting non-text bytes.',
          'It bypasses server authentication.',
          'It enables anonymous access.',
        ],
        correctIndex: 1,
        explanation: 'ASCII mode alters CR/LF newline bytes, which corrupts binary files like zips, images, and firmware.',
      },
    ],
    relatedMissionId: 'fm-beg-01',
  },
  {
    id: 'beg-09-mysql-fundamentals',
    order: 9,
    level: 'Beginner',
    category: 'Databases (MySQL)',
    title: 'MySQL CLI Fundamentals & Safe Query Basics',
    subtitle: 'Full guide to connecting with mysql, navigating schemas, describing tables, and filtering rows with WHERE.',
    readMinutes: 9,
    toolsCovered: ['mysql', 'nmap', 'grep'],
    outcomes: [
      'Connect cleanly using mysql -h, -P, -u, -p, -D, and -e parameters.',
      'Explore databases safely with SHOW DATABASES, SHOW TABLES, DESCRIBE, and targeted SELECT ... WHERE queries.',
      'Understand when the MySQL CLI shines compared to GUIs or ORMs (incident triage, batch exports, SSH/Termux environments).',
    ],
    blocks: [
      {
        heading: 'What MySQL CLI Is & Where It Is Useful',
        paragraphs: [
          'The `mysql` (or `mariadb`) command-line client connects directly to relational MySQL/MariaDB servers (default TCP port 3306) to run SQL queries, inspect schemas, verify permissions, and export data.',
          'It is indispensable when: (1) working over SSH or Termux where no GUI database viewer exists, (2) auditing exposed database ports found during authorized assessments, (3) verifying user privileges with SHOW GRANTS, (4) diagnosing slow/broken production apps directly from a bastion host, and (5) scripting automated reports with batch TSV mode (`-B -N`).',
        ],
        callout: {
          tone: 'tip',
          title: 'Security Habit: Attach Password or Prompt Safely',
          body: 'In the CLI, `-psecret` (no space) attaches the password, while bare `-p` prompts interactively (safer on real systems so passwords never linger in shell history or `ps` output).',
        },
      },
      {
        heading: 'Complete Parameter Options Explained',
        bullets: [
          '-h <host>: Target database IP address or hostname.',
          '-P <port>: TCP port (default 3306). Uppercase -P avoids confusion with lowercase -p (password).',
          '-u <user>: Database username.',
          '-p<pass> / -p <pass>: Password (in real terminals prefer bare `-p` so it prompts hidden).',
          '-D <db>: Pre-selects a default database so you can run SHOW TABLES or SELECT immediately.',
          '-e "<SQL>": Executes semicolon-separated SQL statements non-interactively and prints results to stdout.',
          '-B / --batch: Tab-separated output (TSV) without ASCII borders — perfect for piping to grep, awk, or cut.',
          '-N / --skip-column-names: Suppresses the header row for clean scripts and pipelines.',
          '-t / --table: Forces formatted ASCII table borders even in scripts.',
          '-v / --verbose: Echoes each SQL query executed plus row count timing.',
          '--ssl-mode=REQUIRED: Enforces TLS encryption for the session (refuses plaintext fallback).',
        ],
        examples: [
          {
            title: '1. Enumerate available databases',
            command: 'mysql -h 10.10.61.21 -u student -pstudy123 -e "SHOW DATABASES;"',
            explanation: 'Confirms connectivity and lists every schema visible to the authenticated user.',
            useCase: 'First step after confirming MySQL credentials during an audit or migration check.',
            sampleOutput: '+-----------+\n| Database  |\n+-----------+\n| intro_lab |\n+-----------+',
            runnableInLab: true,
          },
          {
            title: '2. Inspect schema & table columns before querying',
            command: 'mysql -h 10.10.61.23 -u ops -popskey -D cmdb -e "DESCRIBE assets;"',
            explanation: 'Lists column names and types so you can SELECT only needed columns instead of dumping giant blobs.',
            useCase: 'Safe schema exploration on unfamiliar production or staging databases.',
            runnableInLab: true,
          },
          {
            title: '3. Targeted WHERE filtering',
            command: 'mysql -h 10.10.61.24 -u desk -pdeskpass -D helpdesk -e "SELECT id, note FROM tickets WHERE status=\'open\';"',
            explanation: 'Restricts returned rows to only active open records.',
            useCase: 'Incident response triage when searching millions of tickets or log rows.',
            runnableInLab: true,
          },
        ],
      },
    ],
    defenseTakeaway: 'Never expose port 3306 directly to the public internet, enforce least-privilege accounts, use parameterized queries in applications, and require TLS transport.',
    quiz: [
      {
        id: 'q-beg-mysql-1',
        question: 'Which flag lets you run a SQL query non-interactively from a single shell command?',
        options: ['-D', '-e', '-B', '-P'],
        correctIndex: 1,
        explanation: '`-e "<SQL>"` executes the supplied SQL statement(s) and exits cleanly.',
      },
      {
        id: 'q-beg-mysql-2',
        question: 'Which statement inspects a table\'s column names without reading all its rows?',
        options: ['SHOW DATABASES;', 'DESCRIBE table_name;', 'SELECT * FROM table_name;', 'USE table_name;'],
        correctIndex: 1,
        explanation: '`DESCRIBE` (or `DESC`) prints the table schema (Field, Type, Null, Key) without dumping row data.',
      },
    ],
    relatedMissionId: 'fm-beg-06',
  },
];

export const FTP_MYSQL_INTERMEDIATE_LESSONS: AcademyLesson[] = [
  {
    id: 'int-08-ftp-auditing-workflows',
    order: 15,
    level: 'Intermediate',
    category: 'File Transfer (FTP)',
    title: 'Novice/Intermediate FTP Auditing: Ports, mget & Write Checks',
    subtitle: 'Handling non-standard ports, 425 passive-mode errors, bulk mget downloads, debug tracing, and writable drop verification.',
    readMinutes: 9,
    toolsCovered: ['ftp', 'nmap', 'grep', 'echo'],
    outcomes: [
      'Diagnose 425 Active-mode data connection failures and fix them using -p (PASV).',
      'Locate relocated FTP daemons via Nmap and connect with -P <port>.',
      'Use mget, put, status, and -d responsibly to assess misconfigured file shares.',
    ],
    blocks: [
      {
        heading: 'Real-World FTP Auditing Scenarios',
        paragraphs: [
          'In real assessments and sysadmin troubleshooting, FTP rarely behaves as cleanly as port 21 on a local LAN. Firewalls block inbound active-mode callbacks (producing `425 Can\'t open data connection`), teams move FTP to ports like 2121 assuming scanners will miss it, and forgotten upload permissions let anyone write files.',
          'Combining `nmap -sV` with `ftp -p -P <port> -v -d` gives you complete visibility into both control-channel authentication and data-channel behavior.',
        ],
        examples: [
          {
            title: '1. Connect to a relocated FTP port',
            command: 'ftp -p -P 2121 --anon 10.10.62.11 -c "ls; cat port_note.txt"',
            explanation: 'Uppercase `-P 2121` targets the non-standard port while lowercase `-p` keeps transfers in passive mode.',
            useCase: 'Auditing shadow IT servers that hide FTP on alternate ports.',
            runnableInLab: true,
          },
          {
            title: '2. Bulk pull config files and grep for secrets',
            command: 'ftp -p --anon 10.10.62.13 -c "mget *.cfg" && grep RS{ *.cfg',
            explanation: 'Downloads all matching `.cfg` files into the working directory and searches them locally.',
            useCase: 'Spotting hardcoded passwords or API tokens inside mirrored configuration directories.',
            runnableInLab: true,
          },
          {
            title: '3. Verify write exposure safely with a benign proof file',
            command: 'echo "audit-ok" > proof.txt && ftp -p -u uploader --pass drop2026 10.10.62.14 -c "status; put proof.txt"',
            explanation: 'Uses a harmless marker file to prove write access without modifying or deleting existing data.',
            useCase: 'Authorized pentest evidence confirming a writable FTP upload risk.',
            runnableInLab: true,
          },
          {
            title: '4. Debug control-channel handshake',
            command: 'ftp -p -d backup:bkp99@10.10.62.15 -c "ls; cat dump_info.txt"',
            explanation: 'Prints every raw FTP verb (`---> USER`, `---> PASS`) to troubleshoot proxies or legacy auth errors.',
            useCase: 'Debugging failing automated FTP scripts or NAT ALG rewriting issues.',
            runnableInLab: true,
          },
        ],
      },
      {
        heading: 'Active vs Passive Mode (Why -p Matters)',
        bullets: [
          'Active mode: Client connects to server:21, then tells the server to connect BACK to a client port — usually blocked by home routers, corporate NAT, and mobile carriers.',
          'Passive mode (`-p`): Client connects to server:21, server replies with a PASV high port, and the client initiates the second outbound connection — reliable behind NAT.',
          'Security tip: Single-port SFTP (TCP/22) avoids dual-channel firewall headaches entirely while encrypting everything.',
        ],
      },
    ],
    defenseTakeaway: 'Never rely on non-standard ports for security, disable write access for shared accounts, keep uploads outside executable web roots, and retire plaintext FTP in favor of SFTP.',
    quiz: [
      {
        id: 'q-int-ftp-1',
        question: 'What typically causes `425 Can\'t open data connection` when running `ls` or `get` over FTP?',
        options: [
          'The target file is larger than 10 MB.',
          'Active mode callback was blocked by NAT/firewall; retry with `-p` (passive mode).',
          'You forgot to install mysql.',
          'The server requires Base64 encoding.',
        ],
        correctIndex: 1,
        explanation: 'Passing `-p` switches to Passive Mode (PASV) so the client opens both TCP connections.',
      },
    ],
    relatedMissionId: 'fm-nov-01',
  },
  {
    id: 'int-09-mysql-auditing-automation',
    order: 16,
    level: 'Intermediate',
    category: 'Databases (MySQL)',
    title: 'Novice/Intermediate MySQL: Grants, Variables & TSV Scripting',
    subtitle: 'Using -B -N for automation, LIKE pattern searches, SHOW GRANTS privilege reviews, and hardening checks with SHOW VARIABLES.',
    readMinutes: 9,
    toolsCovered: ['mysql', 'nmap', 'grep'],
    outcomes: [
      'Export clean machine-readable data using -B (batch TSV) and -N (skip column headers).',
      'Audit excessive user permissions using SHOW GRANTS and server security controls using SHOW VARIABLES.',
      'Target matching records efficiently using SQL LIKE wildcards (% and _).',
    ],
    blocks: [
      {
        heading: 'Automation & Auditing Patterns in MySQL CLI',
        paragraphs: [
          'Once you know basic SELECT queries, the biggest productivity leap is moving from visual ASCII tables to clean shell pipelines and formal security checks. Administrators and auditors rely on `-B -N` to feed query results directly into `grep`, `cut`, `awk`, or CSV reports.',
          'Equally important are privilege and configuration audits: `SHOW GRANTS;` immediately reveals dangerous wildcard permissions (`GRANT ALL PRIVILEGES ON *.*`), while `SHOW VARIABLES;` surfaces insecure settings like `require_secure_transport=OFF` or `local_infile=ON`.',
        ],
        examples: [
          {
            title: '1. Clean TSV export for scripts & pipes',
            command: 'mysql -h 10.10.62.22 -u export -pexp123 -D metrics -B -N -e "SELECT name, val FROM secrets;" > tokens.tsv',
            explanation: 'Strips ASCII borders (`-B`) and header names (`-N`) so every row is a clean tab-separated line.',
            useCase: 'Automated reporting, SIEM ingestion, and log correlation scripts.',
            runnableInLab: true,
          },
          {
            title: '2. Pattern search with SQL LIKE',
            command: 'mysql -h 10.10.62.23 -u dev -pdevsql -D webapp -e "SELECT cfg_key, cfg_val FROM app_config WHERE cfg_key LIKE \'%flag%\';"',
            explanation: 'Finds configuration keys matching a substring without dumping thousands of unrelated rows.',
            useCase: 'Hunting specific keys, accounts, or error strings in large tables.',
            runnableInLab: true,
          },
          {
            title: '3. Privilege & hardening audit',
            command: 'mysql -h 10.10.62.24 -u reporter -prep99 -e "SHOW GRANTS; SHOW VARIABLES;"',
            explanation: 'Checks whether a read-only account has dangerous wildcard permissions or if TLS transport is disabled.',
            useCase: 'CIS benchmark reviews and least-privilege remediation.',
            runnableInLab: true,
          },
        ],
      },
    ],
    defenseTakeaway: 'Replace `ON *.*` wildcard grants with per-table least privilege, disable `local_infile`, and turn on `require_secure_transport=ON`.',
    quiz: [
      {
        id: 'q-int-mysql-1',
        question: 'Which flag combination produces clean tab-separated rows with NO column headers for piping?',
        options: ['-t -v', '-B -N', '-D -P', '-e -h'],
        correctIndex: 1,
        explanation: '`-B` enables batch TSV output and `-N` skips column names.',
      },
    ],
    relatedMissionId: 'fm-nov-07',
  },
];

export const FTP_MYSQL_ADVANCED_LESSONS: AcademyLesson[] = [
  {
    id: 'adv-08-ftp-mysql-pivoting',
    order: 22,
    level: 'Advanced',
    category: 'Dual-Protocol Auditing',
    title: 'Cross-Protocol Chaining: FTP Leaks to MySQL Pivoting',
    subtitle: 'Combining Nmap service discovery, FTP artifact extraction, Base64 decoding, and multi-schema MySQL pivoting.',
    readMinutes: 10,
    toolsCovered: ['nmap', 'ftp', 'mysql', 'base64', 'grep'],
    outcomes: [
      'Chain reconnaissance findings across FTP and MySQL services on dual-hosted targets.',
      'Spot credential sprawl in .env, .ini, and .sql backup artifacts stored on FTP.',
      'Navigate multiple MySQL schemas cleanly using USE and qualified database.table names.',
    ],
    blocks: [
      {
        heading: 'Why Real Breaches Chain Multiple Services',
        paragraphs: [
          'Individual low-severity issues often chain into critical exposure. An anonymous or weakly protected FTP share holding a single forgotten `db_creds.env`, `rotation.sql`, or `db.ini` file instantly turns into full database compromise when paired with an accessible MySQL port.',
          'Advanced operators systematically inventory every open port (including high ports like 2122/3308), pull configuration artifacts securely inside scope, decode obfuscated files (remember: Base64 is encoding, never encryption), and map every schema accessible to recovered credentials.',
        ],
        examples: [
          {
            title: '1. Pull leaked credentials from FTP & pivot into MySQL',
            command: 'ftp -p --anon 10.10.63.11 -c "get db_creds.env" && cat db_creds.env',
            explanation: 'Inspects the downloaded environment file to recover DB_HOST, DB_USER, DB_PASS, and DB_NAME before authenticating to MySQL.',
            useCase: 'Demonstrating blast radius from exposed backup/staging shares.',
            runnableInLab: true,
          },
          {
            title: '2. Multi-schema discovery & cross-database queries',
            command: 'mysql -h 10.10.63.16 -u dba_ro -pDbRo#42 -e "SHOW DATABASES; USE corp_internal; SHOW TABLES; SELECT * FROM key_rotations;"',
            explanation: 'Checks every accessible database because credentials often have unintended visibility outside their primary app schema.',
            useCase: 'Auditing tenant isolation and shared database clusters.',
            runnableInLab: true,
          },
          {
            title: '3. Export MySQL findings directly to an evidence drop',
            command: 'mysql -h 10.10.63.17 -u analyst -panl77 -D audit_db -B -N -e "SELECT * FROM findings;" > report.tsv',
            explanation: 'Generates a structured TSV evidence file ready for analysis or secure archival.',
            useCase: 'Automated compliance reporting pipelines.',
            runnableInLab: true,
          },
        ],
      },
    ],
    defenseTakeaway: 'Never store `.env` or credential backups on file shares, isolate internal and public databases onto separate instances, and encrypt backups with AES-256/age rather than Base64.',
    quiz: [
      {
        id: 'q-adv-fm-1',
        question: 'Why does Base64-encoding a backup file on FTP fail to protect database credentials?',
        options: [
          'Base64 requires a password shorter than 8 characters.',
          'Base64 is reversible encoding with no secret key — anyone can run `base64 -d`.',
          'Base64 only works on port 22.',
          'MySQL blocks Base64 strings automatically.',
        ],
        correctIndex: 1,
        explanation: 'Always use real authenticated encryption (AES-256-GCM, GPG, age) instead of Base64 obfuscation.',
      },
    ],
    relatedMissionId: 'fm-exp-01',
  },
  {
    id: 'adv-09-hardened-ftps-mysql-tls',
    order: 23,
    level: 'Advanced',
    category: 'Transport Security',
    title: 'Hardening FTPS & MySQL TLS in Production',
    subtitle: 'Enforcing encrypted database transport (--ssl-mode=REQUIRED), verbose grant verification, and retiring cleartext protocols.',
    readMinutes: 9,
    toolsCovered: ['mysql', 'ftp', 'openssl'],
    outcomes: [
      'Enforce encrypted MySQL client connections using --ssl-mode=REQUIRED and verify cipher status.',
      'Audit SSL-bound database grants (REQUIRE SSL) and server flags.',
      'Distinguish advertised FTPS from enforced FTPS during security reviews.',
    ],
    blocks: [
      {
        heading: 'Enforcing Encryption on the Wire',
        paragraphs: [
          'Merely *supporting* TLS is not enough — if a server allows cleartext fallback, misconfigured clients or active downgrade attacks can expose credentials. Hardened MariaDB/MySQL servers set `require_secure_transport=ON` and bind accounts with `REQUIRE SSL`, rejecting any client that omits TLS.',
          'Similarly, an FTP server that advertises `234 Proceed with negotiation (TLS/FTPS)` while still accepting plaintext `USER/PASS` gives a false sense of security. Always confirm both advertised capability AND enforced rejection of plaintext logins.',
        ],
        examples: [
          {
            title: '1. Audit TLS-enforced MySQL with verbose logging',
            command: 'mysql -h 10.10.63.18 -P 3309 -u auditor -pGov!99 --ssl-mode=REQUIRED -v -e "STATUS; SHOW GRANTS; SHOW VARIABLES;"',
            explanation: 'Connects over TLS on a non-standard port, confirms `SSL: Cipher TLSv1.3`, and verifies `REQUIRE SSL` grants.',
            useCase: 'Compliance verification (PCI-DSS, SOC 2, ISO 27001) for production databases.',
            runnableInLab: true,
          },
          {
            title: '2. Confirm FTPS status on a file server',
            command: 'ftp -p -v -u ops --pass Ops!2026 10.10.63.19 -c "status"',
            explanation: 'Checks passive mode, write permissions, and whether FTPS is advertised or enabled.',
            useCase: 'Pre-migration check before decommissioning legacy FTP servers.',
            runnableInLab: true,
          },
        ],
      },
      {
        heading: 'Production Hardening Checklist',
        bullets: [
          'Prefer SFTP (SSH subsystem) or HTTPS object storage over FTPS whenever possible.',
          'If FTPS is required by a legacy partner, set `force_local_logins_ssl=YES` and `force_local_data_ssl=YES`.',
          'For MySQL/MariaDB, set `require_secure_transport=ON`, `local_infile=OFF`, and use `--ssl-mode=VERIFY_IDENTITY` in production apps.',
          'Audit `SHOW GRANTS;` quarterly and rotate service credentials automatically.',
        ],
      },
    ],
    defenseTakeaway: 'Encryption must be *required*, not merely *available*. Enforce TLS on MySQL, require SSL per account, disable plaintext FTP logins, and monitor bulk data exports.',
    quiz: [
      {
        id: 'q-adv-tls-1',
        question: 'Which MySQL client parameter forces a TLS connection instead of allowing plaintext fallback?',
        options: ['-v', '--ssl-mode=REQUIRED', '-B', '-N'],
        correctIndex: 1,
        explanation: '`--ssl-mode=REQUIRED` guarantees the client refuses to authenticate over an unencrypted connection.',
      },
    ],
    relatedMissionId: 'fm-exp-08',
  },
];
