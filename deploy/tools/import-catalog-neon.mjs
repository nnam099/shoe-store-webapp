import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { checkServerIdentity, TLSSocket } from 'node:tls';
import { isDeepStrictEqual } from 'node:util';

const SOURCE_DATABASE = 'steplab_docker_verify';
const NEON_HOST = 'ep-super-glade-bioeg7py.c-5.ap-southeast-1.aws.neon.tech';
const NEON_DATABASE = 'neondb';
const MIGRATIONS = [
  '20261007082144_init_database_schema',
  '20261021090000_add_colorway_color_families',
  '20261026100000_b1_member_auth_foundation',
  '20261026101000_b2_checkout_intent_cod',
  '20261026102000_b2_email_security_foundation',
];
const COUNTS = {
  brands: 6,
  categories: 6,
  products: 21,
  product_categories: 44,
  colorways: 81,
  product_images: 318,
  variants: 726,
};
const TOTAL_STOCK = 6348;
const CATALOG = Object.keys(COUNTS);
const PROTECTED = [
  'users', 'admin_accounts', 'orders', 'order_items', 'order_status_histories',
  'reviews', 'external_identities', 'password_reset_tokens', 'checkout_intents',
  'email_challenges', 'email_outbox', 'security_throttles',
];

const CDN_ROOT = 'https://res.cloudinary.com/dohcorzkw/image/upload';
const MAPPING = new Map([
  ['brands', '60c9892a-9c34-482d-be67-464b787befdf.webp', '1796450456'],
  ['products', '1f51b90e-5e5f-4bc8-a498-3285e759051e.avif', '1796450459'],
  ['products', '285edff8-7b4a-4190-af13-355427ddc2ea.avif', '1796450461'],
  ['products', '5e6a7e2c-2762-4201-a2f1-fdc18a85709d.avif', '1796450462'],
  ['products', 'aa2ca190-c024-42f0-bbd6-1a48ab6ceb98.avif', '1796450463'],
].map(([kind, name, version]) => [
  '/api/uploads/' + kind + '/' + name,
  CDN_ROOT + '/v' + version + '/steplab/' + kind + '/' + name,
]));

class ImportError extends Error {}

function requireCondition(ok, message) {
  if (!ok) throw new ImportError(message);
}

function equal(a, b) {
  return isDeepStrictEqual(a, b);
}

function orderBy(table) {
  return table === 'product_categories' ? 't.product_id, t.category_id' : 't.id';
}

function validateCatalog(catalog, label) {
  requireCondition(catalog && equal(Object.keys(catalog).sort(), [...CATALOG].sort()),
    label + ' catalog has an unexpected table list.');

  const ids = {};
  for (const table of CATALOG) {
    const rows = catalog[table];
    requireCondition(Array.isArray(rows) && rows.length === COUNTS[table],
      label + ' ' + table + ' count differs from the approved catalog.');
    if (table === 'product_categories') continue;
    const values = rows.map(row => row.id);
    requireCondition(values.every((id, i) =>
      Number.isInteger(id) && id > 0 && id < 2147483647 && (i === 0 || id > values[i - 1])),
    label + ' ' + table + ' IDs are invalid, duplicated or unsorted.');
    ids[table] = new Set(values);
  }

  const relations = catalog.product_categories;
  const relationKeys = relations.map(row => row.product_id + ':' + row.category_id);
  const orphans = [
    ...catalog.products.filter(row => !ids.brands.has(row.brand_id)),
    ...relations.filter(row => !ids.products.has(row.product_id) || !ids.categories.has(row.category_id)),
    ...catalog.colorways.filter(row => !ids.products.has(row.product_id)),
    ...catalog.product_images.filter(row => !ids.colorways.has(row.colorway_id)),
    ...catalog.variants.filter(row => !ids.colorways.has(row.colorway_id)),
  ].length;
  requireCondition(orphans === 0 && new Set(relationKeys).size === relations.length,
    label + ' catalog has orphan rows or duplicate product-category relations.');

  const stock = catalog.variants.map(row => row.stock);
  requireCondition(stock.every(value => Number.isInteger(value) && value >= 0)
    && stock.reduce((sum, value) => sum + value, 0) === TOTAL_STOCK,
  label + ' catalog does not match the approved total stock.');

  return { counts: { ...COUNTS }, totalStock: TOTAL_STOCK, orphanRecords: orphans };
}

