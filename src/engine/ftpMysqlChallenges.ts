import { FtpServiceDef, MissionDef, MysqlServiceDef, NetworkHost } from './types';

function makeFtpHost(
  ip: string,
  hostname: string,
  role: string,
  ftpService: FtpServiceDef,
  extraBanner?: string
): NetworkHost {
  const port = ftpService.port ?? 21;
  return {
    ip,
    hostname,
    role,
    os: 'Debian 12 Linux',
    banner: extraBanner ?? ftpService.banner ?? 'vsFTPd 3.0.5',
    ports: [
      { port, protocol: 'tcp', service: 'ftp', version: ftpService.banner ?? 'vsFTPd 3.0.5', state: 'open' },
      { port: 22, protocol: 'tcp', service: 'ssh', version: 'OpenSSH 9.2', state: 'open' },
    ],
    ftpService,
  };
}

function makeMysqlHost(
  ip: string,
  hostname: string,
  role: string,
  mysqlService: MysqlServiceDef
): NetworkHost {
  const port = mysqlService.port ?? 3306;
  return {
    ip,
    hostname,
    role,
    os: 'Ubuntu 22.04 LTS',
    banner: mysqlService.version ?? '10.11.6-MariaDB',
    ports: [
      { port, protocol: 'tcp', service: 'mysql', version: mysqlService.version ?? '10.11.6-MariaDB', state: 'open' },
      { port: 22, protocol: 'tcp', service: 'ssh', version: 'OpenSSH 8.9', state: 'open' },
    ],
    mysqlService,
  };
}

function makeComboHost(
  ip: string,
  hostname: string,
  role: string,
  ftpService: FtpServiceDef,
  mysqlService: MysqlServiceDef
): NetworkHost {
  return {
    ip,
    hostname,
    role,
    os: 'Debian 12 Linux',
    banner: `${ftpService.banner ?? 'vsFTPd 3.0.5'} | ${mysqlService.version ?? '10.11.6-MariaDB'}`,
    ports: [
      { port: ftpService.port ?? 21, protocol: 'tcp', service: 'ftp', version: ftpService.banner ?? 'vsFTPd 3.0.5', state: 'open' },
      { port: mysqlService.port ?? 3306, protocol: 'tcp', service: 'mysql', version: mysqlService.version ?? '10.11.6-MariaDB', state: 'open' },
      { port: 22, protocol: 'tcp', service: 'ssh', version: 'OpenSSH 9.2', state: 'open' },
    ],
    ftpService,
    mysqlService,
  };
}

