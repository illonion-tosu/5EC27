import { loadBeatmaps, loadTeams, findTeam } from "../_shared/core/data.js"
import { getFlagPath } from "../_shared/core/utils.js"
import { createTosuWsSocket } from "../_shared/core/websocket.js"

const $roundName = $("#round-name")
const $teamData = $(".team-data")
const $teamNames = $(".team-name")

// Teams
let allTeams
loadTeams().then((teams) => {
  allTeams = teams
})

let currentTeamNameLeft
let currentTeamNameRight

/**
 * Keeps both team names and seed boxes aligned when a name wraps.
 */
function updateTeamNameLayout() {
  $teamData.removeClass("has-multiline-team-name")

  let hasMultilineName = false
  $teamNames.each(function () {
    const $teamName = $(this)
    const lineHeight = parseFloat($teamName.css("line-height"))

    if ($teamName.height() > lineHeight + 1) {
      hasMultilineName = true
      return false
    }
  })

  $teamData.toggleClass("has-multiline-team-name", hasMultilineName)

  $(".team-red, .team-blue").each(function () {
    const $team = $(this)
    const $teamName = $team.find(".team-name")
    const $seedBox = $team.find(".team-seed-box")
    const teamNameCenter =
      $teamName.offset().top -
      $team.offset().top +
      $teamName.outerHeight() / 2

    $seedBox.css(
      "margin-top",
      `${teamNameCenter - $seedBox.outerHeight() / 2}px`,
    )
  })
}

$(updateTeamNameLayout)
$(window).on("load resize", updateTeamNameLayout)

/**
 * Updates the seed, flag, name, and player list for one side.
 * @param {string} teamName - The team name reported by the tournament client
 * @param {"left"|"right"} side - Which side of the matchup to update
 * @returns {boolean} Whether the team was found and displayed
 */
function setTeamDetails(teamName, side) {
  const team = findTeam(teamName)
  if (!team) return false

  const $team = side === "left" ? $(".team-red") : $(".team-blue")
  $team.find(".team-seed").text(`#${team.seed}`)
  $team.find(".team-flag").attr("src", getFlagPath(team.ISO3166Alpha2))
  $team.find(".team-name").text(teamName)
  $team.find(".player-name").each(function () {
    const player = team[`player${$(this).data("player")}`]
    $(this).text(player.name)
  })

  return true
}

/**
 * Refreshes both team panels when the tournament client reports a team change.
 * Does nothing until the teams list has loaded.
 * @param {{left: string, right: string}} teamNames - data.tourney.team
 */
function updateTeams(teamNames) {
  if (!allTeams || !teamNames) return

  let teamsChanged = false

  if (currentTeamNameLeft !== teamNames.left) {
    setTeamDetails(teamNames.left, "left")
    currentTeamNameLeft = teamNames.left
    teamsChanged = true
  }
  if (currentTeamNameRight !== teamNames.right) {
    setTeamDetails(teamNames.right, "right")
    currentTeamNameRight = teamNames.right
    teamsChanged = true
  }

  if (teamsChanged) updateTeamNameLayout()
}

// Rounds and beatmaps
loadBeatmaps().then((beatmaps) => {
  $roundName.text(beatmaps.roundName)
})

// WebSocket
const socket = createTosuWsSocket()
$(socket).on("message", (event) => {
  const data = JSON.parse(event.originalEvent.data)
  updateTeams(data.tourney.team)
})