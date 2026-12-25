// What a player may write under his name. The server checks the ones that have to be earned.
const plays=(s,...ids)=>ids.reduce((n,id)=>n+(s.played[id]||0),0)
export const TITLES={
 rookie:['Rookie'],goblin:['Card Goblin'],moon:['Moon Child'],sleepy:['Half Asleep'],menace:['Local Menace'],
 regular:['Regular',s=>s.games>=10],winner:['Winner',s=>s.wins>=5],legend:['Legend',s=>s.wins>=50],
 streak:['Unstoppable',s=>s.best>=5],unlucky:['Professional Loser',s=>s.losses>=10],
 portal:['Portal Abuser',s=>plays(s,26)>=10],thief:['Yoinker',s=>plays(s,15)>=10],nope:['No.',s=>plays(s,24)>=10],gambler:['Coin Addict',s=>plays(s,13)>=10],ghost:['Ghost Hunter',s=>plays(s,23)>=10],
 fancy:['Dragon Slayer',s=>s.top>=1400]
}
export const earned=(id,stats)=>Object.hasOwn(TITLES,id)&&(!TITLES[id][1]||TITLES[id][1](stats))
export const BANNERS=['dusk','sea','moss','fire','candy','night','gold','ink']
