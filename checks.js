// Hand-authored observation beats. The player sees the reference and both candidates.
const prompts={
 0:['Which badge did Yan return?|阿欣交回了哪张工牌？|阿欣交返邊張證？','19','91','Old winter badge|去年冬季工牌|上年冬季職員證','badge','badge91'],
 1:['Which van is Pilar calling?|皮拉尔在呼叫哪辆车？|皮拉爾叫緊邊架車？','LU 407','LU 470','Mail van|邮车|郵車','van','van'],
 2:['Follow the south pier boat|跟上南码头的船|跟實南碼頭隻船','S 04','N 04','Berth|泊位|泊位','boat','tug'],
 4:['Which bag belongs to the guard?|哪个是邮务员的袋子？|邊個係郵務員嘅袋？','Canvas bag|帆布袋|帆布袋','Hard case|硬壳箱|硬喼','Guard|邮务员|郵務員','bag','suitcase'],
 6:['Keep the uncropped scan|保留未经裁剪的记录|留低冇裁過嘅紀錄','16:20','16:45','Full page|整页|成頁','log','order'],
 8:['Send the last bus to the families|派末班车去接家属|派尾班車去接屋企人','Lower stop|下站|下站','Depot|车场|車廠','Families|家属|屋企人','bus','rack'],
 11:['Check every signature|核对全部签名|核對晒啲簽名','48','47','Originals|原件|正本','document','document']
}
const split=v=>v.includes('|')?v.split('|'):[v,v,v]
const join=(a,b)=>split(a).map((v,i)=>v+'  ·  '+split(b)[i]).join('|')
export function match(m,flip,one){
 const [q,a,b,source,target,decoy]=prompts[m]
 const ref=join(source,a)

 return {challenge:q,ref,items:[0,1].map(k=>{const yes=flip?k===0:k===1;return one(yes?target:decoy,yes?a:b,k?.5:-.5,yes?1:0)})}
}
export const markers=[
 ['kiosk','bench'],['car','truck'],['crane','lighthouse'],['sofa','statue'],['seat','trolley'],['tug','buoy'],['forklift','rack'],['pine','windsock'],['luggage','bus'],['controlTower','airplane'],['monitor','cabinet'],['ferry','container']
]
export const perks=['Shield ×1|防护 ×1|保護 ×1','More time ×3|3次反应加时|三次加長反應時間']
export const combine=join
export function docket(s,l){
 const proof=s.proof.length,extra=s.record.slice(0,11).filter(n=>n===1).length,people=s.record.slice(0,11).filter(n=>n===0).length
 const text=[
 'For a hold, submit 5 verified exhibits and 10 records in total with at least 30% kit condition. Public filing names everyone and needs 3 crew pledges.',
 '申请扣船需要至少5份核实证物，共10份记录，设备完好度至少30%。公开申诉会列出所有姓名，还需要3人支持。',
 '要扣船就要有最少5份核實證物，合共10份紀錄，裝備狀況最少30%。公開申訴會列晒所有人名，仲要有3人支持。'
 ][l]
 const parts=[['Exhibits','核实证物','核實證物'],['Total records','记录总数','紀錄總數'],['Crew pledges','工友支持','工友支持'],['Kit','设备','裝備']]
 const values=[proof,proof+extra,people,s.hp],min=[5,10,3,30]
 return '<div class="brief">'+parts.map((p,i)=>'<span class="'+(values[i]>=min[i]?'yes':'no')+'">'+p[l]+' '+values[i]+(i===3?'%':'')+(values[i]>=min[i]?' ≥ ':' < ')+min[i]+(i===3?'%':'')+'</span>').join('')+'</div><p class="small">'+text+'</p>'+((s.m===11&&s.t===0)?'<p class="small">'+['Eno asks for privacy. A complete file, three extra records and six pledges give him a reason to come forward.','埃诺不想公开姓名。集齐证物、三份补充记录和六位工友的支持，有机会说服他作证。','埃諾想保密。齊晒證物、三份額外紀錄同六個工友肯撐，佢就有機會肯出嚟作證。'][l]+'</p>':'')
}