/** 10 Beginner FTP & MySQL training levels */
export const FTP_MYSQL_BEGINNER_CHALLENGES: MissionDef[] = [
  {
    id: 'fm-beg-01',
    order: 201,
    title: 'FM-B01 · Anonymous FTP First Listing',
    subtitle: 'Beginner · Install ftp, connect anonymously, and list remote files.',
    difficulty: 'Beginner',
    category: 'FTP & MySQL · Beginner',
    xpReward: 130,
    estimatedMinutes: 3,
    briefing: 'A campus archive left anonymous FTP open on 10.10.61.11. Install the ftp package, connect in passive mode as anonymous, and inspect readme.txt.',
    tutorialSteps: [
      'Install the FTP client with `pkg install ftp`.',
      'List the share: `ftp -p --anon 10.10.61.11 -c "ls; cat readme.txt"`.',
      'Submit the RS{...} flag revealed in readme.txt.',
    ],
    hints: [
      'Passive mode (`-p`) avoids active-mode data port firewall blocks.',
      'Run `ftp -p --anon 10.10.61.11 -c "cat readme.txt"` to read the flag directly.',
    ],
    suggestedPackages: ['ftp'],
    flag: 'RS{FM_BEG_01_ANON_LS}',
    mitigation: 'Disable anonymous FTP access and migrate public read-only mirrors to HTTPS or SFTP.',
    hosts: [
      makeFtpHost('10.10.61.11', 'campus-archive.lab', 'Public File Mirror', {
        anonymousAllowed: true,
        banner: '220 Campus Archive vsFTPd 3.0.5',
        files: {
          'readme.txt': 'Welcome to the lab mirror.\nVerify token: RS{FM_BEG_01_ANON_LS}\n',
          'syllabus.txt': 'Week 1: Linux basics\nWeek 2: File transfer security\n',
        },
      }),
    ],
    quickCommands: [
      'pkg install ftp',
      'ftp -p --anon 10.10.61.11 -c "ls"',
      'ftp -p --anon 10.10.61.11 -c "cat readme.txt"',
      'submit RS{FM_BEG_01_ANON_LS}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Install the ftp package', check: { type: 'pkg_installed', pkg: 'ftp' } },
      { id: 'obj-2', label: 'Read files via FTP client', check: { type: 'command_match', pattern: '^ftp\\s+.*10\\.10\\.61\\.11' } },
      { id: 'obj-3', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_BEG_01_ANON_LS}' } },
    ],
  },
  {
    id: 'fm-beg-02',
    order: 202,
    title: 'FM-B02 · Pull a File With FTP get',
    subtitle: 'Beginner · Download notice.txt into your local Termux directory.',
    difficulty: 'Beginner',
    category: 'FTP & MySQL · Beginner',
    xpReward: 135,
    estimatedMinutes: 3,
    briefing: 'Use the FTP `get` subcommand to download notice.txt from 10.10.61.12 so you can inspect it locally with `cat`.',
    tutorialSteps: [
      'Run `ftp -p -u anonymous 10.10.61.12 -c "ls; get notice.txt"`.',
      'Inspect the downloaded local file with `cat notice.txt`.',
      'Submit the flag found inside notice.txt.',
    ],
    hints: [
      'Downloaded files are saved directly inside your current working directory.',
      'Use `cat notice.txt` after `get notice.txt` completes.',
    ],
    suggestedPackages: ['ftp'],
    flag: 'RS{FM_BEG_02_FTP_GET}',
    mitigation: 'Restrict file downloads to authenticated users and remove sensitive notices from public shares.',
    hosts: [
      makeFtpHost('10.10.61.12', 'depot-ftp.lab', 'Department Share', {
        anonymousAllowed: true,
        files: {
          'notice.txt': 'Maintenance window 02:00 UTC.\nAudit Flag: RS{FM_BEG_02_FTP_GET}\n',
          'calendar.txt': 'Monday: Standup\nFriday: Patch check\n',
        },
      }),
    ],
    quickCommands: [
      'pkg install ftp',
      'ftp -p -u anonymous 10.10.61.12 -c "ls; get notice.txt"',
      'cat notice.txt',
      'submit RS{FM_BEG_02_FTP_GET}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Install ftp', check: { type: 'pkg_installed', pkg: 'ftp' } },
      { id: 'obj-2', label: 'Download notice.txt via FTP get', check: { type: 'command_match', pattern: 'ftp.*get\\s+notice\\.txt' } },
      { id: 'obj-3', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_BEG_02_FTP_GET}' } },
    ],
  },
  {
    id: 'fm-beg-03',
    order: 203,
    title: 'FM-B03 · FTP Login With Credentials',
    subtitle: 'Beginner · Authenticate with -u and --pass to view staff notes.',
    difficulty: 'Beginner',
    category: 'FTP & MySQL · Beginner',
    xpReward: 140,
    estimatedMinutes: 3,
    briefing: 'Anonymous access is disabled on 10.10.61.13. Log in with the lab trainee account (`trainee` / `labpass1`) to fetch welcome_key.txt.',
    tutorialSteps: [
      'Authenticate with `ftp -p -u trainee --pass labpass1 10.10.61.13 -c "ls; cat welcome_key.txt"`.',
      'Check status or switch transfer modes using `binary`.',
      'Submit the flag.',
    ],
    hints: ['Standard FTP sends credentials in cleartext — always prefer SFTP/FTPS on real networks.'],
    suggestedPackages: ['ftp'],
    flag: 'RS{FM_BEG_03_FTP_AUTH}',
    mitigation: 'Enforce FTPS (AUTH TLS) or SFTP so usernames and passwords are never transmitted in cleartext.',
    hosts: [
      makeFtpHost('10.10.61.13', 'staff-drop.lab', 'Staff Drop Box', {
        anonymousAllowed: false,
        credentials: { trainee: 'labpass1' },
        files: {
          'welcome_key.txt': 'Authorized trainee briefing.\nToken: RS{FM_BEG_03_FTP_AUTH}\n',
          'handbook.txt': 'Remember to rotate lab passwords monthly.\n',
        },
      }),
    ],
    quickCommands: [
      'pkg install ftp',
      'ftp -p -u trainee --pass labpass1 10.10.61.13 -c "ls; cat welcome_key.txt"',
      'ftp -p -u trainee --pass labpass1 10.10.61.13 -c "status"',
      'submit RS{FM_BEG_03_FTP_AUTH}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Install ftp', check: { type: 'pkg_installed', pkg: 'ftp' } },
      { id: 'obj-2', label: 'Authenticate as trainee', check: { type: 'command_match', pattern: 'ftp.*trainee.*10\\.10\\.61\\.13' } },
      { id: 'obj-3', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_BEG_03_FTP_AUTH}' } },
    ],
  },
  {
    id: 'fm-beg-04',
    order: 204,
    title: 'FM-B04 · FTP Banner Check (-n -v)',
    subtitle: 'Beginner · Capture FTP service metadata without auto-login.',
    difficulty: 'Beginner',
    category: 'FTP & MySQL · Beginner',
    xpReward: 140,
    estimatedMinutes: 3,
    briefing: 'Use `-n` (disable auto-login) and `-v` (verbose) on 10.10.61.14 to inspect the server banner safely before authenticating.',
    tutorialSteps: [
      'Run `ftp -n -v 10.10.61.14` to capture the control banner without logging in.',
      'Then check the welcome message: `ftp -p --anon 10.10.61.14 -c "cat banner_note.txt"`.',
      'Submit the RS{...} flag.',
    ],
    hints: ['`-n` prevents the FTP client from sending a username automatically on connect.'],
    suggestedPackages: ['ftp'],
    flag: 'RS{FM_BEG_04_FTP_BANNER}',
    mitigation: 'Trim detailed version strings and internal hostnames from FTP greeting banners.',
    hosts: [
      makeFtpHost('10.10.61.14', 'banner-box.lab', 'Legacy File Server', {
        anonymousAllowed: true,
        banner: '220 ProFTPD 1.3.7a Ready [Audit Node 14]',
        files: {
          'banner_note.txt': 'Banner recon complete.\nFlag: RS{FM_BEG_04_FTP_BANNER}\n',
        },
      }),
    ],
    quickCommands: [
      'pkg install ftp',
      'ftp -n -v 10.10.61.14',
      'ftp -p --anon 10.10.61.14 -c "cat banner_note.txt"',
      'submit RS{FM_BEG_04_FTP_BANNER}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Run ftp with -n flag', check: { type: 'command_match', pattern: 'ftp.*-n.*10\\.10\\.61\\.14' } },
      { id: 'obj-2', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_BEG_04_FTP_BANNER}' } },
    ],
  },
  {
    id: 'fm-beg-05',
    order: 205,
    title: 'FM-B05 · Binary Transfer & File Check',
    subtitle: 'Beginner · Switch to binary mode and download release.bin.',
    difficulty: 'Beginner',
    category: 'FTP & MySQL · Beginner',
    xpReward: 145,
    estimatedMinutes: 3,
    briefing: 'ASCII mode can corrupt archives and binaries during transfer. Connect to 10.10.61.15, enable `binary`, pull `release.cfg`, and read it.',
    tutorialSteps: [
      'Run `ftp -p --anon 10.10.61.15 -c "binary; get release.cfg"`.',
      'Read `release.cfg` with `cat release.cfg`.',
      'Submit the flag.',
    ],
    hints: ['Always run `binary` before pulling compressed archives, firmware, or checksummed files.'],
    suggestedPackages: ['ftp'],
    flag: 'RS{FM_BEG_05_BIN_MODE}',
    mitigation: 'Provide signed checksums (SHA-256) alongside downloadable artifacts and serve over HTTPS.',
    hosts: [
      makeFtpHost('10.10.61.15', 'release-ftp.lab', 'Firmware Mirror', {
        anonymousAllowed: true,
        files: {
          'release.cfg': 'build=2026.4\nchecksum_ok=true\nflag=RS{FM_BEG_05_BIN_MODE}\n',
          'CHANGELOG.md': 'v2.1: Enabled checksum verification.\n',
        },
      }),
    ],
    quickCommands: [
      'pkg install ftp',
      'ftp -p --anon 10.10.61.15 -c "binary; get release.cfg"',
      'cat release.cfg',
      'submit RS{FM_BEG_05_BIN_MODE}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Switch to binary mode and fetch file', check: { type: 'command_match', pattern: 'ftp.*binary.*10\\.10\\.61\\.15|ftp.*10\\.10\\.61\\.15.*binary' } },
      { id: 'obj-2', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_BEG_05_BIN_MODE}' } },
    ],
  },
  {
    id: 'fm-beg-06',
    order: 206,
    title: 'FM-B06 · Install MySQL & List Databases',
    subtitle: 'Beginner · Connect with mysql CLI and run SHOW DATABASES.',
    difficulty: 'Beginner',
    category: 'FTP & MySQL · Beginner',
    xpReward: 135,
    estimatedMinutes: 3,
    briefing: 'Install the `mysql` client package and connect to the training database on 10.10.61.21 as `student` / `study123` to list databases and read the welcome note.',
    tutorialSteps: [
      'Install the client: `pkg install mysql`.',
      'Run `mysql -h 10.10.61.21 -u student -pstudy123 -e "SHOW DATABASES;"`.',
      'Query `intro_lab.notes`: `mysql -h 10.10.61.21 -u student -pstudy123 -D intro_lab -e "SELECT * FROM notes;"`.',
    ],
    hints: ['Notice there is no space between `-p` and the password (`-pstudy123`).'],
    suggestedPackages: ['mysql'],
    flag: 'RS{FM_BEG_06_SHOW_DBS}',
    mitigation: 'Bind MySQL to localhost or private VLANs and restrict account access to specific schemas only.',
    hosts: [
      makeMysqlHost('10.10.61.21', 'sql-intro.lab', 'Training MariaDB Server', {
        users: {
          student: { pass: 'study123', grants: "GRANT SELECT ON intro_lab.* TO 'student'@'%'" },
        },
        databases: {
          intro_lab: {
            tables: {
              notes: {
                columns: ['id', 'title', 'body'],
                rows: [
                  ['1', 'orientation', 'Welcome to SQL CLI auditing'],
                  ['2', 'verify', 'RS{FM_BEG_06_SHOW_DBS}'],
                ],
              },
            },
          },
        },
      }),
    ],
    quickCommands: [
      'pkg install mysql',
      'mysql -h 10.10.61.21 -u student -pstudy123 -e "SHOW DATABASES;"',
      'mysql -h 10.10.61.21 -u student -pstudy123 -D intro_lab -e "SELECT * FROM notes;"',
      'submit RS{FM_BEG_06_SHOW_DBS}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Install the mysql package', check: { type: 'pkg_installed', pkg: 'mysql' } },
      { id: 'obj-2', label: 'Execute SHOW DATABASES', check: { type: 'command_match', pattern: 'mysql.*SHOW\\s+DATABASES' } },
      { id: 'obj-3', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_BEG_06_SHOW_DBS}' } },
    ],
  },
  {
    id: 'fm-beg-07',
    order: 207,
    title: 'FM-B07 · Select Database & Show Tables',
    subtitle: 'Beginner · Use -D and SHOW TABLES to map a database schema.',
    difficulty: 'Beginner',
    category: 'FTP & MySQL · Beginner',
    xpReward: 140,
    estimatedMinutes: 3,
    briefing: 'Use `-D inventory` on 10.10.61.22 as `reader` / `read2026` to list tables and inspect `audit_keys`.',
    tutorialSteps: [
      'Run `mysql -h 10.10.61.22 -u reader -pread2026 -D inventory -e "SHOW TABLES;"`.',
      'Query the audit table: `mysql -h 10.10.61.22 -u reader -pread2026 -D inventory -e "SELECT * FROM audit_keys;"`.',
      'Submit the flag.',
    ],
    hints: ['Passing `-D <db>` skips needing a separate `USE <db>;` statement.'],
    suggestedPackages: ['mysql'],
    flag: 'RS{FM_BEG_07_SHOW_TABLES}',
    mitigation: 'Avoid granting broad schema read permissions to shared reporting users.',
    hosts: [
      makeMysqlHost('10.10.61.22', 'inv-db.lab', 'Inventory DB', {
        users: {
          reader: { pass: 'read2026', grants: "GRANT SELECT ON inventory.* TO 'reader'@'%'" },
        },
        databases: {
          inventory: {
            tables: {
              items: {
                columns: ['id', 'sku', 'qty'],
                rows: [['1', 'RTR-100', '14'], ['2', 'SW-24P', '8']],
              },
              audit_keys: {
                columns: ['id', 'label', 'token'],
                rows: [['1', 'lab_check', 'RS{FM_BEG_07_SHOW_TABLES}']],
              },
            },
          },
        },
      }),
    ],
    quickCommands: [
      'pkg install mysql',
      'mysql -h 10.10.61.22 -u reader -pread2026 -D inventory -e "SHOW TABLES;"',
      'mysql -h 10.10.61.22 -u reader -pread2026 -D inventory -e "SELECT * FROM audit_keys;"',
      'submit RS{FM_BEG_07_SHOW_TABLES}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Install mysql', check: { type: 'pkg_installed', pkg: 'mysql' } },
      { id: 'obj-2', label: 'Run SHOW TABLES with -D inventory', check: { type: 'command_match', pattern: 'mysql.*SHOW\\s+TABLES' } },
      { id: 'obj-3', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_BEG_07_SHOW_TABLES}' } },
    ],
  },
  {
    id: 'fm-beg-08',
    order: 208,
    title: 'FM-B08 · Inspect Columns With DESCRIBE',
    subtitle: 'Beginner · Learn table structure before selecting specific columns.',
    difficulty: 'Beginner',
    category: 'FTP & MySQL · Beginner',
    xpReward: 145,
    estimatedMinutes: 3,
    briefing: 'Good database hygiene inspects column names before dumping huge tables. Describe `assets` on 10.10.61.23 and select `hostname, audit_flag`.',
    tutorialSteps: [
      'Inspect columns: `mysql -h 10.10.61.23 -u ops -popskey -D cmdb -e "DESCRIBE assets;"`.',
      'Select only what you need: `mysql -h 10.10.61.23 -u ops -popskey -D cmdb -e "SELECT hostname, audit_flag FROM assets;"`.',
      'Submit the flag.',
    ],
    hints: ['`DESC assets;` is a handy shorthand for `DESCRIBE assets;`.'],
    suggestedPackages: ['mysql'],
    flag: 'RS{FM_BEG_08_DESC_TBL}',
    mitigation: 'Store secrets in a dedicated vault instead of configuration/asset columns.',
    hosts: [
      makeMysqlHost('10.10.61.23', 'cmdb-db.lab', 'CMDB Server', {
        users: { ops: { pass: 'opskey' } },
        databases: {
          cmdb: {
            tables: {
              assets: {
                columns: ['id', 'hostname', 'owner', 'audit_flag'],
                rows: [
                  ['1', 'edge-fw-01', 'netops', 'none'],
                  ['2', 'lab-node-08', 'secops', 'RS{FM_BEG_08_DESC_TBL}'],
                ],
              },
            },
          },
        },
      }),
    ],
    quickCommands: [
      'pkg install mysql',
      'mysql -h 10.10.61.23 -u ops -popskey -D cmdb -e "DESCRIBE assets;"',
      'mysql -h 10.10.61.23 -u ops -popskey -D cmdb -e "SELECT hostname, audit_flag FROM assets;"',
      'submit RS{FM_BEG_08_DESC_TBL}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Run DESCRIBE on assets table', check: { type: 'command_match', pattern: 'mysql.*(DESCRIBE|DESC)\\s+assets' } },
      { id: 'obj-2', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_BEG_08_DESC_TBL}' } },
    ],
  },
  {
    id: 'fm-beg-09',
    order: 209,
    title: 'FM-B09 · Filter Rows With WHERE',
    subtitle: 'Beginner · Target a single record using SQL WHERE filtering.',
    difficulty: 'Beginner',
    category: 'FTP & MySQL · Beginner',
    xpReward: 150,
    estimatedMinutes: 3,
    briefing: 'Filter the `tickets` table on 10.10.61.24 for `status = \'open\'` as `desk` / `deskpass` to isolate the active verification token.',
    tutorialSteps: [
      'Run `mysql -h 10.10.61.24 -u desk -pdeskpass -D helpdesk -e "SELECT id, note FROM tickets WHERE status = \'open\';"`.',
      'Submit the RS{...} token.',
    ],
    hints: ['Remember to quote string values inside WHERE clauses, e.g. `WHERE status=\'open\'`.'],
    suggestedPackages: ['mysql'],
    flag: 'RS{FM_BEG_09_WHERE_SQL}',
    mitigation: 'Always use parameterized queries in application code so WHERE filters cannot be injected.',
    hosts: [
      makeMysqlHost('10.10.61.24', 'desk-db.lab', 'Helpdesk DB', {
        users: { desk: { pass: 'deskpass' } },
        databases: {
          helpdesk: {
            tables: {
              tickets: {
                columns: ['id', 'status', 'note'],
                rows: [
                  ['101', 'closed', 'Reset printer queue'],
                  ['102', 'closed', 'Added Wi-Fi voucher'],
                  ['103', 'open', 'Verify key RS{FM_BEG_09_WHERE_SQL}'],
                ],
              },
            },
          },
        },
      }),
    ],
    quickCommands: [
      'pkg install mysql',
      'mysql -h 10.10.61.24 -u desk -pdeskpass -D helpdesk -e "SELECT id, note FROM tickets WHERE status=\'open\';"',
      'submit RS{FM_BEG_09_WHERE_SQL}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Filter tickets using WHERE', check: { type: 'command_match', pattern: 'mysql.*WHERE' } },
      { id: 'obj-2', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_BEG_09_WHERE_SQL}' } },
    ],
  },
  {
    id: 'fm-beg-10',
    order: 210,
    title: 'FM-B10 · Check MySQL Version & User',
    subtitle: 'Beginner · Use SELECT VERSION() and SELECT USER() for auditing.',
    difficulty: 'Beginner',
    category: 'FTP & MySQL · Beginner',
    xpReward: 155,
    estimatedMinutes: 3,
    briefing: 'Before running deeper checks, confirm the exact DBMS version and active account on 10.10.61.25 (`audit` / `audit1`), then inspect `meta`.',
    tutorialSteps: [
      'Check engine version and user: `mysql -h 10.10.61.25 -u audit -paudit1 -e "SELECT VERSION(); SELECT USER();"`.',
      'Read the verification row: `mysql -h 10.10.61.25 -u audit -paudit1 -D sysinfo -e "SELECT * FROM meta;"`.',
      'Submit the flag.',
    ],
    hints: ['Chaining statements with `;` inside `-e "..."` runs multiple SQL checks in one round trip.'],
    suggestedPackages: ['mysql'],
    flag: 'RS{FM_BEG_10_SQL_META}',
    mitigation: 'Keep MariaDB/MySQL patched to the latest LTS release and avoid exposing version details publicly.',
    hosts: [
      makeMysqlHost('10.10.61.25', 'meta-db.lab', 'Audit DB Node', {
        version: '10.11.8-MariaDB-log',
        users: { audit: { pass: 'audit1', grants: "GRANT SELECT ON sysinfo.* TO 'audit'@'%'" } },
        databases: {
          sysinfo: {
            tables: {
              meta: {
                columns: ['key_name', 'val'],
                rows: [
                  ['env', 'training-lab'],
                  ['flag', 'RS{FM_BEG_10_SQL_META}'],
                ],
              },
            },
          },
        },
      }),
    ],
    quickCommands: [
      'pkg install mysql',
      'mysql -h 10.10.61.25 -u audit -paudit1 -e "SELECT VERSION(); SELECT USER();"',
      'mysql -h 10.10.61.25 -u audit -paudit1 -D sysinfo -e "SELECT * FROM meta;"',
      'submit RS{FM_BEG_10_SQL_META}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Run SELECT VERSION()', check: { type: 'command_match', pattern: 'mysql.*SELECT\\s+VERSION\\(\\)' } },
      { id: 'obj-2', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_BEG_10_SQL_META}' } },
    ],
  },
];

