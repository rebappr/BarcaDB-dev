import fs from "fs/promises";

const DATA_FILE = "data/data.json";
const OUTPUT_FILE = "data/fotmob-stats.json";

async function main() {
	const matches = JSON.parse(
		await fs.readFile(DATA_FILE, "utf8")
	);

	let stats = {};

	try {
		stats = JSON.parse(
			await fs.readFile(OUTPUT_FILE, "utf8")
		);
	} catch {
		stats = {};
	}

	for (const match of matches) {
		if (!match.fmID) continue;

		const matchId = String(match.fmID);

		if (!stats[matchId]) {
			stats[matchId] = {
				matchId: Number(matchId),
				date: match.Date,
				competition: match.Competition,
				opponent: match["Opp. Team"],
				homeAway: match["Home/Away"],

				xG: null,
				xGA: null,
				possession: null,
				shots: null,
				shotsOnTarget: null,
				corners: null,

				lastUpdated: null
			};

			console.log(`Added ${matchId}`);
		}
	}

	await fs.writeFile(
		OUTPUT_FILE,
		JSON.stringify(stats, null, 2)
	);

	console.log(
		`Saved ${Object.keys(stats).length} matches`
	);
}

main().catch(console.error);
