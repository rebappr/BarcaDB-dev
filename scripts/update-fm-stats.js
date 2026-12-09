import fs from "fs/promises";

const INPUT_FILE = "data/data.json";
const OUTPUT_FILE = "data/fm-stats.json";

async function fetchJson(url) {
	const response = await fetch(url, {
		headers: {
			"user-agent": "Mozilla/5.0"
		}
	});

	if (!response.ok) {
		throw new Error(`HTTP ${response.status}`);
	}

	return response.json();
}

function findStat(statsSections, statTitle) {
	for (const section of statsSections) {
		for (const stat of section.stats || []) {
			if (stat.title === statTitle) {
				return stat;
			}
		}
	}

	return null;
}

async function main() {
	const matches = JSON.parse(
		await fs.readFile(INPUT_FILE, "utf8")
	);

	let output = {};

	try {
		output = JSON.parse(
			await fs.readFile(OUTPUT_FILE, "utf8")
		);
	} catch {
		output = {};
	}

	for (const match of matches) {
		if (!match.fmID) continue;

		const matchId = String(match.fmID);

		if (output[matchId]) {
			continue;
		}

		try {
			const data = await fetchJson(
				`https://www.fotmob.com/api/matchDetails?matchId=${matchId}`
			);

			const stats =
				data?.content?.stats?.Periods?.All?.stats || [];

			const topStats =
				stats.find(
					s => s.title === "Top stats"
				)?.stats || [];

			const possession = findStat(
				[{ stats: topStats }],
				"Ball possession"
			);

			const xg = findStat(
				[{ stats: topStats }],
				"Expected goals (xG)"
			);

			const shots = findStat(
				[{ stats: topStats }],
				"Total shots"
			);

			const shotsOnTarget = findStat(
				[{ stats: topStats }],
				"Shots on target"
			);

			const bigChances = findStat(
				[{ stats: topStats }],
				"Big chances"
			);

			const bigChancesMissed = findStat(
				[{ stats: topStats }],
				"Big chances missed"
			);

			const accuratePasses = findStat(
				[{ stats: topStats }],
				"Accurate passes"
			);

			const yellowCards = findStat(
				[{ stats: topStats }],
				"Yellow cards"
			);

			const corners = findStat(
				[{ stats: topStats }],
				"Corners"
			);

			const isHome =
				match["Home/Away"] === "Home";

			const side = isHome ? 0 : 1;
			const oppSide = isHome ? 1 : 0;

			output[matchId] = {
				matchId: Number(matchId),
				date: match.Date,
				competition: match.Competition,
				opponent: match["Opp. Team"],

				xG: xg
					? Number(xg.stats[side])
					: null,

				xGA: xg
					? Number(xg.stats[oppSide])
					: null,

				possession: possession
					? Number(possession.stats[side])
					: null,

				shots: shots
					? Number(shots.stats[side])
					: null,

				shotsOnTarget: shotsOnTarget
					? Number(
							shotsOnTarget.stats[side]
					  )
					: null,

				bigChances: bigChances
					? Number(
							bigChances.stats[side]
					  )
					: null,

				bigChancesMissed:
					bigChancesMissed
						? Number(
								bigChancesMissed.stats[
									side
								]
						  )
						: null,

				accuratePasses:
					accuratePasses
						? Number(
								accuratePasses.rawStats[
									side
								].value
						  )
						: null,

				yellowCards:
					yellowCards
						? Number(
								yellowCards.stats[
									side
								]
						  )
						: null,

				corners: corners
					? Number(
							corners.stats[side]
					  )
					: null,

				lastUpdated:
					new Date().toISOString()
			};

			console.log(
				`✓ ${matchId} saved`
			);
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

	console.log("fm-stats.json updated");
}

main().catch(console.error);
