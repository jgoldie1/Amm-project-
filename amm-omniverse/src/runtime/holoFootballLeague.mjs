// Internal reference catalog only; official branding is not licensed by this registry.
const divisions={
'NFC North':[['CHI','Chicago Bears','bear'],['DET','Detroit Lions','lion'],['GB','Green Bay Packers','forge'],['MIN','Minnesota Vikings','viking']],
'NFC East':[['DAL','Dallas Cowboys','ranger'],['NYG','New York Giants','giant'],['PHI','Philadelphia Eagles','eagle'],['WAS','Washington Commanders','commander']],
'NFC South':[['ATL','Atlanta Falcons','falcon'],['CAR','Carolina Panthers','panther'],['NO','New Orleans Saints','guardian'],['TB','Tampa Bay Buccaneers','pirate']],
'NFC West':[['ARI','Arizona Cardinals','cardinal'],['LAR','Los Angeles Rams','ram'],['SF','San Francisco 49ers','prospector'],['SEA','Seattle Seahawks','seahawk']],
'AFC North':[['BAL','Baltimore Ravens','raven'],['CIN','Cincinnati Bengals','tiger'],['CLE','Cleveland Browns','hound'],['PIT','Pittsburgh Steelers','steel']],
'AFC East':[['BUF','Buffalo Bills','bison'],['MIA','Miami Dolphins','dolphin'],['NE','New England Patriots','sentinel'],['NYJ','New York Jets','jet']],
'AFC South':[['HOU','Houston Texans','bull'],['IND','Indianapolis Colts','stallion'],['JAX','Jacksonville Jaguars','jaguar'],['TEN','Tennessee Titans','titan']],
'AFC West':[['DEN','Denver Broncos','bronco'],['KC','Kansas City Chiefs','thunder'],['LV','Las Vegas Raiders','raider'],['LAC','Los Angeles Chargers','lightning']]
}
export const leagueTeams=Object.freeze(Object.entries(divisions).flatMap(([division,rows])=>rows.map(([id,reference,form],i)=>Object.freeze({id,reference,division,form,energyCost:25,bonus:4+i,licensed:false}))))
export function teamProfile(id){return leagueTeams.find(t=>t.id===id)??null}
