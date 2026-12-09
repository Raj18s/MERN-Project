export const crops=[
 ['Wheat','Cereal','Rabi','Loam','North','Moderate',120,3.4],['Chickpea','Pulse','Rabi','Loam','West','Low',100,1.6],['Mustard','Oilseed','Rabi','Sandy loam','North','Low',110,1.8],['Rice','Cereal','Kharif','Clay','East','High',135,4],['Maize','Cereal','Kharif','Loam','Central','Moderate',100,3.1],['Groundnut','Oilseed','Kharif','Sandy loam','South','Moderate',110,2],['Mung bean','Pulse','Zaid','Loam','West','Low',65,1.1],['Watermelon','Fruit','Zaid','Sandy loam','South','Moderate',85,25]
].map(([name,type,season,soil,region,water,days,yieldRate])=>({name,type,season,soil,region,water,days,yieldRate}))
export const stages=['Planned','Sown','Growing','Harvested']
export const kinds=['Sowing','Irrigation','Scouting','Harvest','Seed purchase','Fertilizer purchase','Labour']
const date=(s)=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s)
const str=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=n
const num=(v,max)=>Number.isFinite(v)&&v>=0&&v<=max
export function validRecord(kind,v){
 return v&&(kind==='plans'?str(v.field,60)&&crops.some(c=>c.name===v.crop)&&num(v.area,100000)&&v.area>0&&date(v.sow)&&date(v.irrigate)&&v.irrigate>=v.sow&&stages.includes(v.stage)&&['Loam','Sandy loam','Clay'].includes(v.soil)&&['Rabi','Kharif','Zaid'].includes(v.season):str(v.field,60)&&kinds.includes(v.activity)&&date(v.date)&&num(v.cost,1e9)&&num(v.quantity,1e8)&&typeof v.note==='string'&&v.note.length<=240)
}

