// reconstructed from the esbuild bundle in eboot.bin
// MODIFIED: speeds follow the Settings unit (MB/s or Mbps, state/speed-unit.js); formatSpeedLimit
// writes the speed-limit values in that same unit.

import { formatNumber2, t } from '../i18n/core.js';
import { speedUnit } from '../state/speed-unit.js';

  // MB/s counts 1024 ** 2 bytes a second, as the engine and the speed limit do; Mbps is megabits a
  // second (bytes x 8 / 1e6). Read on every call so a change in Settings shows without a restart.
  var formatSpeed = (bytesPerSecond) => {
    const value = Math.max(0, Number(bytesPerSecond) || 0);
    if (speedUnit() === "mbps") return t("units.speedMbps", { n: formatNumber2(value * 8 / 1e6, { minimumFractionDigits: 1, useGrouping: false }) });
    return t("units.speed", { n: formatNumber2(value / 1024 ** 2, { minimumFractionDigits: 1, useGrouping: false }) });
  };
  // A speed limit (kept in MB/s, e.g. 25) written the way the player reads speeds: "25 MB/s" or "200 Mbps".
  var formatSpeedLimit = (limit) => {
    if (!limit) return "";
    if (speedUnit() === "mbps") return t("units.speedMbps", { n: formatNumber2(limit * 8, { minimumFractionDigits: 0, useGrouping: false }) });
    return t("units.speed", { n: String(limit) });
  };
  function formatDuration(seconds2) {
    if (seconds2 < 59.5) return t("time.seconds", { n: Math.max(1, Math.round(seconds2)) });
    const minutes = Math.round(seconds2 / 60);
    if (minutes < 60) return t("time.minutes", { n: minutes });
    return t("time.hoursMinutes", { hours: Math.floor(minutes / 60), minutes: minutes % 60 });
  }
  var formatTimeLeft = (seconds2) => t("downloads.timeLeft", { time: formatDuration(seconds2) });

export { formatDuration, formatSpeed, formatSpeedLimit, formatTimeLeft };
