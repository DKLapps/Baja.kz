---
status: blocked
type: content
priority: 2
size: s
created: 2026-12-30
updated: 2026-12-30
needs-owner: "a yes to publish the new wording of the privacy policy (section 4) in three languages"
---
# Name the site's service providers in the privacy policy

Why: the policy (`lib/content/pages/privacy-policy.ts`, section 4) does not name the services that
store and process request data for the site and measure its traffic.

Done when:
- section 4 names them in Russian, Kazakh and English, after its list;
- the update date is changed in all three languages;
- the page is live on `www.baja.kz`.

Notes: ready wording; the Kazakh text is translated from the Russian one. Check first which analytics
keys are set in Vercel. Whether the text is enough under Kazakhstan's personal data law has not been
checked.

Russian:

> Данные заявок хранит и обрабатывает по нашему поручению сервис баз данных Supabase, сайт размещён на
> платформе Vercel. Их серверы находятся за пределами Казахстана, в том числе в Индии. Посещаемость
> сайта мы измеряем с помощью Vercel Analytics и, если они подключены, Google Analytics и Meta Pixel.

English:

> Request data is stored and processed on our behalf by the database service Supabase, and the Site is
> hosted on Vercel. Their servers are outside Kazakhstan, including in India. We measure traffic with
> Vercel Analytics and, when enabled, Google Analytics and Meta Pixel.
