import { readFileSync } from 'node:fs';
import { localSql } from './db-local.mjs';

// Run in a transaction so the local Google-only policy is restored after testing.
const policy=readFileSync('supabase/portal/enable_anonymous.sql','utf8')
  .replace(/^begin;\s*$/m,'').replace(/^commit;\s*$/m,'');
const tests=readFileSync('supabase/portal/access.test.sql','utf8');
localSql(`begin;\n${policy}\n${tests}\nrollback;`);
console.log('PASS portal anonymous access, isolation, revision, cafe and analytics');
