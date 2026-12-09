import fs from "fs/promises";

const INPUT_FILE = "data/data.json";
const OUTPUT_FILE = "data/fm-stats.json";

async function loadMatch(matchId) {
	const response = await fetch(
		`https://www.fotmob.com/api/matchDetails?matchId=${matchId}&ccode3=SVK&lang=en`,
		{
			headers: {
				"User-Agent":
					"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
				"Accept": "application/json",
				"Accept-Language": "en-US,en;q=0.9",
				"Referer": "https://www.fotmob.com/",
				"Origin": "https://www.fotmob.com"
			}
		}
	);

	console.log(`${matchId}: HTTP ${response.status}`);

	if (!response.ok) {
		throw new Error(`HTTP ${response.status}`);
	}

	return response.json();
}

function getTopStat(topStats, title) {
	return topStats.find(item => item.title === title);
}

async function main() {
	const matches = JSON.parse(
		await fs.readFile(INPUT_FILE, "utf8")
	);

	const output = {};

	const matchesWithFmID = matches.filter(
		match => match.fmID
	);

	console.log(
		`Found ${matchesWithFmID.length} matches with fmID`
	);

	for (const match of matchesWithFmID) {
		const matchId = String(match.fmID);

		try {
			const data = await loadMatch(matchId);

			const sections =
				data?.content?.stats?.Periods?.All?.stats || [];

			const topStats =
				sections.find(
					section => section.title === "Top stats"
				)?.stats || [];

			const possession = getTopStat(
				topStats,
				"Ball possession"
			);

			const xG = getTopStat(
				topStats,
				"Expected goals (xG)"
			);

			const shots = getTopStat(
				topStats,
				"Total shots"
			);

			const shotsOnTarget = getTopStat(
				topStats,
				"Shots on target"
			);

			const corners = getTopStat(
				topStats,
				"Corners"
			);

			const yellowCards = getTopStat(
				topStats,
				"Yellow cards"
			);

			const home = match["Home/Away"] === "Home";

			const side = home ? 0 : 1;
			const oppSide = home ? 1 : 0;

			output[matchId] = {
				matchId: Number(matchId),
				date: match.Date,
				competition: match.Competition,
				opponent: match["Opp. Team"],

				xG: xG
					? Number(xG.stats[side])
					: null,

				xGA: xG
					? Number(xG.stats[oppSide])
					: null,

				possession: possession
					? Number(possession.stats[side])
					: null,

				shots: shots
					? Number(shots.stats[side])
					: null,

				shotsOnTarget: shotsOnTarget
					? Number(shotsOnTarget.stats[side])
					: null,

				corners: corners
					? Number(corners.stats[side])
					: null,

				yellowCards: yellowCards
					? Number(yellowCards.stats[side])
					: null
			};

			console.log(`✓ Saved ${matchId}`);
		} catch (error) {
			console.error(
				`✗ ${matchId}: ${error.message}`
			);
		}
	}

	await fs.writeFile(
		OUTPUT_FILE,
		JSON.stringify(output, null, 2)
	);

	console.log(
		`Saved ${Object.keys(output).length} matches`
	);
}

main().catch(console.error);
