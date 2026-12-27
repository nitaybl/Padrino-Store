// TorBox mints download links on per-node CDN hosts (nexus-NNN.<region>.tb-cdn.st). Any TorBox CDN
// node and the two global edges serve the same path and token of the account; only the host
// differs. When a node stops answering (a dead or blocked node), the store retries the same link
// on the next known-good host before asking TorBox for a new link.
//
// The list:
//   nexus-292.weur.tb-cdn.st                    a working TorBox node seen reachable from the console
//   torbox-bunny-cdn-proxy-xm6gm.b-cdn.net      the CNAME target of nexus.hare.tb-cdn.earth: some
//                                               networks block the .earth name itself (DNS/SNI) while
//                                               the Bunny CDN target still serves the file
//   nexus.hare.tb-cdn.earth / nexus.erth...     TorBox's two global edges (work where .earth is not blocked)
var TORBOX_EDGES = [
  "nexus-292.weur.tb-cdn.st",
  "torbox-bunny-cdn-proxy-xm6gm.b-cdn.net",
  "nexus.hare.tb-cdn.earth",
  "nexus.erth.tb-cdn.earth"
];
var TORBOX_HOST = /\.(?:tb-cdn\.(?:st|io|pw|to|earth)|b-cdn\.net)$/i;
function torboxEdgeCandidates(url) {
  if (typeof url !== "string") return [];
  const match = /^https?:\/\/([a-z0-9.-]+)(:\d{1,5})?([/?#].*)?$/i.exec(url);
  if (!match) return [];
  const host = match[1].toLowerCase();
  if (!TORBOX_HOST.test(host)) return [];
  const schemeEnd = url.indexOf("://") + 3;
  const rest = url.slice(schemeEnd + match[1].length + (match[2] ? match[2].length : 0));
  return TORBOX_EDGES.filter((candidate) => candidate !== host).map((candidate) => ({ host: candidate, url: `https://${candidate}${rest}` }));
}

export { TORBOX_EDGES, torboxEdgeCandidates };
