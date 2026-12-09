import { loadTeams } from "../_shared/core/data.js"

const GROUPS = ["A", "B", "C", "D", "E", "F"]
const MIN_ROWS_PER_GROUP = 4
const $standingsContainer = $("#group-standings")

function displayValue(value) {
  return value === undefined || value === null || value === "" ? "-" : value
}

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

function createCell(row, value) {
  row.append($("<td>").text(displayValue(value)))
}

function createTable(group, teams) {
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

    createCell($row, index + 1)
    createCell($row, team.teamName)
    createCell($row, getWinsLosses(team))
    createCell($row, team.pointDifference ?? team.pd)
    createCell($row, team.seed)
    $body.append($row)
  }

  return $table.append($head, $body)
}

function renderStandings(teams) {
  const teamsByGroup = new Map(GROUPS.map(group => [group, []]))

  for (const team of teams) {
    if (typeof team.group !== "string") continue

    const group = team.group.trim().toUpperCase()
    if (!teamsByGroup.has(group)) {
      console.warn(`Ignoring team with unsupported group "${team.group}".`)
      continue
    }

    teamsByGroup.get(group).push(team)
  }

  $standingsContainer.empty()
  GROUPS.forEach(group => {
    $standingsContainer.append(createTable(group, teamsByGroup.get(group)))
  })
}

renderStandings([])

loadTeams()
  .then(teams => {
    if (!Array.isArray(teams)) {
      throw new TypeError("Expected teams.json to contain an array.")
    }

    renderStandings(teams)
  })
  .catch(error => {
    console.error("Failed to load group standings from teams.json.", error)
  })