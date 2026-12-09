import fs from "fs/promises";

const DATA_FILE = "data/data.json";
const OUTPUT_FILE = "data/fm-stats.json";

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

		stats[matchId] = {
			matchId: Number(matchId),
			date: match.Date,
			season: match.Season,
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
	}

	await fs.writeFile(
		OUTPUT_FILE,
		JSON.stringify(stats, null, 2)
	);

	console.log(
		`Created fm-stats.json with ${Object.keys(stats).length} matches`
	);
}

main().catch(error => {
	console.error(error);
	process.exit(1);
});
