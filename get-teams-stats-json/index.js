const $textarea = $("#textarea")
const $button = $("#button")

/**
 * Submit team stats data
 */
async function submit() {
    // Local, so pressing Submit twice doesn't download every team twice
    const teams = []
    const lines = $textarea.val().split(/\r?\n/)
    for (let i = 0; i < lines.length; i++) {
        if (!lines[i].trim()) continue

        const cells = lines[i].split("\t").map(cell => cell.trim())
        const cell = index => cells[index] ?? ""
        const previousNumber = index => {
            const value = Number(cell(index))
            return Number.isInteger(value) && value > 0 ? value : null
        }
        const player = index => {
            if (!cell(index)) return

            return {
                "name": cell(index),
                "rank": cell(index + 8),
                "nm1Score": Number(cell(index + 16)),
                "nm2Score": Number(cell(index + 24)),
                "nm3Score": Number(cell(index + 32)),
                "nm4Score": Number(cell(index + 40)),
                "nm5Score": Number(cell(index + 48)),
                "hd1Score": Number(cell(index + 56)),
                "hd2Score": Number(cell(index + 64)),
                "hr1Score": Number(cell(index + 72)),
                "hr2Score": Number(cell(index + 80)),
                "dt1Score": Number(cell(index + 88)),
                "dt2Score": Number(cell(index + 96)),
                "dt3Score": Number(cell(index + 104))
            }
        }
        const team = index => {
            if (!cell(index)) return

            return {
                "score": Number(cell(index)),
                "rank": Number(cell(index + 12))
            }
        }
        const teamDetails = {
            "teamName": cell(0),
            "ISO3166Alpha2": cell(1).toUpperCase(),
            "seed": Number(cell(2)),
            "lastYearSeed": previousNumber(3),
            "lastYearPlacement": cell(4) || null,
            "player1": player(5),
            "player2": player(6),
            "player3": player(7),
            "player4": player(8),
            "player5": player(9),
            "player6": player(10),
            "player7": player(11),
            "player8": player(12),
            "teamData": {
                "nm1": team(117),
                "nm2": team(118),
                "nm3": team(119),
                "nm4": team(120),
                "nm5": team(121),
                "hd1": team(122),
                "hd2": team(123),
                "hr1": team(124),
                "hr2": team(125),
                "dt1": team(126),
                "dt2": team(127),
                "dt3": team(128)
            }
        }
        teams.push(teamDetails)
    }

    const jsonString = JSON.stringify(teams, null, 4)
    const blob = new Blob([jsonString], { type: "application/json" })
    const $link = $("<a>", { href: URL.createObjectURL(blob), download: "team-stats.json" })
    $link[0].click()
}

/**
 * Load event listener
 */
$(window).on("load", () => {
    $button.on("click", submit)
})
