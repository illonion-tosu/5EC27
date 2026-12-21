let beatmaps = []
let allBeatmaps = []
let teams = []
let teamStats = []

/**
 * Loads in the beatmaps
 * @returns {object} beatmaps
 */
export async function loadBeatmaps() {
    beatmaps = await $.getJSON("../_data/beatmaps.json")
    allBeatmaps = beatmaps.beatmaps
    return beatmaps
}

/**
 * Finds the beatmap object based on the beatmap ID
 * @param {string|number} Beatmap ID 
 * @returns {object} Returns object based on the beatmap ID
 */
export function findBeatmap(beatmapId) {
    return allBeatmaps.find(beatmap => Number(beatmap.beatmap_id) === Number(beatmapId))
}

/**
 * Loads in the teams
 * @returns {object} All Teams
 */
export async function loadTeams() {
    teams = await $.getJSON("../_data/teams.json")
    return teams
}

/**
 * Gets team object based on team name
 * @param {string} teamName 
 * @returns {object} Returns object based on team name
 */
export function findTeam(teamName) {
    const name = String(teamName ?? "").trim().toLowerCase()
    return teams.find(team => String(team.teamName).trim().toLowerCase() === name)
}

/** Returns the country code used for flag images. */
export function getTeamFlagCode(teamName, fallback = "") {
    const name = String(teamName ?? "").trim()
    const code = findTeam(name)?.ISO3166Alpha2 || fallback || name.match(/^([a-z]{2})(?:\s+[bc])?$/i)?.[1]
    return String(code || "").toUpperCase()
}

/** Returns the B or C designation, if present. */
export function getTeamSuffix(teamName) {
    const team = findTeam(teamName)
    return String(team?.acronym || teamName || "").trim().match(/\s([bc])$/i)?.[1].toUpperCase() || ""
}

/** Returns the label displayed beside a team's flag. */
export function getTeamAcronym(teamName, fallbackFlag = "") {
    const team = findTeam(teamName)
    if (team?.acronym) return team.acronym
    const code = getTeamFlagCode(teamName, fallbackFlag)
    return code ? [code, getTeamSuffix(teamName)].filter(Boolean).join(" ") : String(teamName ?? "").trim()
}

/**
 * Loads in team stats
 * @returns Team Stats
 */
export async function loadTeamStats() {
    teamStats = await $.getJSON("../_data/team-stats.json")
    return teamStats
}
