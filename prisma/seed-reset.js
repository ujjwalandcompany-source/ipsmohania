/** Run seed with ADMIN_PASSWORD_RESET=true to reset superadmin password. */
const fs = require('fs');
const path = require('path');
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8').split('\n').forEach(line => {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (m) process.env[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, '');
  });
}
process.env.ADMIN_PASSWORD_RESET = 'true';
require('child_process').execSync(
  'npx ts-node --compiler-options "{\\"module\\":\\"CommonJS\\"}" prisma/seed.ts',
  { stdio: 'inherit', env: process.env, cwd: require('path').resolve(__dirname, '..') }
);