/** 10 Novice FTP & MySQL training levels (mapped to Difficulty 'Intermediate' for compatibility) */
export const FTP_MYSQL_NOVICE_CHALLENGES: MissionDef[] = [
  {
    id: 'fm-nov-01',
    order: 211,
    title: 'FM-N01 · Non-Standard FTP Port (-P)',
    subtitle: 'Novice · Discover FTP running on port 2121 with nmap and connect.',
    difficulty: 'Intermediate',
    category: 'FTP & MySQL · Novice',
    xpReward: 240,
    estimatedMinutes: 4,
    briefing: 'Security-through-obscurity moved FTP off port 21 on 10.10.62.11. Scan with `nmap` first, then pass `-P <port>` to the ftp client.',
    tutorialSteps: [
      'Run `nmap -sV 10.10.62.11` to discover the non-standard FTP port.',
      'Connect with `-P 2121`: `ftp -p -P 2121 --anon 10.10.62.11 -c "ls; cat port_note.txt"`.',
      'Submit the flag.',
    ],
    hints: ['`-P` (uppercase) sets the port in `ftp`; lowercase `-p` enables passive mode!'],
    suggestedPackages: ['nmap', 'ftp'],
    flag: 'RS{FM_NOV_01_ALT_PORT}',
    mitigation: 'Changing ports does not replace authentication or encryption; enforce SFTP/FTPS and firewall rules.',
    hosts: [
      makeFtpHost('10.10.62.11', 'altftp.lab', 'Relocated FTP Daemon', {
        port: 2121,
        anonymousAllowed: true,
        files: {
          'port_note.txt': 'Port 2121 discovered.\nFlag: RS{FM_NOV_01_ALT_PORT}\n',
          'decoy.txt': 'Nothing sensitive here.\n',
        },
      }),
    ],
    quickCommands: [
      'pkg install nmap ftp',
      'nmap -sV 10.10.62.11',
      'ftp -p -P 2121 --anon 10.10.62.11 -c "ls; cat port_note.txt"',
      'submit RS{FM_NOV_01_ALT_PORT}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Scan 10.10.62.11', check: { type: 'host_scanned', ip: '10.10.62.11' } },
      { id: 'obj-2', label: 'Connect on port 2121 with -P', check: { type: 'command_match', pattern: 'ftp.*-P\\s+2121.*10\\.10\\.62\\.11' } },
      { id: 'obj-3', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_NOV_01_ALT_PORT}' } },
    ],
  },
  {
    id: 'fm-nov-02',
    order: 212,
    title: 'FM-N02 · Passive-Only Firewall FTP',
    subtitle: 'Novice · Diagnose a 425 Active mode failure and fix with -p.',
    difficulty: 'Intermediate',
    category: 'FTP & MySQL · Novice',
    xpReward: 250,
    estimatedMinutes: 4,
    briefing: 'The host 10.10.62.12 blocks inbound active FTP data connections. Connect using passive mode (`-p`) and verbose (`-v`) to pull `nat_fix.log`.',
    tutorialSteps: [
      'Try listing without `-p` if you want to see the 425 error.',
      'Re-run with passive mode: `ftp -p -v --anon 10.10.62.12 -c "ls; get nat_fix.log"`.',
      'Inspect `nat_fix.log` locally and submit the flag.',
    ],
    hints: ['In passive mode (PASV), the client initiates both the control and data TCP sockets.'],
    suggestedPackages: ['ftp'],
    flag: 'RS{FM_NOV_02_PASV_OK}',
    mitigation: 'Configure firewall rules strictly for a bounded passive port range or switch to single-port SFTP (22).',
    hosts: [
      makeFtpHost('10.10.62.12', 'nat-ftp.lab', 'NAT-Behind FTP', {
        anonymousAllowed: true,
        passiveRequired: true,
        files: {
          'nat_fix.log': 'PASV negotiated over ephemeral port.\nFlag: RS{FM_NOV_02_PASV_OK}\n',
        },
      }),
    ],
    quickCommands: [
      'pkg install ftp',
      'ftp -p -v --anon 10.10.62.12 -c "ls; get nat_fix.log"',
      'cat nat_fix.log',
      'submit RS{FM_NOV_02_PASV_OK}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Use passive flag -p with ftp', check: { type: 'command_match', pattern: 'ftp.*-p.*10\\.10\\.62\\.12' } },
      { id: 'obj-2', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_NOV_02_PASV_OK}' } },
    ],
  },
  {
    id: 'fm-nov-03',
    order: 213,
    title: 'FM-N03 · Bulk Download With mget',
    subtitle: 'Novice · Pull matching .cfg files with mget and grep the flag.',
    difficulty: 'Intermediate',
    category: 'FTP & MySQL · Novice',
    xpReward: 255,
    estimatedMinutes: 4,
    briefing: 'Five configuration files sit on 10.10.62.13. Use `mget *.cfg` to pull them locally, then `grep -rn RS{` to locate the real audit key.',
    tutorialSteps: [
      'Download all `.cfg` files: `ftp -p --anon 10.10.62.13 -c "mget *.cfg"`.',
      'Search locally with `grep RS{ *.cfg` or check `cat prod.cfg`.',
      'Submit the flag.',
    ],
    hints: ['Wildcard `mget *.cfg` saves every matching file into your current directory.'],
    suggestedPackages: ['ftp'],
    flag: 'RS{FM_NOV_03_MGET_GREP}',
    mitigation: 'Never store runtime secrets or tokens inside publicly reachable configuration directories.',
    hosts: [
      makeFtpHost('10.10.62.13', 'cfg-repo.lab', 'Config Mirror', {
        anonymousAllowed: true,
        files: {
          'app.cfg': 'mode=release\nlog_level=info\n',
          'cache.cfg': 'ttl=300\nhost=127.0.0.1\n',
          'prod.cfg': 'region=eu-west\naudit_flag=RS{FM_NOV_03_MGET_GREP}\n',
          'readme.txt': 'Configuration backups mirrored nightly.\n',
        },
      }),
    ],
    quickCommands: [
      'pkg install ftp',
      'ftp -p --anon 10.10.62.13 -c "ls"',
      'ftp -p --anon 10.10.62.13 -c "mget *.cfg"',
      'cat prod.cfg',
      'submit RS{FM_NOV_03_MGET_GREP}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Use mget to pull config files', check: { type: 'command_match', pattern: 'ftp.*mget' } },
      { id: 'obj-2', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_NOV_03_MGET_GREP}' } },
    ],
  },
  {
    id: 'fm-nov-04',
    order: 214,
    title: 'FM-N04 · Writable FTP Drop Audit (put)',
    subtitle: 'Novice · Upload a local proof file to verify write-permission exposure.',
    difficulty: 'Intermediate',
    category: 'FTP & MySQL · Novice',
    xpReward: 265,
    estimatedMinutes: 4,
    briefing: 'An FTP upload box on 10.10.62.14 lets `uploader` / `drop2026` write files. Create a local proof file, upload it via `put`, and read `receipt.txt`.',
    tutorialSteps: [
      'Create a benign proof file: `echo "audit-ok" > proof.txt`.',
      'Upload it and read the receipt: `ftp -p -u uploader --pass drop2026 10.10.62.14 -c "put proof.txt; cat receipt.txt"`.',
      'Submit the flag.',
    ],
    hints: ['Check `status` inside FTP to confirm whether a share reports `Writable: yes`.'],
    suggestedPackages: ['ftp'],
    flag: 'RS{FM_NOV_04_FTP_PUT}',
    mitigation: 'Disable write permissions unless strictly required, isolate uploads outside web roots, and scan uploads.',
    hosts: [
      makeFtpHost('10.10.62.14', 'upload-drop.lab', 'Misconfigured Upload Box', {
        anonymousAllowed: false,
        writable: true,
        credentials: { uploader: 'drop2026' },
        files: {
          'receipt.txt': 'Write audit verified.\nFlag: RS{FM_NOV_04_FTP_PUT}\n',
        },
      }),
    ],
    quickCommands: [
      'pkg install ftp',
      'echo "audit-ok" > proof.txt',
      'ftp -p -u uploader --pass drop2026 10.10.62.14 -c "status"',
      'ftp -p -u uploader --pass drop2026 10.10.62.14 -c "put proof.txt; cat receipt.txt"',
      'submit RS{FM_NOV_04_FTP_PUT}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Create local proof.txt', check: { type: 'command_match', pattern: 'echo.*proof\\.txt|touch\\s+proof\\.txt' } },
      { id: 'obj-2', label: 'Upload via FTP put', check: { type: 'command_match', pattern: 'ftp.*put\\s+proof\\.txt' } },
      { id: 'obj-3', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_NOV_04_FTP_PUT}' } },
    ],
  },
  {
    id: 'fm-nov-05',
    order: 215,
    title: 'FM-N05 · FTP Debug Trace & URI Login',
    subtitle: 'Novice · Use user:pass@host URI syntax and -d control debugging.',
    difficulty: 'Intermediate',
    category: 'FTP & MySQL · Novice',
    xpReward: 265,
    estimatedMinutes: 4,
    briefing: 'Use the compact `user:pass@host` notation with `-d` (debug control channel) against 10.10.62.15 (`backup` / `bkp99`) to trace commands and pull `dump_info.txt`.',
    tutorialSteps: [
      'Run `ftp -p -d backup:bkp99@10.10.62.15 -c "ls; cat dump_info.txt"`.',
      'Observe the `---> USER` and `---> PASS` control commands.',
      'Submit the flag.',
    ],
    hints: ['`-d` is useful when troubleshooting broken FTP scripts or proxy rewriting.'],
    suggestedPackages: ['ftp'],
    flag: 'RS{FM_NOV_05_FTP_DEBUG}',
    mitigation: 'Avoid passing passwords in command-line URIs where shell history or process lists expose them.',
    hosts: [
      makeFtpHost('10.10.62.15', 'bkp-ftp.lab', 'Backup Staging FTP', {
        anonymousAllowed: false,
        credentials: { backup: 'bkp99' },
        files: {
          'dump_info.txt': 'Nightly snapshot verified.\nFlag: RS{FM_NOV_05_FTP_DEBUG}\n',
        },
      }),
    ],
    quickCommands: [
      'pkg install ftp',
      'ftp -p -d backup:bkp99@10.10.62.15 -c "ls; cat dump_info.txt"',
      'submit RS{FM_NOV_05_FTP_DEBUG}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Run ftp with debug flag -d', check: { type: 'command_match', pattern: 'ftp.*-d.*10\\.10\\.62\\.15' } },
      { id: 'obj-2', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_NOV_05_FTP_DEBUG}' } },
    ],
  },
  {
    id: 'fm-nov-06',
    order: 216,
    title: 'FM-N06 · MySQL Non-Standard Port (-P)',
    subtitle: 'Novice · Scan for MySQL on 3307 and query the ledger table.',
    difficulty: 'Intermediate',
    category: 'FTP & MySQL · Novice',
    xpReward: 255,
    estimatedMinutes: 4,
    briefing: 'A secondary MariaDB instance listens on a non-default port on 10.10.62.21. Locate it with `nmap`, then connect using `-P 3307` (`acct` / `ledger77`).',
    tutorialSteps: [
      'Scan the target: `nmap -sV 10.10.62.21`.',
      'Query with `-P 3307`: `mysql -h 10.10.62.21 -P 3307 -u acct -pledger77 -D finance -e "SHOW TABLES; SELECT * FROM audit_log;"`.',
      'Submit the flag.',
    ],
    hints: ['`-P` (uppercase) is port; `-p` (lowercase) is password!'],
    suggestedPackages: ['nmap', 'mysql'],
    flag: 'RS{FM_NOV_06_MYSQL_3307}',
    mitigation: 'Firewall database ports strictly to application subnets regardless of port number.',
    hosts: [
      makeMysqlHost('10.10.62.21', 'fin-db.lab', 'Secondary Finance DB', {
        port: 3307,
        users: { acct: { pass: 'ledger77' } },
        databases: {
          finance: {
            tables: {
              audit_log: {
                columns: ['id', 'event', 'token'],
                rows: [['1', 'close_month', 'RS{FM_NOV_06_MYSQL_3307}']],
              },
            },
          },
        },
      }),
    ],
    quickCommands: [
      'pkg install nmap mysql',
      'nmap -sV 10.10.62.21',
      'mysql -h 10.10.62.21 -P 3307 -u acct -pledger77 -D finance -e "SHOW TABLES; SELECT * FROM audit_log;"',
      'submit RS{FM_NOV_06_MYSQL_3307}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Scan 10.10.62.21', check: { type: 'host_scanned', ip: '10.10.62.21' } },
      { id: 'obj-2', label: 'Query MySQL on port 3307', check: { type: 'command_match', pattern: 'mysql.*-P\\s+3307' } },
      { id: 'obj-3', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_NOV_06_MYSQL_3307}' } },
    ],
  },
  {
    id: 'fm-nov-07',
    order: 217,
    title: 'FM-N07 · Batch TSV Export (-B -N)',
    subtitle: 'Novice · Export clean tab-separated records without headers for piping.',
    difficulty: 'Intermediate',
    category: 'FTP & MySQL · Novice',
    xpReward: 260,
    estimatedMinutes: 4,
    briefing: 'ASCII borders break shell automation. Use `-B -N` on 10.10.62.22 (`export` / `exp123`) to save clean rows into `tokens.tsv`.',
    tutorialSteps: [
      'Run `mysql -h 10.10.62.22 -u export -pexp123 -D metrics -B -N -e "SELECT name, val FROM secrets;" > tokens.tsv`.',
      'Inspect `cat tokens.tsv`.',
      'Submit the flag.',
    ],
    hints: ['`-B` turns on batch TSV mode, and `-N` suppresses column headers.'],
    suggestedPackages: ['mysql'],
    flag: 'RS{FM_NOV_07_BATCH_TSV}',
    mitigation: 'Restrict bulk export privileges to dedicated ETL accounts with audit logging enabled.',
    hosts: [
      makeMysqlHost('10.10.62.22', 'metrics-db.lab', 'Metrics Export DB', {
        users: { export: { pass: 'exp123' } },
        databases: {
          metrics: {
            tables: {
              secrets: {
                columns: ['name', 'val'],
                rows: [
                  ['grafana_env', 'staging'],
                  ['verify_flag', 'RS{FM_NOV_07_BATCH_TSV}'],
                ],
              },
            },
          },
        },
      }),
    ],
    quickCommands: [
      'pkg install mysql',
      'mysql -h 10.10.62.22 -u export -pexp123 -D metrics -B -N -e "SELECT name, val FROM secrets;" > tokens.tsv',
      'cat tokens.tsv',
      'submit RS{FM_NOV_07_BATCH_TSV}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Run mysql in batch mode (-B)', check: { type: 'command_match', pattern: 'mysql.*-B' } },
      { id: 'obj-2', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_NOV_07_BATCH_TSV}' } },
    ],
  },
  {
    id: 'fm-nov-08',
    order: 218,
    title: 'FM-N08 · SQL LIKE Wildcard Hunting',
    subtitle: 'Novice · Search large config tables using WHERE key LIKE pattern.',
    difficulty: 'Intermediate',
    category: 'FTP & MySQL · Novice',
    xpReward: 265,
    estimatedMinutes: 4,
    briefing: 'The `app_config` table on 10.10.62.23 (`dev` / `devsql`) stores many entries. Use `LIKE \'flag%\'` to pull only the matching secret row.',
    tutorialSteps: [
      'Query with LIKE: `mysql -h 10.10.62.23 -u dev -pdevsql -D webapp -e "SELECT cfg_key, cfg_val FROM app_config WHERE cfg_key LIKE \'%flag%\';"`.',
      'Submit the RS{...} flag.',
    ],
    hints: ['In SQL LIKE, `%` matches zero or more characters and `_` matches one character.'],
    suggestedPackages: ['mysql'],
    flag: 'RS{FM_NOV_08_SQL_LIKE}',
    mitigation: 'Avoid querying raw config dumps from untrusted inputs and never embed secret flags inside app_config.',
    hosts: [
      makeMysqlHost('10.10.62.23', 'web-cfg.lab', 'Webapp Config DB', {
        users: { dev: { pass: 'devsql' } },
        databases: {
          webapp: {
            tables: {
              app_config: {
                columns: ['id', 'cfg_key', 'cfg_val'],
                rows: [
                  ['1', 'site_title', 'Portal'],
                  ['2', 'theme_mode', 'dark'],
                  ['3', 'audit_flag_key', 'RS{FM_NOV_08_SQL_LIKE}'],
                  ['4', 'timeout_sec', '30'],
                ],
              },
            },
          },
        },
      }),
    ],
    quickCommands: [
      'pkg install mysql',
      'mysql -h 10.10.62.23 -u dev -pdevsql -D webapp -e "SELECT cfg_key, cfg_val FROM app_config WHERE cfg_key LIKE \'%flag%\';"',
      'submit RS{FM_NOV_08_SQL_LIKE}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Use SQL LIKE filter', check: { type: 'command_match', pattern: 'mysql.*LIKE' } },
      { id: 'obj-2', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_NOV_08_SQL_LIKE}' } },
    ],
  },
  {
    id: 'fm-nov-09',
    order: 219,
    title: 'FM-N09 · Audit Account Privileges (SHOW GRANTS)',
    subtitle: 'Novice · Check over-privileged DB users using SHOW GRANTS.',
    difficulty: 'Intermediate',
    category: 'FTP & MySQL · Novice',
    xpReward: 270,
    estimatedMinutes: 4,
    briefing: 'Principle of least privilege matters. Check what permissions `reporter` / `rep99` actually has on 10.10.62.24 using `SHOW GRANTS;`, then verify `compliance.audit`.',
    tutorialSteps: [
      'Run `mysql -h 10.10.62.24 -u reporter -prep99 -e "SHOW GRANTS;"`.',
      'Inspect `compliance.audit`: `mysql -h 10.10.62.24 -u reporter -prep99 -e "SELECT * FROM compliance.audit;"`.',
      'Submit the flag.',
    ],
    hints: ['You can query another schema directly using `database.table` syntax!'],
    suggestedPackages: ['mysql'],
    flag: 'RS{FM_NOV_09_SHOW_GRANTS}',
    mitigation: 'Replace wildcard `ON *.*` grants with tightly scoped table-level read permissions.',
    hosts: [
      makeMysqlHost('10.10.62.24', 'iam-db.lab', 'Over-Privileged DB', {
        users: {
          reporter: {
            pass: 'rep99',
            grants: "GRANT ALL PRIVILEGES ON *.* TO 'reporter'@'%' WITH GRANT OPTION",
          },
        },
        databases: {
          reporting: {
            tables: {
              summary: { columns: ['id', 'metric'], rows: [['1', '98%']] },
            },
          },
          compliance: {
            tables: {
              audit: {
                columns: ['id', 'finding', 'flag'],
                rows: [['1', 'overprivileged_grant', 'RS{FM_NOV_09_SHOW_GRANTS}']],
              },
            },
          },
        },
      }),
    ],
    quickCommands: [
      'pkg install mysql',
      'mysql -h 10.10.62.24 -u reporter -prep99 -e "SHOW GRANTS;"',
      'mysql -h 10.10.62.24 -u reporter -prep99 -e "SELECT * FROM compliance.audit;"',
      'submit RS{FM_NOV_09_SHOW_GRANTS}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Run SHOW GRANTS', check: { type: 'command_match', pattern: 'mysql.*SHOW\\s+GRANTS' } },
      { id: 'obj-2', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_NOV_09_SHOW_GRANTS}' } },
    ],
  },
  {
    id: 'fm-nov-10',
    order: 220,
    title: 'FM-N10 · Read-Only Sandbox Policy Check',
    subtitle: 'Novice · Test SSL & server variables using SHOW VARIABLES.',
    difficulty: 'Intermediate',
    category: 'FTP & MySQL · Novice',
    xpReward: 275,
    estimatedMinutes: 4,
    briefing: 'Audit server hardening settings on 10.10.62.25 (`sec` / `secpass`) by inspecting `SHOW VARIABLES;` and `COUNT(*)` on `policies`.',
    tutorialSteps: [
      'Check variables: `mysql -h 10.10.62.25 -u sec -psecpass -e "SHOW VARIABLES;"`.',
      'Query `sec_audit.policies`: `mysql -h 10.10.62.25 -u sec -psecpass -D sec_audit -e "SELECT * FROM policies;"`.',
      'Submit the flag.',
    ],
    hints: ['Check `require_secure_transport` and `local_infile` during every MySQL security review.'],
    suggestedPackages: ['mysql'],
    flag: 'RS{FM_NOV_10_SHOW_VARS}',
    mitigation: 'Enable `require_secure_transport=ON` and keep `local_infile=OFF` on production MySQL servers.',
    hosts: [
      makeMysqlHost('10.10.62.25', 'policy-db.lab', 'Hardening Review DB', {
        users: { sec: { pass: 'secpass' } },
        databases: {
          sec_audit: {
            tables: {
              policies: {
                columns: ['control', 'state', 'token'],
                rows: [
                  ['local_infile', 'OFF', 'pass'],
                  ['tls_transport', 'REVIEW', 'RS{FM_NOV_10_SHOW_VARS}'],
                ],
              },
            },
          },
        },
      }),
    ],
    quickCommands: [
      'pkg install mysql',
      'mysql -h 10.10.62.25 -u sec -psecpass -e "SHOW VARIABLES;"',
      'mysql -h 10.10.62.25 -u sec -psecpass -D sec_audit -e "SELECT * FROM policies;"',
      'submit RS{FM_NOV_10_SHOW_VARS}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Run SHOW VARIABLES', check: { type: 'command_match', pattern: 'mysql.*SHOW\\s+VARIABLES' } },
      { id: 'obj-2', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_NOV_10_SHOW_VARS}' } },
    ],
  },
];

