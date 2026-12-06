# Agency demo packs

A pack turns the demo into a personalised one for one agency: its name, logo and real **public** listings,
with fictional clients, deals and numbers. Pack folders (`packs/<agency>/`) and the generated `public/pack/`
are gitignored: agency data never goes into this (public) repository.

```bash
node scripts/make-pack.mjs packs/<agency>   # writes public/pack/ (pack.json, photos, logo)
npm run build                               # the deployment then shows that agency's demo
rm -rf public/pack                          # back to the regular fictional demo
```

`packs/<agency>/listings.json` and `config.json` are described at the top of `scripts/make-pack.mjs`.
Only use listings the agency already publishes. Never put owner, client or agent personal data in a pack.
