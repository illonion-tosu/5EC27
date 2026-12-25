import { getTeamFlagCode, getTeamSuffix, loadTeams } from "../_shared/core/data.js"
import { loadLeagueData } from "../_shared/core/league-data.js"
import { getFlagPath } from "../_shared/core/utils.js"

// Constants
const GROUPS = ["A", "B", "C", "D", "E", "F"]
const LEAGUES = ["major", "minor"]
const MIN_ROWS_PER_GROUP = 4

// Elements
const $standingsContainer = $("#group-standings")
const $leagueButtons = $(".league-button")
const $refreshButton = $("#refresh-button")

// Variables
let selectedLeague = "major"
let standingsRequestId = 0

// Display Value
function displayValue(value) {
  return value === undefined || value === null || value === "" ? "-" : value
}

// Get Wins and Losses
function getWinsLosses(team) {
  if (team.wl !== undefined && team.wl !== null && team.wl !== "") {
    return team.wl
  }

  if (
    team.wins !== undefined &&
    team.wins !== null &&
    team.losses !== undefined &&
    team.losses !== null
  ) {
    return `${team.wins}-${team.losses}`
  }

  return "-"
}

// Create Table Cell
function createCell(row, value) {
  row.append($("<td>").text(displayValue(value)))
}

// Create Team Cell
function createTeamCell(row, team, showSuffixPlaceholder) {
  const $cell = $("<td>")
  const label = String(displayValue(team.teamName))

  if (team.flagCode) {
    const $teamLabel = $("<span>", { class: "standings-team-label" })
    const $flag = $("<img>", {
      class: "standings-team-flag",
      src: getFlagPath(team.flagCode),
      alt: `${label} flag`,
      title: label,
    })
    $flag.on("error", () => $cell.text(label))
    $teamLabel.append($flag)
    if (team.suffix) {
      $teamLabel.append($("<span>", { class: "standings-team-suffix", text: team.suffix }))
    } else if (showSuffixPlaceholder) {
      $teamLabel.append($("<span>", {
        class: "standings-team-suffix standings-team-suffix-placeholder",
        text: "B",
      }))
    }
    $cell.append($teamLabel)
  } else {
    $cell.text(label)
  }

  row.append($cell)
}

// Create Group Table
/**
 * Builds the standings table for one group.
 * @param {string} group
 * @param {Object[]} teams
 * @param {boolean} showSuffixPlaceholder
 * @returns {jQuery} Standings table
 */
function createTable(group, teams, showSuffixPlaceholder) {
  const $table = $("<table>")
    .addClass("standings-table")
    .attr("aria-label", `Group ${group} standings`)

  const $head = $("<thead>")
  const $headRow = $("<tr>")
  for (const heading of ["#", "Team", "WL", "PD", "Seed"]) {
    $headRow.append($("<th>").attr("scope", "col").text(heading))
  }
  $head.append($headRow)

  const $body = $("<tbody>")
  const rowCount = Math.max(MIN_ROWS_PER_GROUP, teams.length)

  for (let index = 0; index < rowCount; index += 1) {
    const team = teams[index]
    const $row = $("<tr>")

    if (!team) {
      for (let cell = 0; cell < 5; cell += 1) createCell($row, "-")
      $body.append($row)
      continue
    }

    createCell($row, team.rank ?? index + 1)
    createTeamCell($row, team, showSuffixPlaceholder)
    createCell($row, getWinsLosses(team))
    createCell($row, team.pointDifference ?? team.pd)
    createCell($row, `#${team.seed}`)
    $body.append($row)
  }

  return $table.append($head, $body)
}

// Render Standings
/**
 * Replaces the standings container with tables for all configured groups.
 * @param {Object<string, Object[]>} standingsByGroup
 * @param {boolean} showSuffixPlaceholder
 */
function renderStandings(standingsByGroup, showSuffixPlaceholder) {
  $standingsContainer.empty()
  GROUPS.forEach(group => {
    $standingsContainer.append(createTable(group, standingsByGroup[group], showSuffixPlaceholder))
  })
}

renderStandings(Object.fromEntries(GROUPS.map(group => [group, []])))

// Load Group Standings
/**
 * Loads and normalizes standings for the selected league.
 * @param {"major"|"minor"} league
 * @returns {Promise<Object<string, Object[]>>} Standings grouped by league group
 */
async function loadGroupStandings(league) {
  if (!LEAGUES.includes(league)) {
    throw new TypeError(`Unsupported league "${league}".`)
  }

  const [, data] = await Promise.all([
    loadTeams(),
    loadLeagueData(league, "groups"),
  ])
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new TypeError("Group standings data must be an object.")
  }

  return Object.fromEntries(
    GROUPS.map(group => {
      const groupRows = data[group] ?? []
      if (!Array.isArray(groupRows)) {
        throw new TypeError(`Standings for group ${group} must be an array.`)
      }

      return [
        group,
        groupRows.map((row, index) => {
          if (!row || typeof row !== "object" || Array.isArray(row)) {
            throw new TypeError(`Invalid standings row in group ${group}.`)
          }

          const teamLabel = row.acronym || row.team
          const explicitSuffix = String(row.suffix || "").trim().toUpperCase()
          return {
            rank: row.rank ?? index + 1,
            teamName: row.team,
            flagCode: getTeamFlagCode(teamLabel) || getTeamFlagCode(row.team),
            suffix: /^[BC]$/.test(explicitSuffix) ? explicitSuffix : getTeamSuffix(teamLabel),
            wl: row.wl,
            pd: row.pd,
            seed: row.seed,
          }
        }),
      ]
    }),
  )
}

// Render League Buttons
/**
 * Updates league button styles to reflect the selected league.
 */
function renderLeagueButtons() {
  $leagueButtons.each((_, button) => {
    $(button).toggleClass("toggle-active", button.dataset.league === selectedLeague)
  })
}

// Load Selected League
/**
 * Loads standings for the selected league and ignores stale responses.
 * @returns {Promise<boolean|null>} Whether loading succeeded
 */
async function loadSelectedLeague() {
  const requestId = ++standingsRequestId
  const league = selectedLeague

  try {
    const standings = await loadGroupStandings(league)
    if (requestId !== standingsRequestId) return null

    renderStandings(standings, league !== "major")
    return true
  } catch (error) {
    if (requestId !== standingsRequestId) return null

    console.error(`Failed to load ${league} group standings:`, error)
    renderStandings(Object.fromEntries(GROUPS.map(group => [group, []])))
    return false
  }
}

// Select League
/**
 * Selects a league and starts loading its standings.
 * @param {string} league
 */
function selectLeague(league) {
  if (!LEAGUES.includes(league)) return

  selectedLeague = league
  renderLeagueButtons()
  loadSelectedLeague()
}

// Refresh Standings
/**
 * Manually refreshes standings and updates the refresh button state.
 * @returns {Promise<void>}
 */
async function refreshStandings() {
  $refreshButton.prop("disabled", true).text("REFRESHING...")
  const refreshed = await loadSelectedLeague()
  $refreshButton.prop("disabled", false)
  $refreshButton.text(
    refreshed === false ? "REFRESH FAILED - RETRY" : "REFRESH",
  )
}

$leagueButtons.on("click", event => selectLeague(event.currentTarget.dataset.league))
$refreshButton.on("click", refreshStandings)

renderLeagueButtons()
loadSelectedLeague()