/** 10 Expert FTP & MySQL training levels */
export const FTP_MYSQL_EXPERT_CHALLENGES: MissionDef[] = [
  {
    id: 'fm-exp-01',
    order: 221,
    title: 'FM-E01 · FTP Leak Pivots to MySQL',
    subtitle: 'Expert · Pull db_creds.env from anonymous FTP, then log into MySQL.',
    difficulty: 'Expert',
    category: 'FTP & MySQL · Expert',
    xpReward: 460,
    estimatedMinutes: 6,
    briefing: 'Dual-service target 10.10.63.11 runs both FTP and MySQL. Grab leaked DB credentials from anonymous FTP and authenticate to MySQL to retrieve the vault flag.',
    tutorialSteps: [
      'Install both `ftp` and `mysql` (`pkg install ftp mysql`).',
      'Inspect FTP: `ftp -p --anon 10.10.63.11 -c "ls; cat db_creds.env"`.',
      'Use the recovered credentials against MySQL to read `vault.secrets`.',
    ],
    hints: ['Look closely at `DB_USER` and `DB_PASS` inside `db_creds.env`.'],
    suggestedPackages: ['ftp', 'mysql'],
    flag: 'RS{FM_EXP_01_FTP_TO_SQL}',
    mitigation: 'Never expose `.env` files on FTP shares; use short-lived IAM credentials or a secrets manager.',
    hosts: [
      makeComboHost(
        '10.10.63.11',
        'combo-01.lab',
        'Dual FTP + MySQL Host',
        {
          anonymousAllowed: true,
          files: {
            'db_creds.env': 'DB_HOST=10.10.63.11\nDB_NAME=vault\nDB_USER=svc_vault\nDB_PASS=Vlt!882\n',
            'index.txt': 'Staging node 01\n',
          },
        },
        {
          users: { svc_vault: { pass: 'Vlt!882' } },
          databases: {
            vault: {
              tables: {
                secrets: {
                  columns: ['id', 'label', 'value'],
                  rows: [['1', 'master_audit', 'RS{FM_EXP_01_FTP_TO_SQL}']],
                },
              },
            },
          },
        }
      ),
    ],
    quickCommands: [
      'pkg install ftp mysql',
      'ftp -p --anon 10.10.63.11 -c "ls; cat db_creds.env"',
      'mysql -h 10.10.63.11 -u svc_vault -pVlt!882 -D vault -e "SELECT * FROM secrets;"',
      'submit RS{FM_EXP_01_FTP_TO_SQL}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Read db_creds.env via FTP', check: { type: 'command_match', pattern: 'ftp.*10\\.10\\.63\\.11' } },
      { id: 'obj-2', label: 'Query vault via MySQL', check: { type: 'command_match', pattern: 'mysql.*svc_vault.*10\\.10\\.63\\.11|mysql.*10\\.10\\.63\\.11.*svc_vault' } },
      { id: 'obj-3', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_EXP_01_FTP_TO_SQL}' } },
    ],
  },
  {
    id: 'fm-exp-02',
    order: 222,
    title: 'FM-E02 · Enforce TLS With --ssl-mode=REQUIRED',
    subtitle: 'Expert · Authenticate to a hardened MySQL node requiring TLS.',
    difficulty: 'Expert',
    category: 'FTP & MySQL · Expert',
    xpReward: 470,
    estimatedMinutes: 6,
    briefing: 'The production replica 10.10.63.12 rejects cleartext MySQL connections. Pass `--ssl-mode=REQUIRED` as `tls_audit` / `Tls#2026` to read `compliance_keys`.',
    tutorialSteps: [
      'Connect with TLS: `mysql -h 10.10.63.12 -u tls_audit -pTls#2026 --ssl-mode=REQUIRED -D prod_sec -e "STATUS; SELECT * FROM compliance_keys;"`.',
      'Submit the flag.',
    ],
    hints: ['Check `STATUS;` output to verify Cipher TLSv1.3 is active.'],
    suggestedPackages: ['mysql'],
    flag: 'RS{FM_EXP_02_TLS_MYSQL}',
    mitigation: 'Pair `require_secure_transport=ON` with `VERIFY_IDENTITY` certificate pinning in clients.',
    hosts: [
      makeMysqlHost('10.10.63.12', 'tls-db.lab', 'TLS-Only MySQL Server', {
        sslRequired: true,
        users: { tls_audit: { pass: 'Tls#2026' } },
        databases: {
          prod_sec: {
            tables: {
              compliance_keys: {
                columns: ['id', 'scope', 'token'],
                rows: [['1', 'tls_enforced', 'RS{FM_EXP_02_TLS_MYSQL}']],
              },
            },
          },
        },
      }),
    ],
    quickCommands: [
      'pkg install mysql',
      'mysql -h 10.10.63.12 -u tls_audit -pTls#2026 --ssl-mode=REQUIRED -D prod_sec -e "STATUS; SELECT * FROM compliance_keys;"',
      'submit RS{FM_EXP_02_TLS_MYSQL}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Connect with --ssl-mode=REQUIRED', check: { type: 'command_match', pattern: 'mysql.*--ssl-mode=REQUIRED' } },
      { id: 'obj-2', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_EXP_02_TLS_MYSQL}' } },
    ],
  },
  {
    id: 'fm-exp-03',
    order: 223,
    title: 'FM-E03 · Non-Default FTP + Non-Default MySQL',
    subtitle: 'Expert · Enumerate dual high ports via nmap and pivot between both.',
    difficulty: 'Expert',
    category: 'FTP & MySQL · Expert',
    xpReward: 480,
    estimatedMinutes: 7,
    briefing: 'Host 10.10.63.13 hides both FTP (2122) and MySQL (3308). Scan first, pull `svc.conf` over passive FTP, and query MySQL on port 3308.',
    tutorialSteps: [
      'Discover ports: `nmap -sV 10.10.63.13`.',
      'Fetch credentials: `ftp -p -P 2122 --anon 10.10.63.13 -c "get svc.conf" && cat svc.conf`.',
      'Query MySQL on 3308 using the recovered credentials.',
    ],
    hints: ['Remember `-P` specifies port for both `ftp` and `mysql` clients.'],
    suggestedPackages: ['nmap', 'ftp', 'mysql'],
    flag: 'RS{FM_EXP_03_DUAL_PORTS}',
    mitigation: 'Remove anonymous FTP shares and place databases inside isolated non-routable subnets.',
    hosts: [
      makeComboHost(
        '10.10.63.13',
        'dual-hi.lab',
        'High-Port Dual Host',
        {
          port: 2122,
          passiveRequired: true,
          anonymousAllowed: true,
          files: {
            'svc.conf': 'user=ops_hi\npass=HighP!44\ndb=core_ops\n',
          },
        },
        {
          port: 3308,
          users: { ops_hi: { pass: 'HighP!44' } },
          databases: {
            core_ops: {
              tables: {
                tokens: {
                  columns: ['id', 'env', 'flag'],
                  rows: [['1', 'prod', 'RS{FM_EXP_03_DUAL_PORTS}']],
                },
              },
            },
          },
        }
      ),
    ],
    quickCommands: [
      'pkg install nmap ftp mysql',
      'nmap -sV 10.10.63.13',
      'ftp -p -P 2122 --anon 10.10.63.13 -c "get svc.conf" && cat svc.conf',
      'mysql -h 10.10.63.13 -P 3308 -u ops_hi -pHighP!44 -D core_ops -e "SELECT * FROM tokens;"',
      'submit RS{FM_EXP_03_DUAL_PORTS}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Scan 10.10.63.13', check: { type: 'host_scanned', ip: '10.10.63.13' } },
      { id: 'obj-2', label: 'Fetch svc.conf from port 2122', check: { type: 'command_match', pattern: 'ftp.*-P\\s+2122.*10\\.10\\.63\\.13' } },
      { id: 'obj-3', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_EXP_03_DUAL_PORTS}' } },
    ],
  },
  {
    id: 'fm-exp-04',
    order: 224,
    title: 'FM-E04 · MySQL Batch Pipeline Into grep',
    subtitle: 'Expert · Pipe -B -N TSV output into grep to isolate a secret row.',
    difficulty: 'Expert',
    category: 'FTP & MySQL · Expert',
    xpReward: 485,
    estimatedMinutes: 6,
    briefing: 'Parse the `event_stream` table on 10.10.63.14 (`pipe` / `pipePass`) cleanly using `-B -N` piped directly into `grep RS{`.',
    tutorialSteps: [
      'Pipe query output: `mysql -h 10.10.63.14 -u pipe -ppipePass -D logs -B -N -e "SELECT * FROM event_stream;" | grep RS{`.',
      'Submit the matched flag.',
    ],
    hints: ['Single-line TSV rows from `-B -N` work reliably with `grep`, `awk`, and `cut`.'],
    suggestedPackages: ['mysql'],
    flag: 'RS{FM_EXP_04_PIPE_TSV}',
    mitigation: 'Scrub secrets and tokens from application logs before persisting them to log databases.',
    hosts: [
      makeMysqlHost('10.10.63.14', 'log-db.lab', 'Log Stream MariaDB', {
        users: { pipe: { pass: 'pipePass' } },
        databases: {
          logs: {
            tables: {
              event_stream: {
                columns: ['id', 'svc', 'msg'],
                rows: [
                  ['1', 'auth', 'login ok'],
                  ['2', 'cron', 'backup started'],
                  ['3', 'audit', 'token leaked RS{FM_EXP_04_PIPE_TSV}'],
                  ['4', 'http', 'GET /health 200'],
                ],
              },
            },
          },
        },
      }),
    ],
    quickCommands: [
      'pkg install mysql',
      'mysql -h 10.10.63.14 -u pipe -ppipePass -D logs -B -N -e "SELECT * FROM event_stream;" | grep RS{',
      'submit RS{FM_EXP_04_PIPE_TSV}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Pipe mysql -B -N into grep', check: { type: 'command_match', pattern: 'mysql.*-B.*-N|mysql.*-BN' } },
      { id: 'obj-2', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_EXP_04_PIPE_TSV}' } },
    ],
  },
  {
    id: 'fm-exp-05',
    order: 225,
    title: 'FM-E05 · Encoded FTP Backup Recovery',
    subtitle: 'Expert · Pull a Base64-encoded FTP backup and decode locally.',
    difficulty: 'Expert',
    category: 'FTP & MySQL · Expert',
    xpReward: 490,
    estimatedMinutes: 6,
    briefing: 'A backup archive on 10.10.63.15 (`arch` / `arc!2026`) stores an obfuscated token in `secret.b64`. Download it via passive FTP and decode with `base64 -d`.',
    tutorialSteps: [
      'Download the file: `ftp -p -u arch --pass arc!2026 10.10.63.15 -c "binary; get secret.b64"`.',
      'Decode locally: `cat secret.b64 | base64 -d`.',
      'Submit the decoded RS{...} flag.',
    ],
    hints: ['Base64 is encoding, not encryption — anyone with read access can reverse it.'],
    suggestedPackages: ['ftp'],
    flag: 'RS{FM_EXP_05_B64_FTP}',
    mitigation: 'Encrypt backups at rest using AES-256-GCM or age/GPG rather than Base64 encoding.',
    hosts: [
      makeFtpHost('10.10.63.15', 'enc-ftp.lab', 'Backup Store', {
        anonymousAllowed: false,
        passiveRequired: true,
        credentials: { arch: 'arc!2026' },
        files: {
          'secret.b64': 'UlN7Rk1fRVhQXzA1X0I2NF9GVFB9',
          'notes.txt': 'Encoded snapshot uploaded.\n',
        },
      }),
    ],
    quickCommands: [
      'pkg install ftp',
      'ftp -p -u arch --pass arc!2026 10.10.63.15 -c "binary; get secret.b64"',
      'cat secret.b64 | base64 -d',
      'submit RS{FM_EXP_05_B64_FTP}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Download secret.b64 via FTP', check: { type: 'command_match', pattern: 'ftp.*secret\\.b64' } },
      { id: 'obj-2', label: 'Decode with base64 -d', check: { type: 'command_match', pattern: 'base64\\s+-d' } },
      { id: 'obj-3', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_EXP_05_B64_FTP}' } },
    ],
  },
  {
    id: 'fm-exp-06',
    order: 226,
    title: 'FM-E06 · Multi-Schema MySQL Pivoting',
    subtitle: 'Expert · Chain USE, SHOW TABLES, and DESCRIBE across databases.',
    difficulty: 'Expert',
    category: 'FTP & MySQL · Expert',
    xpReward: 495,
    estimatedMinutes: 6,
    briefing: 'Account `dba_ro` / `DbRo#42` on 10.10.63.16 can see three schemas. Enumerate all databases, pivot into the internal schema, and extract the audit flag.',
    tutorialSteps: [
      'List schemas: `mysql -h 10.10.63.16 -u dba_ro -pDbRo#42 -e "SHOW DATABASES;"`.',
      'Chain commands: `mysql -h 10.10.63.16 -u dba_ro -pDbRo#42 -e "USE corp_internal; SHOW TABLES; SELECT * FROM key_rotations;"`.',
      'Submit the flag.',
    ],
    hints: ['Check `corp_internal` for tables that aren\'t visible in `public_site`.'],
    suggestedPackages: ['mysql'],
    flag: 'RS{FM_EXP_06_MULTI_DB}',
    mitigation: 'Separate public and internal workloads onto distinct database instances and credentials.',
    hosts: [
      makeMysqlHost('10.10.63.16', 'multi-db.lab', 'Multi-Schema MariaDB', {
        users: { dba_ro: { pass: 'DbRo#42' } },
        databases: {
          public_site: { tables: { pages: { columns: ['id', 'slug'], rows: [['1', 'home']] } } },
          staging: { tables: { flags: { columns: ['id', 'note'], rows: [['1', 'decoy']] } } },
          corp_internal: {
            tables: {
              key_rotations: {
                columns: ['id', 'service', 'active_key'],
                rows: [['1', 'signer', 'RS{FM_EXP_06_MULTI_DB}']],
              },
            },
          },
        },
      }),
    ],
    quickCommands: [
      'pkg install mysql',
      'mysql -h 10.10.63.16 -u dba_ro -pDbRo#42 -e "SHOW DATABASES;"',
      'mysql -h 10.10.63.16 -u dba_ro -pDbRo#42 -e "USE corp_internal; SHOW TABLES; SELECT * FROM key_rotations;"',
      'submit RS{FM_EXP_06_MULTI_DB}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Query corp_internal schema', check: { type: 'command_match', pattern: 'mysql.*corp_internal' } },
      { id: 'obj-2', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_EXP_06_MULTI_DB}' } },
    ],
  },
  {
    id: 'fm-exp-07',
    order: 227,
    title: 'FM-E07 · Exfil Report Back to FTP Drop',
    subtitle: 'Expert · Query MySQL to TSV and upload audit report via FTP put.',
    difficulty: 'Expert',
    category: 'FTP & MySQL · Expert',
    xpReward: 500,
    estimatedMinutes: 7,
    briefing: 'Dual host 10.10.63.17 simulates an authorized evidence-collection pipeline: export MySQL findings (`analyst` / `anl77`) to `report.tsv`, then upload it to FTP (`uploader` / `up77`).',
    tutorialSteps: [
      'Export TSV: `mysql -h 10.10.63.17 -u analyst -panl77 -D audit_db -B -N -e "SELECT * FROM findings;" > report.tsv`.',
      'Inspect `cat report.tsv`.',
      'Upload: `ftp -p -u uploader --pass up77 10.10.63.17 -c "put report.tsv"`.',
    ],
    hints: ['Check `report.tsv` locally before submitting the flag.'],
    suggestedPackages: ['ftp', 'mysql'],
    flag: 'RS{FM_EXP_07_SQL_TO_FTP}',
    mitigation: 'Replace plaintext FTP evidence drops with signed, TLS-encrypted object storage uploads.',
    hosts: [
      makeComboHost(
        '10.10.63.17',
        'pipeline.lab',
        'Audit Pipeline Host',
        {
          anonymousAllowed: false,
          writable: true,
          credentials: { uploader: 'up77' },
          files: { 'instructions.txt': 'Upload report.tsv after export.\n' },
        },
        {
          users: { analyst: { pass: 'anl77' } },
          databases: {
            audit_db: {
              tables: {
                findings: {
                  columns: ['id', 'severity', 'token'],
                  rows: [['1', 'high', 'RS{FM_EXP_07_SQL_TO_FTP}']],
                },
              },
            },
          },
        }
      ),
    ],
    quickCommands: [
      'pkg install ftp mysql',
      'mysql -h 10.10.63.17 -u analyst -panl77 -D audit_db -B -N -e "SELECT * FROM findings;" > report.tsv',
      'cat report.tsv',
      'ftp -p -u uploader --pass up77 10.10.63.17 -c "put report.tsv"',
      'submit RS{FM_EXP_07_SQL_TO_FTP}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Export report.tsv with mysql -B', check: { type: 'command_match', pattern: 'mysql.*-B.*report\\.tsv' } },
      { id: 'obj-2', label: 'Upload report.tsv with ftp put', check: { type: 'command_match', pattern: 'ftp.*put\\s+report\\.tsv' } },
      { id: 'obj-3', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_EXP_07_SQL_TO_FTP}' } },
    ],
  },
  {
    id: 'fm-exp-08',
    order: 228,
    title: 'FM-E08 · MySQL Verbose Schema Audit + TLS',
    subtitle: 'Expert · Audit grants, variables, and TLS status in one command.',
    difficulty: 'Expert',
    category: 'FTP & MySQL · Expert',
    xpReward: 510,
    estimatedMinutes: 7,
    briefing: 'Hardened server 10.10.63.18 runs on port 3309 with TLS required. Audit `SHOW GRANTS`, `SHOW VARIABLES`, and `gov.cert_audit` as `auditor` / `Gov!99`.',
    tutorialSteps: [
      'Run `mysql -h 10.10.63.18 -P 3309 -u auditor -pGov!99 --ssl-mode=REQUIRED -v -e "SHOW GRANTS; SHOW VARIABLES; SELECT * FROM gov.cert_audit;"`.',
      'Submit the flag.',
    ],
    hints: ['`-v` prints every executed SQL statement and row count summary.'],
    suggestedPackages: ['mysql'],
    flag: 'RS{FM_EXP_08_GOV_AUDIT}',
    mitigation: 'Combine TLS enforcement, non-default firewall rules, and periodic `SHOW GRANTS` audits.',
    hosts: [
      makeMysqlHost('10.10.63.18', 'gov-db.lab', 'TLS Hardened DB', {
        port: 3309,
        sslRequired: true,
        users: {
          auditor: {
            pass: 'Gov!99',
            grants: "GRANT SELECT ON gov.* TO 'auditor'@'%' REQUIRE SSL",
          },
        },
        databases: {
          gov: {
            tables: {
              cert_audit: {
                columns: ['id', 'check_name', 'flag'],
                rows: [['1', 'require_ssl_grant', 'RS{FM_EXP_08_GOV_AUDIT}']],
              },
            },
          },
        },
      }),
    ],
    quickCommands: [
      'pkg install mysql',
      'mysql -h 10.10.63.18 -P 3309 -u auditor -pGov!99 --ssl-mode=REQUIRED -v -e "SHOW GRANTS; SHOW VARIABLES; SELECT * FROM gov.cert_audit;"',
      'submit RS{FM_EXP_08_GOV_AUDIT}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Run TLS audit on port 3309', check: { type: 'command_match', pattern: 'mysql.*-P\\s+3309.*--ssl-mode=REQUIRED' } },
      { id: 'obj-2', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_EXP_08_GOV_AUDIT}' } },
    ],
  },
  {
    id: 'fm-exp-09',
    order: 229,
    title: 'FM-E09 · FTP Credential Matrix + FTPS Status',
    subtitle: 'Expert · Pull a rotated password file via FTPS-ready passive FTP.',
    difficulty: 'Expert',
    category: 'FTP & MySQL · Expert',
    xpReward: 515,
    estimatedMinutes: 7,
    briefing: 'Dual host 10.10.63.19 advertises FTPS on FTP (`ops` / `Ops!2026`). Check verbose status, pull `rotation.sql`, and pivot into MySQL `iam.keys`.',
    tutorialSteps: [
      'Inspect FTPS status and pull `rotation.sql`: `ftp -p -v -u ops --pass Ops!2026 10.10.63.19 -c "status; get rotation.sql"`.',
      'Read `cat rotation.sql` to find the MySQL account.',
      'Query `iam.keys` via MySQL and submit the flag.',
    ],
    hints: ['Run `cat rotation.sql` after `get rotation.sql` downloads it locally.'],
    suggestedPackages: ['ftp', 'mysql'],
    flag: 'RS{FM_EXP_09_FTPS_IAM}',
    mitigation: 'Require FTPS (`ssl_enable=YES`, `force_local_logins_ssl=YES`) rather than merely advertising it.',
    hosts: [
      makeComboHost(
        '10.10.63.19',
        'ftps-iam.lab',
        'FTPS + IAM DB Node',
        {
          anonymousAllowed: false,
          passiveRequired: true,
          ftpsEnabled: true,
          credentials: { ops: 'Ops!2026' },
          files: {
            'rotation.sql': '-- rotated iam user: iam_ro / IamPass#19\n-- target db: iam\n',
          },
        },
        {
          users: { iam_ro: { pass: 'IamPass#19' } },
          databases: {
            iam: {
              tables: {
                keys: {
                  columns: ['id', 'owner', 'token'],
                  rows: [['1', 'root_signer', 'RS{FM_EXP_09_FTPS_IAM}']],
                },
              },
            },
          },
        }
      ),
    ],
    quickCommands: [
      'pkg install ftp mysql',
      'ftp -p -v -u ops --pass Ops!2026 10.10.63.19 -c "status; get rotation.sql"',
      'cat rotation.sql',
      'mysql -h 10.10.63.19 -u iam_ro -pIamPass#19 -D iam -e "SELECT * FROM keys;"',
      'submit RS{FM_EXP_09_FTPS_IAM}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Fetch rotation.sql via FTP', check: { type: 'command_match', pattern: 'ftp.*rotation\\.sql' } },
      { id: 'obj-2', label: 'Query iam.keys via MySQL', check: { type: 'command_match', pattern: 'mysql.*iam_ro' } },
      { id: 'obj-3', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_EXP_09_FTPS_IAM}' } },
    ],
  },
  {
    id: 'fm-exp-10',
    order: 230,
    title: 'FM-E10 · Capstone: Dual-Protocol Red/Blue Audit',
    subtitle: 'Expert · Full recon, FTP mget, TLS MySQL WHERE/LIKE, and flag submit.',
    difficulty: 'Expert',
    category: 'FTP & MySQL · Expert',
    xpReward: 550,
    estimatedMinutes: 8,
    briefing: 'Final FTP/MySQL capstone on 10.10.63.20. Discover high ports with `nmap`, pull `*.ini` over passive FTP, connect to TLS MySQL on 3310, filter the capstone table, and submit the flag.',
    tutorialSteps: [
      'Scan 10.10.63.20 with `nmap -sV 10.10.63.20`.',
      'Pull `*.ini` from FTP port 2125 in passive mode and inspect `db.ini`.',
      'Connect to MySQL port 3310 with `--ssl-mode=REQUIRED`, query `capstone.audit` with `WHERE status=\'final\'`, and submit.',
    ],
    hints: ['Check `cat db.ini` for exact username, password, database, and table name.'],
    suggestedPackages: ['nmap', 'ftp', 'mysql'],
    flag: 'RS{FM_EXP_10_CAPSTONE}',
    mitigation: 'Eliminate cleartext FTP, require mTLS for databases, enforce least-privilege grants, and monitor anomalous bulk reads.',
    hosts: [
      makeComboHost(
        '10.10.63.20',
        'capstone-fm.lab',
        'Capstone Dual Server',
        {
          port: 2125,
          passiveRequired: true,
          anonymousAllowed: true,
          ftpsEnabled: true,
          files: {
            'app.ini': 'name=capstone\n',
            'db.ini': 'user=cap_ro\npass=Cap!2026\nport=3310\ndb=capstone\nssl=REQUIRED\n',
          },
        },
        {
          port: 3310,
          sslRequired: true,
          version: '10.11.8-MariaDB-TLS',
          users: {
            cap_ro: { pass: 'Cap!2026', grants: "GRANT SELECT ON capstone.* TO 'cap_ro'@'%' REQUIRE SSL" },
          },
          databases: {
            capstone: {
              tables: {
                audit: {
                  columns: ['id', 'status', 'flag'],
                  rows: [
                    ['1', 'draft', 'decoy'],
                    ['2', 'final', 'RS{FM_EXP_10_CAPSTONE}'],
                  ],
                },
              },
            },
          },
        }
      ),
    ],
    quickCommands: [
      'pkg install nmap ftp mysql',
      'nmap -sV 10.10.63.20',
      'ftp -p -P 2125 --anon 10.10.63.20 -c "mget *.ini"',
      'cat db.ini',
      'mysql -h 10.10.63.20 -P 3310 -u cap_ro -pCap!2026 --ssl-mode=REQUIRED -D capstone -e "SELECT * FROM audit WHERE status=\'final\';"',
      'submit RS{FM_EXP_10_CAPSTONE}',
    ],
    objectives: [
      { id: 'obj-1', label: 'Scan 10.10.63.20', check: { type: 'host_scanned', ip: '10.10.63.20' } },
      { id: 'obj-2', label: 'Pull .ini files via FTP port 2125', check: { type: 'command_match', pattern: 'ftp.*-P\\s+2125.*10\\.10\\.63\\.20' } },
      { id: 'obj-3', label: 'Query capstone.audit via TLS MySQL', check: { type: 'command_match', pattern: 'mysql.*-P\\s+3310.*--ssl-mode=REQUIRED' } },
      { id: 'obj-4', label: 'Submit flag', check: { type: 'flag_submitted', flag: 'RS{FM_EXP_10_CAPSTONE}' } },
    ],
  },
];

/** Combined 30 FTP & MySQL training challenges (10 Beginner + 10 Novice + 10 Expert) */
export const FTP_MYSQL_CHALLENGES: MissionDef[] = [
  ...FTP_MYSQL_BEGINNER_CHALLENGES,
  ...FTP_MYSQL_NOVICE_CHALLENGES,
  ...FTP_MYSQL_EXPERT_CHALLENGES,
];
