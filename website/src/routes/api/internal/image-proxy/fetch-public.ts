import { lookup } from "node:dns";
import type { IncomingMessage } from "node:http";
import { get } from "node:https";
import { BlockList, isIP, type LookupFunction } from "node:net";

// Special-purpose ranges from the IANA registries (RFC 6890). For IPv6 that is everything outside 2000::/3,
// plus the ranges inside it that are reserved or can carry an IPv4 address (Teredo, 6to4).
// One list per family: a BlockList also matches IPv4 addresses against IPv6 ranges such as ::/3.
const internalRanges = { ipv4: new BlockList(), ipv6: new BlockList() };
const family = (address: string) => (isIP(address) === 6 ? "ipv6" : "ipv4");
for (const range of [
  "0.0.0.0/8",
  "10.0.0.0/8",
  "100.64.0.0/10",
  "127.0.0.0/8",
  "169.254.0.0/16",
  "172.16.0.0/12",
  "192.0.0.0/24",
  "192.0.2.0/24",
  "192.88.99.0/24",
  "192.168.0.0/16",
  "198.18.0.0/15",
  "198.51.100.0/24",
  "203.0.113.0/24",
  "224.0.0.0/3",
  "::/3",
  "4000::/2",
  "8000::/1",
  "2001::/23",
  "2001:db8::/32",
  "2002::/16"
]) {
  const [address, prefix] = range.split("/");
  internalRanges[family(address)].addSubnet(address, Number(prefix), family(address));
}

export const isPublicAddress = (address: string) => !internalRanges[family(address)].check(address, family(address));

// Runs when the socket connects, so the checked address is the one that is used and DNS can't change in between.
const publicLookup: LookupFunction = (hostname, options, callback) =>
  lookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) callback(err, []);
    else if (!addresses.every(({ address }) => isPublicAddress(address))) {
      callback(new Error(`${hostname} does not resolve to a public address`), []);
    } else if (options.all) callback(null, addresses);
    else callback(null, addresses[0].address, addresses[0].family);
  });

/** GET over https that refuses internal hosts, also after a redirect. */
export async function fetchPublic(url: URL, signal: AbortSignal, redirectsLeft = 3): Promise<IncomingMessage> {
  // `lookup` is skipped when the host already is an IP address.
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (url.protocol !== "https:" || (isIP(host) && !isPublicAddress(host))) throw new Error(`Refused ${url.origin}`);

  const response = await new Promise<IncomingMessage>((resolve, reject) => {
    get(url, { lookup: publicLookup, signal, headers: { "User-Agent": "MC-ID-Proxy/1.0" } }, resolve).on(
      "error",
      reject
    );
  });

  const { statusCode = 0, headers } = response;
  if (statusCode < 300 || statusCode >= 400 || !headers.location) return response;

  response.destroy();
  if (!redirectsLeft) throw new Error("Too many redirects");
  return fetchPublic(new URL(headers.location, url), signal, redirectsLeft - 1);
}
