### v1.0.0 (2024-03-08)
> **method:** Makes a `fetch` request for each font-weight (`100`, `200`, `300`, `400`, `500`, `600`, `700`, `800`, `900`), regardless if that particular font has it or not. For example, the [Itim](https://fonts.google.com/specimen/Itim) font only has `400` available, so it will return a negative value for all other weights it does not have.

### v2.0.0 (2024-08-22)
> **method:** Makes a `fetch` request to the `fonts.googleapis.com` API to retrieve a complete object list of available fonts (rather than checking each static weight).

### v2.0.1 (2026-01-20)
> **feat:** added [Bunny Fonts](https://fonts.bunny.net) as an alternative CDN provider.

### v2.0.2 (2026-12-17)
> **refactor:** rewrote most of the plugin; improved [Bunny Fonts](https://fonts.bunny.net) (alternative CDN provider) stylesheet link support (matches Bunny Fonts' syntax more accurately).

