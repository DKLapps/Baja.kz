---
status: active
decided: 2026-12-11
by: owner
---
# Kazakh and English versions: translations of products and posts live in the database

Decision: the site has Kazakh (`/kk/…`) and English (`/en/…`) versions; Russian stays the default
at unprefixed URLs. Text from the database (products, blog posts) is translated into nullable
`translations` JSON columns added to `products` and `blog_posts`; the translations are written by
Claude in sessions (no paid translation API) and loaded through the Production data workflow
(`translations` task).

Why: no separate tables or paid API, the Russian content and admin stay as they are, and a
page in kk/en goes into the index only once its text is really translated.
