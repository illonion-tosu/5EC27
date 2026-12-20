import { loadJsonp } from "./jsonp.js"

// Published web app URLs. Update these if you create new deployments.
const LEAGUE_URLS = {
  major: "https://script.google.com/macros/s/AKfycbyY-1Ea9RdWx-HdEOMtNsfLAmaWixPqYr12_OV4KxbNGeS-ivzwsHS8sbvXF9opQgg/exec",
  minor: "https://script.google.com/macros/s/AKfycbwdTG-sGsuRQfXNylJ9bCRPjdGJ95K7l7ILAeUsfaAjjCbooIGN5HSKbh039bm9QcCI/exec",
}

export function loadLeagueData(league, type) {
  if (!Object.hasOwn(LEAGUE_URLS, league) || !["bracket", "schedule", "groups"].includes(type)) {
    throw new TypeError("Unknown league or data type")
  }
  const url = new URL(LEAGUE_URLS[league])
  url.searchParams.set("type", type)
  return loadJsonp(url.href)
}
