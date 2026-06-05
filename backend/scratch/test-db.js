import net from 'net';

const host = 'aws-0-ap-northeast-1.pooler.supabase.com';
const port = 5432;

const client = net.createConnection({ host, port }, () => {
  console.log('Successfully connected to host on port 5432');
  client.end();
});

client.on('error', (err) => {
  console.error('Connection failed:', err.message);
  process.exit(1);
});

client.setTimeout(5000, () => {
    console.error('Connection timed out');
    client.destroy();
    process.exit(1);
});
