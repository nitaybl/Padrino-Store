// ../pub-game-store/native/state/download-sources.js
// reconstructed from the esbuild bundle in eboot.bin
// MODIFIED: archiveRefusal, so an Archive.org 401/403 is a dead link, not a browser check.

import { turnBegin, turnEnd } from './net-turn.js';
import { torboxEdgeCandidates } from './torbox-edges.js';


  function webURL(value) {
    if (typeof value !== "string" || value.length > 8192 || /[\s\\\x00-\x1f]/.test(value)) throw new Error("Invalid HTTP URL.");
    const match = /^(https?):\/\/([a-z0-9.-]+)(:\d{1,5})?([/?#].*)?$/i.exec(value);
    if (!match || !match[2] || match[2].startsWith(".")) throw new Error("Invalid HTTP URL.");
    return { url: value, host: match[2].toLowerCase(), origin: `${match[1].toLowerCase()}://${match[2]}${match[3] || ""}`, path: match[4] || "/" };
  }
  var hosts2 = {
    mediafire: ["mediafire.com"],
    buzzheavier: ["buzzheavier.com"],
    vikingfile: ["vikingfile.com", "vik1ngfile.site", "vik1ngf1le.online"],
    datanodes: ["datanodes.to"],
    filekeeper: ["filekeeper.net"],
    rootz: ["rootz.so"]
  };
  // The hosts this resolver reaches the file of without the browser, whatever the catalog says.
  var RESOLVED_KINDS = /* @__PURE__ */ new Set(["filekeeper", "rootz"]);
  var isHost = (host2, domain) => host2 === domain || host2.endsWith(`.${domain}`);
  // Archive.org answers 401 for a restricted item and 403 for one taken down. Neither is a
  // check a browser can pass: a login there gives the app no access, it only stays in the
  // console's browser. The status, when it is that refusal, else null.
  function archiveRefusal(release, message) {
    try {
      if (!isHost(webURL(release.browserUrl || release.url).host, "archive.org")) return null;
    } catch {
      return null;
    }
    return /\bHTTP (401|403)\b/.exec(message)?.[1] ?? null;
  }
  function sourceKind(release) {
    if (release.manifestUrl) return "manifest";
    const value = release.browserUrl || release.url;
    if (!value) return "unavailable";
    const { host: host2, path } = webURL(value);
    const provider = Object.keys(hosts2).find((name) => hosts2[name].some((domain) => isHost(host2, domain)));
    if (provider === "mediafire" && host2.startsWith("download")) return "direct";
    if (provider === "vikingfile" && /^\/d\//.test(path) && !release.browserUrl) return "direct";
    if (provider) return provider;
    if (host2 === "archive.org" && path.startsWith("/download/") || host2 === "github.com" && path.includes("/releases/download/") || /\.(?:ffpfsc|ffpfs|ffpkg|exfat|pkg|zip|rar|7z)(?:[?#]|$)/i.test(path)) return "direct";
    if (release.requiresBrowser || release.source?.startsWith("pegasus")) return "browser";
    return "direct";
  }
  var decode = (value) => value.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  function absolute(value, base) {
    value = decode(value);
    if (value.startsWith("//")) value = `${webURL(base).origin.split(":")[0]}:${value}`;
    else if (value.startsWith("/")) value = webURL(base).origin + value;
    else if (!/^https?:/i.test(value)) value = base.split(/[?#]/)[0].replace(/[^/]*$/, "") + value;
    webURL(value);
    if (base.startsWith("https:") && !value.startsWith("https:")) throw new Error("Provider attempted an insecure redirect.");
    return value;
  }
  function attribute(tag, key) {
    return new RegExp(`(?:^|\\s)${key}\\s*=\\s*["']([^"']*)["']`, "i").exec(tag)?.[1];
  }
  function anchor(html, id) {
    const tag = (html.match(/<a\b[^>]*>/gi) || []).find((value) => attribute(value, "id") === id);
    return tag && attribute(tag, "href");
  }
  var BrowserRequired = class extends Error {
    constructor(url, message = "Browser verification required. Open the source, then enter its final file URL.") {
      super(message);
      this.name = "BrowserRequired";
      this.url = webURL(url).url;
    }
  };
  var htmlResponse = (response) => /(?:text\/html|application\/xhtml)/i.test(response.headers?.["content-type"] || "");
  // A wait the queue's cancel ends early: FileKeeper's countdown.
  var pause = (ms, signal) => new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      resolve();
    });
  });
  var FILEKEEPER_COUNTDOWN_MS = 5e3;
  // Rootz answers a burst of asks with 429 (a set's parts resolve one after another), so one waits
  // and asks once more before its check goes to the browser.
  var ROOTZ_RETRY_MS = 3e3;
  // `debrid`: the player's debrid service (state/debrid.js createDebridResolver), asked for a direct
  // link before any host's own rules; null when the store runs without one.
  function createSourceResolver({ http, debrid = null }) {
    async function request(url, options = {}) {
      webURL(url);
      const response = await http.request(url, { maxBytes: 1024 * 1024, ...options });
      if (response.status === 404 || response.status === 410) throw new Error(`Source unavailable: HTTP ${response.status}. Choose another source.`);
      if ([401, 403, 429].includes(response.status)) throw new BrowserRequired(url);
      if (!response.ok && !(response.status >= 300 && response.status < 400)) throw new Error(`Provider HTTP ${response.status}.`);
      return response;
    }
    async function direct(url, signal, headers) {
      webURL(url);
      const response = await request(url, { method: "HEAD", signal, headers });
      if (htmlResponse(response)) throw new BrowserRequired(url);
      if (response.status >= 300) throw new BrowserRequired(url, "The final file redirects with custom headers. Choose another source.");
      return { url: webURL(response.url || url).url, headers, rejectHtml: true };
    }
    // FileKeeper's page has no human check: a five-second countdown, then its Free Download button
    // posts op=download2 with the file's code, and the answer redirects to the file on Datanodes'
    // dlproxy.uk gateway. The page itself keeps the file in a cookie the engine never hands to the
    // app, so the app posts the same form to the file's own address, /<code>, which needs none,
    // after waiting the countdown out.
    async function fileKeeper(url, signal) {
      const code = /^\/([a-z0-9]{12})(?:[/?]|$)/i.exec(webURL(url).path)?.[1];
      if (!code) throw new BrowserRequired(url);
      console.log("[sources] filekeeper", code, "- waiting its countdown, then posting its form");
      await pause(FILEKEEPER_COUNTDOWN_MS, signal);
      if (signal?.aborted) throw new Error("Cancelled.");
      const next = await request(url, {
        signal,
        method: "POST",
        followRedirects: false,
        headers: { "Content-Type": "application/x-www-form-urlencoded", Referer: url },
        body: `op=download2&id=${code}&rand=&referer=&method_free=&down_direct=1`
      });
      const location2 = next.headers?.location;
      console.log("[sources] filekeeper answered HTTP", next.status, location2 ? `with ${webURL(absolute(location2, url)).host}` : "without a file");
      if (!location2) throw new Error("Source unavailable: FileKeeper gave no file. Choose another source.");
      // The catalog's FileKeeper sizes are rounded (1 GiB for a 1.6 GB file), and the engine holds a
      // download to its expected size exactly: the file's own length, from the same HEAD, replaces it.
      const file = absolute(location2, url);
      const head = await request(file, { method: "HEAD", signal });
      if (htmlResponse(head) || head.status >= 300) throw new BrowserRequired(url);
      const bytes = Number(head.headers?.["content-length"]);
      return { url: webURL(head.url || file).url, rejectHtml: true, ...Number.isSafeInteger(bytes) && bytes > 0 ? { expectedBytes: bytes } : {} };
    }
    // Rootz's page (/d/<id>) is only a script that sends the browser to /api/files/proxy-download/<id>,
    // which redirects to the file on its CDN (cdn-files.alcyone.so) with no check of any kind; the
    // address is asked for here instead. A missing file answers 404, a burst of asks 429 (asked once
    // more after a short wait), and a DDoS-Guard challenge (403) falls back to the browser.
    async function rootz(url, signal) {
      const id = /^\/d\/([A-Za-z0-9_-]{4,32})(?:[/?#]|$)/.exec(webURL(url).path)?.[1];
      if (!id) throw new BrowserRequired(url);
      const ask = () => http.request(`https://www.rootz.so/api/files/proxy-download/${id}`, { maxBytes: 1024 * 1024, signal, followRedirects: false, headers: { Referer: url } });
      let next = await ask();
      if (next.status === 429) {
        console.log("[sources] rootz rate-limited (429); waiting 3 s and asking once more");
        await pause(ROOTZ_RETRY_MS, signal);
        if (signal?.aborted) throw new Error("Cancelled.");
        next = await ask();
      }
      if (next.status === 404 || next.status === 410) throw new Error(`Source unavailable: HTTP ${next.status}. Choose another source.`);
      if ([401, 403, 429].includes(next.status)) throw new BrowserRequired(url);
      const location2 = next.headers?.location;
      console.log("[sources] rootz", id, "answered HTTP", next.status, location2 ? `with ${webURL(absolute(location2, url)).host}` : "without a file");
      if (!(next.status >= 300 && next.status < 400)) throw new Error(`Provider HTTP ${next.status}.`);
      if (!location2) throw new BrowserRequired(url);
      const file = absolute(location2, url);
      const head = await request(file, { method: "HEAD", signal });
      if (htmlResponse(head) || head.status >= 300) throw new BrowserRequired(url);
      const bytes = Number(head.headers?.["content-length"]);
      return { url: webURL(head.url || file).url, rejectHtml: true, ...Number.isSafeInteger(bytes) && bytes > 0 ? { expectedBytes: bytes } : {} };
    }
    // The debrid service's link for a hoster's page, checked like any host's file before the download
    // starts; null when the service is not set up, does not carry the host, or said no (logged in
    // debrid.js), and the host's own rules take over. The service's CDN answers HEAD as a file; one
    // that will not take HEAD (405) is still trusted, since the engine probes the file itself.
    // The hosts whose own path is the console's browser: a debrid service is waited for as long as
    // it takes with these, and the store's HTTP turn is given up meanwhile (the polls are small, and
    // a catalog update should not wait on a half-hour fetch).
    var BROWSER_GATED = /* @__PURE__ */ new Set(["browser", "datanodes", "buzzheavier", "vikingfile"]);
    async function viaDebrid(url, signal, { patient = false, onProgress, sizeBytes = null, avoid = [] } = {}) {
      const ask = async (skip) => {
        if (patient) turnEnd();
        try {
          return await debrid.resolve(url, { signal, patient, onProgress, sizeBytes, avoid: skip });
        } finally {
          if (patient) turnBegin();
        }
      };
      // HEAD the link the service answered: a web page or an HTTP error is not a file.
      const checkLink = async (found) => {
        try {
          const response = await http.request(found.url, { method: "HEAD", maxBytes: 1024 * 1024, signal });
          if (htmlResponse(response)) throw new Error("the link answers a web page");
          if (response.status >= 300 && response.status !== 405) throw new Error(`the link answers HTTP ${response.status}`);
          const bytes = Number(response.headers?.["content-length"]);
          const expectedBytes = Number.isSafeInteger(bytes) && bytes > 0 ? bytes : found.expectedBytes;
          return { url: webURL(response.url || found.url).url, rejectHtml: true, debrid: found.provider, ...expectedBytes ? { expectedBytes } : {} };
        } catch (error) {
          if (signal?.aborted) throw new Error("Cancelled.");
          return { refused: { kind: "refused", provider: found.provider, reason: error.message } };
        }
      };
      const skip = Array.isArray(avoid) ? avoid : [];
      let found = await ask(skip);
      if (!found) return null;
      if (found.refused) return found;
      // A TorBox link on a CDN node that stopped answering: the same path+token on the next known
      // host (another node or the Bunny edge target) is tried before the link counts as refused.
      const checkOrEdge = async (link) => {
        let checked = await checkLink(link);
        if (!checked.refused) return checked;
        const firstError = checked.refused;
        for (const candidate of torboxEdgeCandidates(link.url)) {
          const moved = await checkLink({ ...link, url: candidate.url });
          if (!moved.refused) {
            console.log(`[debrid] ${link.provider}'s link host did not answer (${firstError.reason}); using ${candidate.host}`);
            return moved;
          }
        }
        return checked;
      };
      const taken = await checkOrEdge(found);
      if (!taken.refused) return taken;
      console.log(`[debrid] ${found.provider}'s link was not taken: ${taken.refused.reason}; trying the next service or the hoster's own link`);
      // The link answered but did not hold up: ask again with that service left out, so an enabled
      // fallback service gets its turn before the hoster's own path.
      const second = await ask([...new Set([...skip, found.provider])]);
      if (!second) return taken;
      if (second.refused) return second;
      const checked = await checkOrEdge(second);
      if (!checked.refused) return checked;
      console.log(`[debrid] ${second.provider}'s link was not taken: ${checked.refused.reason}; using the hoster's own link`);
      return checked;
    }
    // Every request this makes holds the store's HTTP turn (state/net-turn.js): the native thread
    // runs one request at a time, so the player's link goes first and the background fetches wait
    // or give theirs up, whatever this resolution costs — a countdown, a retry, a redirect chain.
    // `debridOnly`: answer the debrid service's link or null, never the host's own (the queue keeps its
    // own path for a plain file link, and asks here only when the service would take it).
    // `skipDebrid`: the queue gave up on the debrid service for this job (its links were unreachable
    // or expired) and wants the host's own path — browser check and all — without asking it again.
    async function resolveCore(release, { signal, directURL, debridOnly, onDebridProgress, skipDebrid, avoid } = {}) {
      if (directURL) return direct(directURL, signal);
      const url = release.browserUrl || release.url;
      const kind = sourceKind(release);
      if (kind === "unavailable") throw new Error("Source unavailable: no download URL.");
      if (kind === "manifest") throw new Error("Split manifests must be resolved by the queue.");
      let refused = null;
      if (debrid && !skipDebrid) {
        const fast = await viaDebrid(url, signal, { patient: BROWSER_GATED.has(kind), onProgress: onDebridProgress, sizeBytes: release.sizeBytes ?? null, avoid });
        if (fast && !fast.refused) return fast;
        refused = fast?.refused ?? null;
      }
      if (debridOnly) return refused ? { refused } : null;
      if (!refused) return resolveHost(release, kind, url, signal);
      // The host's own path, with the service's refusal riding along for the download row: on the
      // answer, or on the browser check it ends in.
      try {
        return { ...await resolveHost(release, kind, url, signal), debridRefused: refused };
      } catch (error) {
        if (error instanceof BrowserRequired) error.debridRefused = refused;
        throw error;
      }
    }
    async function resolveHost(release, kind, url, signal) {
      if (kind === "direct") return { url: webURL(url).url, rejectHtml: true };
      // Buzzheavier's pages sit behind a Cloudflare check only a browser passes (403 to the app,
      // 2026-10-17): its file link is captured from the console's browser, as Datanodes' is.
      if (kind === "browser" || kind === "datanodes" || kind === "buzzheavier") throw new BrowserRequired(url);
      if (kind === "filekeeper") return fileKeeper(url, signal);
      if (kind === "rootz") return rootz(url, signal);
      const response = await request(url, { signal });
      const base = response.url || url;
      if (response.headers?.["content-disposition"]?.includes("attachment")) return direct(base, signal);
      const html = await response.text();
      let candidate;
      if (kind === "mediafire") candidate = anchor(html, "downloadButton");
      if (kind === "vikingfile") candidate = anchor(html, "download-link");
      if (!candidate) throw new BrowserRequired(url);
      return direct(absolute(candidate, base), signal);
    }
    async function resolve2(release, options = {}) {
      turnBegin();
      try {
        return await resolveCore(release, options);
      } finally {
        turnEnd();
      }
    }
    // The debrid service that would be asked about this release's link, by name, or false (debrid.js wants).
    function wants(release) {
      if (!debrid) return false;
      const url = release?.browserUrl || release?.url;
      return typeof url === "string" ? debrid.wants(url) : false;
    }
    return { resolve: resolve2, wants };
  }
  function cancellation() {
    const listeners4 = /* @__PURE__ */ new Set();
    const signal = { aborted: false, addEventListener: (_, fn) => listeners4.add(fn), removeEventListener: (_, fn) => listeners4.delete(fn) };
    return { signal, cancel() {
      signal.aborted = true;
      for (const fn of listeners4) fn();
      listeners4.clear();
    } };
  }

export { archiveRefusal, BrowserRequired, cancellation, createSourceResolver, RESOLVED_KINDS, sourceKind, webURL };
