# Release process

The first public version is 1.0.0. The package version and release tag must match.

1. Run `npm ci` and `npm run check`.
2. Review `RELEASE_NOTES.md`, the README, and the example gallery.
3. Commit the intended source and documentation to the public card repository.
4. Create and push the matching tag, such as `v1.0.0`.

The release workflow runs checks, builds the card and creates a GitHub release with `dynamic-entity-card.js` attached. HACS reads the asset named in `hacs.json`. The build output is ignored in Git.

Suggested repository description

> Home Assistant dashboard card for composed, templated entity summaries with pictures, styled rows and status ribbons.

The public repository is [HPaulson/ha-dynamic-entity-card](https://github.com/HPaulson/ha-dynamic-entity-card).
