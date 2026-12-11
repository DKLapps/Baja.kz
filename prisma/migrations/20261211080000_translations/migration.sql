-- kk/en translations of product and blog texts (applied to production 2026-12-11)
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "translations" JSONB;
ALTER TABLE "blog_posts" ADD COLUMN IF NOT EXISTS "translations" JSONB;
