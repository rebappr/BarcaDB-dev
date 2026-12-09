import fs from "fs/promises";

const FILE = "data/data.json";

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

function findStat(statsGroups, title) {
	for (const group of statsGroups || []) {
		for (const stat of group.stats || []) {
			if (stat.title === title) {
				return stat.stats;
			}
		}
	}

	return null;
}

async function updateMatch(match) {
	if (!match.fmID) {
		return match;
	}

	try {
		const data = await fetchJson(
			`https://www.fotmob.com/api/matchDetails?matchId=${match.fmID}`
		);

		const statsGroups = data?.content?.stats || [];

		const possession = findStat(
			statsGroups,
			"Ball possession"
		);

		const xG = findStat(
			statsGroups,
			"Expected goals (xG)"
		);

		const shots = findStat(
			statsGroups,
			"Total shots"
		);

		const shotsOnTarget = findStat(
			statsGroups,
			"Shots on target"
		);

		const corners = findStat(
			statsGroups,
			"Corners"
		);

		match.advancedStats = {
			xG: xG
				? {
						home: Number(xG[0]),
						away: Number(xG[1])
				  }
				: null,

			possession: possession
				? {
						home: Number(possession[0]),
						away: Number(possession[1])
				  }
				: null,

			shots: shots
				? {
						home: Number(shots[0]),
						away: Number(shots[1])
				  }
				: null,

			shotsOnTarget: shotsOnTarget
				? {
						home: Number(shotsOnTarget[0]),
						away: Number(shotsOnTarget[1])
				  }
				: null,

			corners: corners
				? {
						home: Number(corners[0]),
						away: Number(corners[1])
				  }
				: null
		};

		console.log(`✓ ${match.fmID}`);

		return match;
	} catch (error) {
		console.error(
			`✗ ${match.fmID}:`,
			error.message
		);

		return match;
	}
}

async function main() {
	const matches = JSON.parse(
		await fs.readFile(FILE, "utf8")
	);

	for (let i = 0; i < matches.length; i++) {
		matches[i] = await updateMatch(matches[i]);
	}

	await fs.writeFile(
		FILE,
		JSON.stringify(matches, null, 2)
	);

	console.log(
		`Processed ${matches.length} matches`
	);
}

main().catch(console.error);
