import 'server-only'
import { neon } from '@neondatabase/serverless'

export function getDatabase() {
   const connectionString = process.env.NEON_DATABASE_URL
   if (!connectionString) {
      throw new Error('NEON_DATABASE_URL is required to access the posts database')
   }

   return neon(connectionString)
}
