import { loadBeatmaps, loadTeams, findTeam } from "../_shared/core/data.js"
import { getCookie, getFlagPath } from "../_shared/core/utils.js"

loadTeams()

// Elements
const $roundName = $("#round-name")
const $teamName = $("#team-name")
const $teamFlag = $("#team-flag")
const $teamData = $(".team-data")
const $teamNames = $(".team-name")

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

// Variables
let previousTeam

// Roud Name
loadBeatmaps().then((beatmaps) => {
  $roundName.text(beatmaps.roundName)
})

// Set Team Data
setInterval(() => {
  const team = findTeam(getCookie("winnerTeam"))

  if (team && team !== previousTeam) {
    // Set team name and flag
    $teamName.text(team.teamName)
    updateTeamNameLayout()
    $teamFlag.attr("src", getFlagPath(team.ISO3166Alpha2))

    // Set player names
    for (let i = 0; i < 8; i++) {
      const player = team[`player${i + 1}`]
      $(`#player-name-${i + 1}`).text(player.name)
    }

    previousTeam = team
  }
}, 200)