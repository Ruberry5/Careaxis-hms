import pkg from 'pg';
const { Client } = pkg;

const connectionString = "postgresql://postgres.ulsbdnrcoyvibwjddnsy:Kilamidba%40%230110@aws-0-ap-northeast-1.pooler.supabase.com:5432/postgres";

const client = new Client({
  connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

async function test() {
  try {
    console.log('Connecting...');
    await client.connect();
    console.log('Connected!');
    const res = await client.query('SELECT NOW()');
    console.log('Query result:', res.rows[0]);
    await client.end();
  } catch (err) {
    console.error('Connection error detailed:', err);
    process.exit(1);
  }
}

test();
