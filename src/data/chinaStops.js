// Capital coordinates (lat, lon): https://www.mdpi.com/2673-7086/3/2/13 Table 1
export const stops=[
  ['hubei','武汉','Wǔhàn',30.58203,114.02919],
  ['sichuan','成都','Chéngdū',30.65984,104.10194],
  ['yunnan','昆明','Kūnmíng',24.88554,102.82147],
  ['guangdong','广州','Guǎngzhōu',23.15792,113.27324],
  ['hunan','长沙','Chángshā',28.25591,112.98626],
];
export function direction(from,to) {
  const north=to[3]-from[3];
  const east=(to[4]-from[4])*Math.cos((from[3]+to[3])*Math.PI/360);
  if(Math.abs(east)>Math.abs(north)) return east>0?'东':'西';
  return north>0?'北':'南';
}
