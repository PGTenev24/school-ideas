/**
 * Online and privacy ideas, part two: encrypted documents and website
 * security checks for schools. Ratings are estimates, not measurements.
 */

/** @type {import('./index.js').Idea[]} */
export const securityIdeas = [
  {
    id: 'plik',
    name: 'Плик',
    theme: 'online',
    rank: 10,
    pitch: 'Encrypted document requests between school and parents.',
    school: { level: 'direct', note: 'Medical notes and other documents with children’s data.' },
    ceiling: 3,
    risk: 3,
    crowded: { level: 'slightly', note: 'FolderHost (2026) was a file-hosting app.' },
    tech: ['Web Crypto', 'AES-GCM', 'Hybrid encryption'],
    problem:
      'In many schools, medical notes and other documents with children’s health data travel through chat apps or plain email. Use your own school’s practice as the case study.',
    how: [
      'The teacher’s browser creates a public/private key pair with Web Crypto.',
      'The teacher sends a request link, e.g. “medical note for 12–14 Nov”.',
      'The parent’s browser encrypts the file with a random AES-GCM key, then locks that key with the teacher’s public key.',
      'The server only ever holds encrypted data and deletes it after a set period.',
    ],
    must: ['Key set-up', 'Request links', 'Encrypted upload', 'Decryption in the teacher’s browser', 'Auto-delete'],
    should: ['An access log', 'A school recovery key, so a forgotten passphrase doesn’t lose documents'],
    could: ['Requests to a whole class at once'],
    jury: 'Show the database, which holds only random-looking bytes. Change one byte and watch decryption refuse it.',
    hard: 'Key management and recovery.',
    proof: 'Tests for tampering, wrong keys and expired links, plus a short map of what personal data goes where.',
    risks: ['Secure-sharing tools exist; the school request flow is the difference.', 'Use only Web Crypto; never invent your own cryptography.'],
    spike: 'Encrypt a file in one browser and decrypt it in another with Web Crypto.',
    basis: ['SecureDrop', 'PrivateBin', 'Bitwarden Send'],
    route: 'Class teachers and the school’s data protection officer.',
  },
  {
    id: 'shtit',
    name: 'Щит',
    theme: 'online',
    rank: 11,
    pitch: 'Security and email-spoofing checks for school websites, with the exact fix for each problem.',
    school: { level: 'direct', note: 'School sites first; municipalities later.' },
    ceiling: 3,
    risk: 2,
    crowded: { level: 'no', note: '' },
    tech: ['DNS', 'TLS', 'HTTP headers'],
    problem:
      'Without email anti-spoofing records, anyone can send an email that looks like it came from the school. Sites that are never updated can carry known security holes.',
    how: [
      'Passive checks only: the same requests a browser or a DNS lookup makes.',
      'HTTPS and HSTS, security headers, SPF, DKIM and DMARC, and security.txt (RFC 9116).',
      'Outdated JavaScript libraries with known vulnerabilities, looked up in OSV.dev.',
      'Each finding comes with the exact config line or DNS record that fixes it.',
    ],
    must: ['The checks', 'Fix tickets', 'One region’s school domains in a table'],
    should: ['Weekly rescans', 'Owner verification through a DNS TXT record, for alerts'],
    could: ['Small businesses', 'Certificate expiry alerts'],
    jury: 'Show a school domain with no DMARC record, then the one-line DNS record that fixes it.',
    hard: 'Explaining technical findings so a school director can act on them.',
    proof: 'Compare the results with internet.nl and Mozilla HTTP Observatory on the same domains.',
    risks: ['Never send spoofed email except to your own test domain.', 'No active scanning of systems you don’t own.'],
    spike: 'Check SPF, DMARC, HTTPS and headers for twenty school domains.',
    basis: ['internet.nl', 'Mozilla HTTP Observatory', 'SSL Labs'],
    route: 'School IT teachers and the companies that maintain school sites.',
  },
];