function prepareCatalog(source) {
  requireCondition(source?.database === SOURCE_DATABASE && source?.readOnly === 'on',
    'The source must be the read-only Docker catalog snapshot.');
  const summary = validateCatalog(source.catalog, 'Source');
  const catalog = structuredClone(source.catalog);
  const seen = new Set();

  for (const [table, column, kind, staticCount] of [
    ['brands', 'logo_url', 'brands', 5],
    ['product_images', 'image_url', 'products', 314],
  ]) {
    let staticRows = 0;
    for (const row of catalog[table]) {
      const url = row[column];
      requireCondition(typeof url === 'string' && url.length > 0, 'A source image URL is missing.');
      if (!url.startsWith('/api/uploads/')) {
        requireCondition(!/^https?:\/\//i.test(url), 'Unexpected absolute URL in the Docker catalog.');
        staticRows++;
        continue;
      }
      requireCondition(url.startsWith('/api/uploads/' + kind + '/') && MAPPING.has(url) && !seen.has(url),
        'A managed URL is repeated or outside the approved mapping.');
      row[column] = MAPPING.get(url);
      seen.add(url);
    }
    requireCondition(staticRows === staticCount, 'Unexpected count of static catalog URLs.');
  }
  requireCondition(seen.size === MAPPING.size, 'The source does not contain all five approved managed URLs.');
  return { catalog, summary };
}

function directConnection(input) {
  let url;
  try { url = new URL(input); }
  catch { throw new ImportError('Invalid Neon direct connection input.'); }
  requireCondition(['postgresql:', 'postgres:'].includes(url.protocol)
    && url.hostname === NEON_HOST && url.pathname === '/' + NEON_DATABASE
    && (!url.port || url.port === '5432') && url.username && url.password && !url.hash
    && url.searchParams.getAll('sslmode').length === 1
    && ['require', 'verify-full'].includes(url.searchParams.get('sslmode'))
    && url.searchParams.getAll('channel_binding').length === 1
    && url.searchParams.get('channel_binding') === 'require'
    && [...url.searchParams.keys()].every(key => ['sslmode', 'channel_binding'].includes(key)),
  'The connection does not match the approved Neon production endpoint.');
  url.searchParams.set('sslmode', 'verify-full');
  return url.toString();
}

async function readCatalog(db) {
  const catalog = {};
  for (const table of CATALOG) {
    const { rows: [result] } = await db.query(
      "SELECT COALESCE(jsonb_agg(to_jsonb(t) ORDER BY " + orderBy(table) + "), '[]'::jsonb) AS data FROM public." + table + ' t',
    );
    catalog[table] = result.data;
  }
  return catalog;
}

async function protectedCounts(db) {
  const counts = {};
  for (const table of PROTECTED) {
    const { rows: [row] } = await db.query('SELECT count(*)::int AS n FROM public.' + table);
    counts[table] = row.n;
  }
  return counts;
}

async function migrationHistory(db) {
  const { rows } = await db.query(
    'SELECT migration_name, checksum, finished_at, rolled_back_at ' +
    'FROM public._prisma_migrations ORDER BY migration_name',
  );
  requireCondition(equal(rows.map(row => row.migration_name), MIGRATIONS)
    && rows.every(row => row.finished_at && !row.rolled_back_at),
  'Neon migration history differs from the five approved migrations.');
  return rows;
}

async function requireEmptyTarget(db, catalog) {
  const expectedTables = [...CATALOG, ...PROTECTED, '_prisma_migrations'].sort();
  const { rows: tables } = await db.query(
    "SELECT tablename FROM pg_catalog.pg_tables WHERE schemaname = 'public'",
  );
  requireCondition(equal(tables.map(row => row.tablename).sort(), expectedTables),
    'Unexpected tables in the Neon public schema.');

  const { rows: columns } = await db.query(
    "SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = 'public'",
  );
  const empty = await readCatalog(db);
  for (const table of CATALOG) {
    requireCondition(empty[table].length === 0, 'Neon catalog is no longer empty.');
    const expectedColumns = columns.filter(row => row.table_name === table).map(row => row.column_name).sort();
    requireCondition(catalog[table].every(row => equal(Object.keys(row).sort(), expectedColumns)),
      'Source columns differ from the target schema for ' + table + '.');
  }
  const counts = await protectedCounts(db);
  requireCondition(Object.values(counts).every(count => count === 0),
    'Neon has data in a protected table.');
  return counts;
}

async function insertCatalog(db, catalog) {
  const sequences = [];
  for (const table of CATALOG) {
    const result = await db.query(
      'INSERT INTO public.' + table + ' SELECT * FROM jsonb_populate_recordset(NULL::public.' + table + ', $1::jsonb)',
      [JSON.stringify(catalog[table])],
    );
    requireCondition(result.rowCount === COUNTS[table], 'Unexpected insert count for ' + table + '.');
    if (table === 'product_categories') continue;

    const sequence = table + '_id_seq';
    const { rows: [row] } = await db.query("SELECT pg_get_serial_sequence($1, 'id') AS name", ['public.' + table]);
    requireCondition(row.name === 'public.' + sequence, 'Unexpected identity sequence for ' + table + '.');
    const nextId = catalog[table].at(-1).id + 1;
    // RESTART is transactional, so a failed import also rolls back sequence changes.
    await db.query('ALTER SEQUENCE public.' + sequence + ' RESTART WITH ' + nextId);
    sequences.push({ sequence, nextId });
  }
  return sequences;
}

async function verifyDestination(db, expected, untouched, baseline, sequences) {
  const actual = await readCatalog(db);
  const summary = validateCatalog(actual, 'Neon');
  requireCondition(equal(actual, expected), 'Neon rows differ from the mapped source, including IDs or keys.');
  requireCondition(equal(await protectedCounts(db), untouched), 'Protected table counts changed.');
  requireCondition(equal(await migrationHistory(db), baseline), 'Migration history changed.');
  for (const { sequence, nextId } of sequences) {
    const { rows: [row] } = await db.query('SELECT last_value::int, is_called FROM public.' + sequence);
    requireCondition(row.last_value === nextId && row.is_called === false, 'Unexpected next catalog ID.');
  }
  return summary;
}

async function runImport(catalog, connectionString) {
  const { Client } = createRequire(new URL('../../server/package.json', import.meta.url))('pg');
  const db = new Client({ connectionString, enableChannelBinding: true, connectionTimeoutMillis: 20000 });
  let stage = 'Neon TLS preflight';
  let open = false;
  let commitRequested = false;
  let commitConfirmed = false;

  try {
    requireCondition(db.ssl && db.ssl.rejectUnauthorized !== false, 'Strict TLS is required.');
    await db.connect();
    const socket = db.connection.stream;
    const peer = socket.getPeerCertificate?.();
    requireCondition(socket instanceof TLSSocket && socket.encrypted === true && socket.authorized === true
      && !!peer?.raw && checkServerIdentity(NEON_HOST, peer) === undefined,
    'Neon TLS certificate or hostname verification failed.');
    console.log('NEON_TLS=PASS');

    stage = 'Neon catalog preflight';
    const { rows: [identity] } = await db.query(
      "SELECT current_database() AS db, current_schema() AS schema, current_setting('server_version_num')::int AS version",
    );
    requireCondition(identity.db === NEON_DATABASE && identity.schema === 'public' && identity.version === 180007,
      'Unexpected Neon database, schema or version.');

    await db.query('BEGIN ISOLATION LEVEL SERIALIZABLE');
    open = true;
    await db.query("SET LOCAL lock_timeout = '5s'");
    await db.query("SET LOCAL statement_timeout = '30s'");
    await db.query("SET LOCAL TIME ZONE 'UTC'");
    await db.query('LOCK TABLE ' + CATALOG.map(table => 'public.' + table).join(', ') + ' IN SHARE ROW EXCLUSIVE MODE');
    await db.query('LOCK TABLE ' + [...PROTECTED, '_prisma_migrations'].map(table => 'public.' + table).join(', ') + ' IN SHARE MODE');
    const baseline = await migrationHistory(db);
    const untouched = await requireEmptyTarget(db, catalog);
    console.log('NEON_PREFLIGHT=PASS (production endpoint, neondb/public, 5 baseline migrations, empty catalog)');

    stage = 'Catalog import';
    const sequences = await insertCatalog(db, catalog);
    await verifyDestination(db, catalog, untouched, baseline, sequences);
    console.log('PRECOMMIT_VALIDATION=PASS');

    stage = 'Commit';
    commitRequested = true;
    await db.query('COMMIT');
    commitConfirmed = true;
    open = false;
    console.log('COMMIT=CONFIRMED');

    stage = 'Postflight';
    await db.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
    open = true;
    await db.query("SET LOCAL TIME ZONE 'UTC'");
    const summary = await verifyDestination(db, catalog, untouched, baseline, sequences);
    await db.query('ROLLBACK');
    open = false;
    console.log(JSON.stringify({ target: summary, mappings: MAPPING.size, idsAndForeignKeysPreserved: true,
      protectedTablesUnchanged: PROTECTED.length, migrationHistoryUnchanged: true, import: 'PASS' }));
  } catch (error) {
    if (commitRequested && !commitConfirmed) {
      console.error('COMMIT=UNCONFIRMED; verify database state before any new attempt.');
    } else if (open) {
      try {
        await db.query('ROLLBACK');
        if (!commitConfirmed) console.error('IMPORT_ROLLBACK=CONFIRMED');
      } catch {
        console.error('ROLLBACK=UNCONFIRMED; verify database state before any new attempt.');
      }
    }
    const state = commitConfirmed ? ' (commit confirmed)' : '';
    const code = /^[A-Z0-9_]{3,40}$/.test(error?.code || '') ? ' [' + error.code + ']' : '';
    const detail = error instanceof ImportError ? ' ' + error.message : '';
    throw new ImportError(stage + ' blocked' + state + code + '.' + detail);
  } finally {
    await db.end().catch(() => {});
  }
}

async function main() {
  const mode = process.argv[2];
  requireCondition(process.argv.length === 3 && ['--check', '--apply'].includes(mode),
    'Specify --check or --apply. Input is the source snapshot in base64 on stdin, preceded by the Neon URL line in apply mode.');
  const lines = readFileSync(0, 'utf8').trim().split(/\r?\n/);
  requireCondition(lines.length === (mode === '--apply' ? 2 : 1), 'Invalid stdin input frame.');
  const encoded = lines.at(-1);
  requireCondition(encoded.length <= 2000000 && /^[A-Za-z0-9+/]+={0,2}$/.test(encoded), 'Invalid source snapshot encoding.');
  let snapshot;
  try { snapshot = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8')); }
  catch { throw new ImportError('Invalid source snapshot JSON.'); }

  const { catalog, summary } = prepareCatalog(snapshot);
  console.log(JSON.stringify({ source: summary, mappings: MAPPING.size, sourceCheck: 'PASS' }));
  if (mode === '--apply') await runImport(catalog, directConnection(lines[0]));
}

main().catch(error => {
  console.error('CATALOG_IMPORT_BLOCKED: ' + (error instanceof ImportError ? error.message : 'Unexpected execution error.'));
  process.exitCode = 1;
});
