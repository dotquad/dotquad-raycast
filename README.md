# Dotquad for Raycast

The source of the Raycast extension for [Dotquad](https://dotquad.app/). What it does, and what it sends, is in [its Store page](extension/README.md).

## Layout

- `extension/`: what the Raycast Store ships.
- `test/`: its tests, kept out of the Store.

## Develop

```sh
npm install && npm --prefix extension install
npm test

cd extension
npm run dev     # opens the extension in Raycast and rebuilds on every change
npm run lint
```

`npm run publish` in `extension/` opens or updates the pull request to [raycast/extensions](https://github.com/raycast/extensions).

## License

The code is MIT licensed. The Dotquad name, logo and icon belong to BinaryNoir Studios and aren't covered by that license.
