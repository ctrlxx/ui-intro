import { createHandler } from './handler.mjs'

// 密钥只从 Edge Runtime 读取。旧项目可能仍使用 service_role JWT。
const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}')
Deno.serve(createHandler({
  url: Deno.env.get('SUPABASE_URL'),
  secret: keys.default || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
  pepper: Deno.env.get('BOOK_ANALYTICS_KEY')
}))
