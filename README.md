# Dotquad for Raycast

See your public IP address and VPN status, look up any IP address or domain, and grade a domain's security, from Raycast. It needs no account or API key.

## Commands

| Command                  | What it does                                                                                                                       |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Show My IP**           | Your public IP address, where it appears to be, its network, and whether it belongs to a VPN, proxy, Tor, hosting company or relay |
| **Look up IP or Domain** | An IP address, domain, ASN or CIDR range. Links and addresses with a port work too                                                 |
| **Grade Domain**         | A grade from A+ to F for HTTPS, email, DNS, registration and DNSSEC, with how to fix each problem                                  |

In a lookup, Return copies the selected value. ⌘⇧C copies everything as text, ⌘⇧J copies it as JSON, and ⌘O opens the full result on [dotquad.app](https://dotquad.app). Address lookups name the source of each field.

## Look up what you paste

To look up an address straight from Raycast's search, add **Look up IP or Domain** as a [fallback command](https://manual.raycast.com/v1/fallback-commands): type something with no matches, click the settings icon beside the fallback list, and turn it on. Then paste an address into Raycast and pick it from that list.

## Privacy

Only the address or domain you look up is sent, to Dotquad's API. In **Look up IP or Domain**, nothing is sent until you press Return. Private and reserved addresses and CIDR ranges are worked out on your computer. Dotquad keeps no logs of what you look up, the extension keeps no history, and there's no analytics. See the [privacy policy](https://dotquad.app/privacy/).

Lookups share dotquad.app's limits: 30 a minute and 1,000 a day, and 4 grades a minute.

## Data sources

Location by [DB-IP](https://db-ip.com) (CC BY 4.0). Country and network by [IPinfo](https://ipinfo.io) (CC BY-SA 4.0). Time zones by Timezone Boundary Builder (ODbL 1.0).

## Develop

```sh
npm install
npm run dev     # opens the extension in Raycast and rebuilds on every change
npm test
npm run lint
```

## License

The code is MIT licensed. The Dotquad name, logo and icon belong to BinaryNoir Studios and aren't covered by that license.
