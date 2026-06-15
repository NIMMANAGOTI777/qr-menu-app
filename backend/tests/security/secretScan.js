const fs = require('fs');
const path = require('path');

const EXCLUDED_DIRS = ['node_modules', '.git', '.next', 'backups', 'package-lock.json', 'server.log', 'startup.log'];
const SECRET_REGEXES = [
  /jwt_secret\s*=\s*['"`][a-zA-Z0-9_\-]{8,}['"`]/i,
  /api_key\s*=\s*['"`][a-zA-Z0-9_\-]{8,}['"`]/i,
  /api_secret\s*=\s*['"`][a-zA-Z0-9_\-]{8,}['"`]/i,
  /password\s*=\s*['"`][a-zA-Z0-9_\-]{8,}['"`]/i,
  /rzp_[a-z]+_[a-zA-Z0-9]+/i,
  /cloudinary:\/\/.*@.*/i,
  /postgres:\/\/.*:.*@.*/i
];

const scanDir = (dir, findings) => {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (EXCLUDED_DIRS.some(ex => fullPath.includes(ex))) {
      continue;
    }
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      scanDir(fullPath, findings);
    } else if (stat.isFile() && (file.endsWith('.js') || file.endsWith('.env.example') || file.endsWith('.md') || file.endsWith('.prisma'))) {
      const content = fs.readFileSync(fullPath, 'utf8');
      const lines = content.split('\n');
      lines.forEach((line, index) => {
        // Exclude env examples and lines that read from process.env
        if (line.includes('process.env')) return;
        if (fullPath.includes('.env.example')) return;
        
        for (const regex of SECRET_REGEXES) {
          if (regex.test(line)) {
            findings.push({
              file: path.relative(process.cwd(), fullPath),
              line: index + 1,
              content: line.trim()
            });
            break;
          }
        }
      });
    }
  }
};

const runScan = () => {
  console.log('=== RUNNING SECRET EXPOSURE SCAN ===');
  const findings = [];
  scanDir(path.resolve(__dirname, '../../..'), findings);
  
  if (findings.length > 0) {
    console.error('❌ SECRET SCAN FAIL: Hardcoded secrets found:');
    findings.forEach(f => {
      console.error(`  - ${f.file}:${f.line} -> ${f.content}`);
    });
    process.exit(1);
  } else {
    console.log('✅ SECRET SCAN PASS: No hardcoded secrets found in the code repository.');
    process.exit(0);
  }
};

runScan();
