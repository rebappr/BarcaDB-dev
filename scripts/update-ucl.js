const fs = require("fs");
const CLUB_MAP = require("../data/clubMap");

async function run() {

 console.log("Starting UCL updater...");

 const headers = {
  "X-Auth-Token": process.env.API_KEY
 };

 // Standings
 const standingsResponse = await fetch(
  "https://api.football-data.org/v4/competitions/CL/standings",
  { headers }
 );

 console.log(
  "Standings API status: " +
  standingsResponse.status
 );

 if (!standingsResponse.ok) {
  throw new Error(
   "Standings API returned " +
   standingsResponse.status
  );
 }

 const apiData =
 await standingsResponse.json();

 // Upcoming matches
 const matchesResponse = await fetch(
  "https://api.football-data.org/v4/competitions/CL/matches?status=SCHEDULED",
  { headers }
 );

 console.log(
  "Matches API status: " +
  matchesResponse.status
 );

 if (!matchesResponse.ok) {
  throw new Error(
   "Matches API returned " +
   matchesResponse.status
  );
 }

 const matchesData =
 await matchesResponse.json();

 const season =
  apiData.season.startDate.slice(0, 4) +
  "/" +
  apiData.season.endDate.slice(2, 4);

 const standings =
 apiData.standings.find(
  x => x.type === "TOTAL"
 );

 if (!standings) {
  throw new Error(
   "TOTAL standings not found"
  );
 }

 // Build map of next opponents
 const nextOpponentMap = {};

 matchesData.matches
 .sort((a, b) =>
  new Date(a.utcDate) -
  new Date(b.utcDate)
 )
 .forEach(match => {

  const home =
   CLUB_MAP[match.homeTeam.name] ||
   match.homeTeam.name;

  const away =
   CLUB_MAP[match.awayTeam.name] ||
   match.awayTeam.name;

  if (!nextOpponentMap[home]) {
   nextOpponentMap[home] = away;
  }

  if (!nextOpponentMap[away]) {
   nextOpponentMap[away] = home;
  }

 });

 const currentRows =
 standings.table.map(team => {

  const apiName =
   team.team.name;

  if (!CLUB_MAP[apiName]) {
   console.log(
    "UNKNOWN CLUB: " +
    apiName
   );
  }

  const club =
   CLUB_MAP[apiName] ||
   apiName;

  return {

   season,

   position:
    String(team.position),

   club,

   matches:
    String(team.playedGames),

   wins:
    String(team.won),

   draws:
    String(team.draw),

   losses:
    String(team.lost),

   goals:
    `${team.goalsFor}:${team.goalsAgainst}`,

   difference:
    String(team.goalDifference),

   points:
    String(team.points),

   form:
    team.form || "",

   nextOpponent:
    nextOpponentMap[club] || ""

  };

 });

 let existing = [];

 try {

  existing = JSON.parse(
   fs.readFileSync(
    "data/tableucl.json",
    "utf8"
   )
  );

 } catch {

  existing = [];

 }

 const historical =
 existing.filter(
  row => row.season !== season
 );

 const finalData =
 historical.concat(currentRows);

 fs.writeFileSync(
  "data/tableucl.json",
  JSON.stringify(
   finalData,
   null,
   2
  )
 );

 console.log(
  "UCL table updated for " +
  season
 );

}

run().catch(err => {

 console.error(err);

 process.exit(1);

});
