# Email references

The checked-in HTML files are reviewable design references, not production
email templates. Backend-rendered templates remain authoritative for runtime
variables and delivery behavior.

`generate-export-ready.mjs` is the canonical source for the `ExportReady`
reference added alongside the existing email set. Run it from the repository
root:

```sh
node email-pages/generate-export-ready.mjs
```

The generator is idempotent and synchronizes the live reference, four fixed
desktop/mobile and light/dark variants, their historical duplicate locations,
and the two email indexes. Edit the generator rather than editing those
generated `ExportReady` files directly.
