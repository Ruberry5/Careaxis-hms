import net from 'net'

const host = 'aws-1-ap-northeast-1.pooler.supabase.com'
const port = 5432

console.log(`Connecting to ${host}:${port}...`)
const socket = net.connect(port, host, () => {
  console.log('TCP Connection established!')
  socket.end()
})

socket.on('error', (err) => {
  console.error('TCP Connection failed:', err.message)
})

socket.on('timeout', () => {
  console.error('TCP Connection timed out')
  socket.destroy()
})

socket.setTimeout(5000)
