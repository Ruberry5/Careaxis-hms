import { PrismaClient } from '@prisma/client'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const prisma = new PrismaClient()

async function main() {
  const sqlPath = path.join(__dirname, '../prisma/schema.sql')
  console.log(`Reading SQL from ${sqlPath}`)
  let sqlContent = fs.readFileSync(sqlPath, 'utf8')
  
  // Remove comments
  sqlContent = sqlContent.replace(/--.*$/gm, '')

  // Split by semicolon
  const statements = sqlContent
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 5) 

  console.log(`Found ${statements.length} potential SQL statements.`)

  for (let i = 0; i < statements.length; i++) {
    const stmt = statements[i]
    console.log(`Executing statement ${i + 1}/${statements.length}...`)
    try {
      await prisma.$executeRawUnsafe(stmt)
    } catch (e) {
      console.error(`Error executing statement ${i + 1}:`)
      console.error(e.message)
    }
  }

  console.log('SQL execution completed.')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
