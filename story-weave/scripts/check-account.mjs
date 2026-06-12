import pg from 'pg'
const { Client } = pg

const client = new Client({
  connectionString: 'postgresql://root@101.133.145.141:26257/nakama?sslmode=disable'
})

await client.connect()

// 查 13521927205 账号
const r = await client.query(
  "SELECT id, username, custom_id, email FROM users WHERE custom_id LIKE $1 OR username = $2 LIMIT 10",
  ['%13521927205%', '13521927205']
)
console.log('=== 按手机号查询 ===')
console.log(JSON.stringify(r.rows, null, 2))

// 顺带看最新注册的5个账号
const r2 = await client.query(
  "SELECT id, username, custom_id, email, create_time FROM users ORDER BY create_time DESC LIMIT 5"
)
console.log('\n=== 最新5个账号 ===')
console.log(JSON.stringify(r2.rows, null, 2))

await client.end()
