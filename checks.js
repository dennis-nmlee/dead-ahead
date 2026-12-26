// Hand-authored observation beats. The player sees the reference and both candidates.
const prompts=[
['Badge on file|登记工牌|登記職員證','19','91','Old winter badge|去年冬季工牌|上年冬季職員證'],
['Read the plate|核对车牌|對車牌','LU 407','LU 470','Mail van|邮车|郵車'],
['Find the mail dock|找到邮运码头|搵郵運碼頭','S 04','N 04','South pier|南码头|南碼頭'],
['Suite number|套房号|套房號碼','806','608','Company suite|公司套房|公司套房'],
['Bag tag|行李牌|行李牌','PM 48','PM 84','Mail guard|邮务员|郵務員'],
['Match the serial|找相同编号|對編號','36-048','36-084','Yellow copy|黄色存根|黃色底單'],
['Original scan|原始扫描|正本掃描','16:20','16:45','Full page|整页|成頁'],
['Passenger count|核对乘客数|對人數','48','46','Ostra → Miren|奥斯特拉 → 米伦|奧斯特拉 → 米倫'],
['Find the family bus|找到家属车|搵家屬車','M 12','M 21','Lower stop|下站|下站'],
['Match bank file|核对银行文件|對銀行文件','36-048','36-084','Fare claim|车费报销|車費單'],
['Who moved it?|谁移动了文件？|邊個搬咗檔案？','Vale|韦尔|韋爾','Eno|埃诺|埃諾','Folder history|文件夹记录|檔案紀錄'],
['Receipt count|核对收据数|對收據數目','48','84','Port copy|港口联|碼頭存根']
]
const objects='badge log ticket card stub carbon order manifest ticket fax audit stamp'.split(' ')
const split=v=>v.includes('|')?v.split('|'):[v,v,v]
const join=(a,b)=>split(a).map((v,i)=>v+'  ·  '+split(b)[i]).join('|')
export function match(m,flip,one){
 const [q,a,b,source]=prompts[m]
 const ref=join(source,a)
 const name=m===8?'radio':m===2?'camera':'document'
 return {challenge:q,ref,items:[0,1].map(k=>{const yes=flip?k===0:k===1;return one(name,yes?a:b,k?.5:-.5,yes?1:0)})}
}
export const markers=[
 ['kiosk','bench'],['car','truck'],['crane','lighthouse'],['sofa','statue'],['seat','trolley'],['tug','buoy'],['forklift','rack'],['pine','windsock'],['luggage','bus'],['controlTower','airplane'],['monitor','cabinet'],['ferry','container']
]
export const perks=['Shield ×1|防护 ×1|保護 ×1','Extra time ×3|延时 ×3|加時 ×3']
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
 return '<div class="brief">'+parts.map((p,i)=>'<span class="'+(values[i]>=min[i]?'yes':'no')+'">'+p[l]+' '+values[i]+(i===3?'%':'')+(values[i]>=min[i]?' ≥ ':' < ')+min[i]+(i===3?'%':'')+'</span>').join('')+'</div><p class="small">'+text+'</p>'
}
