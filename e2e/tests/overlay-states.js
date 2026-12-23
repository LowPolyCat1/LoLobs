const { loadFixture } = require('./overlay-fixture');

function withData(fixture, data) {
  const message = loadFixture(fixture);
  return { ...message, data: { ...message.data, ...data } };
}

function games(count) {
  const { games: sample } = loadFixture('matches').data;
  return Array.from({ length: count }, (_, index) => sample[index % sample.length]);
}

const longestRiotId = withData('summoner', { gameName: 'W'.repeat(16), tagLine: 'W'.repeat(5) });
const lossStreak = { kind: 'loss', count: 12 };

// Each state is a page with the messages that bring it there. The longest values that the
// League Client can send are part of the list, because short sample values hide an overflow.
const STATES = [
  {
    name: 'rank',
    html: 'current_rank.html',
    messages: [loadFixture('summoner'), loadFixture('ranked')],
  },
  {
    name: 'rank-unranked',
    html: 'current_rank.html',
    messages: [loadFixture('summoner'), loadFixture('ranked_none')],
  },
  {
    name: 'rank-longest',
    html: 'current_rank.html',
    messages: [
      longestRiotId,
      withData('ranked', { tier: 'GRANDMASTER', division: undefined, leaguePoints: 1234 }),
    ],
  },
  {
    name: 'matches-5',
    html: 'past_matches.html',
    messages: [withData('matches', { streak: lossStreak })],
  },
  {
    name: 'matches-10',
    html: 'past_matches.html',
    messages: [withData('matches', { games: games(10), streak: lossStreak })],
  },
  {
    name: 'matches-20',
    html: 'past_matches.html',
    messages: [withData('matches', { games: games(20), streak: lossStreak })],
  },
  {
    name: 'matches-none',
    html: 'past_matches.html',
    messages: [withData('matches', { games: [], streak: null })],
  },
  { name: 'season', html: 'season_winrate.html', messages: [loadFixture('ranked')] },
  { name: 'season-no-games', html: 'season_winrate.html', messages: [loadFixture('ranked_none')] },
  {
    name: 'season-longest',
    html: 'season_winrate.html',
    messages: [withData('ranked', { wins: 1234, losses: 1234 })],
  },
  { name: 'session', html: 'session_winrate.html', messages: [loadFixture('ranked')] },
  { name: 'session-no-games', html: 'session_winrate.html', messages: [loadFixture('ranked_none')] },
  {
    name: 'session-longest',
    html: 'session_winrate.html',
    messages: [
      withData('ranked', { session: { wins: 88, losses: 88 }, lpChange: { sessionTotal: -1234 } }),
    ],
  },
  { name: 'phase', html: 'phase.html', messages: [loadFixture('phase_champ_select')] },
  {
    name: 'phase-longest',
    html: 'phase.html',
    messages: [
      {
        type: 'phase',
        data: { label: 'Terminated In Error', queue: 'Teamfight Tactics (Double Up Workshop)' },
      },
    ],
  },
];

module.exports = { STATES };
