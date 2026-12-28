// The hearing can only call exhibits the player actually collected.
export function hearingPair(s){
 if(s.logs?.[10]?.finding47 && s.proof?.includes(6))return {
  prompt:'Pick the scan before the 16:45 crop.|选出 16:45 裁切前的扫描件。|揀 16:45 裁剪前嗰份掃描檔。',
  safe:['Mill archive|厂房档案|廠房檔案','First scan|首次扫描|首次掃描','16:20'],
  risk:['Yard export|船厂导出|船廠匯出','Rescan|再次扫描|再次掃描','16:45'],
  success:'Irena: Look at the last stroke. It stops in exactly the same spot.|伊雷娜：看最后一笔，落点完全一样。|伊蓮娜：睇吓最後嗰筆，收筆嘅位一模一樣。',
  miss:'The clerk finds the earlier scan. The fare is still printed on it.|职员找出早一份扫描件，上面还有车费。|職員搵返早嗰份掃描檔，上面仲有車費。'
 }
 if(s.logs?.[8]?.finding47)return {
  prompt:'Which copy protects his son?|哪份能保护焊工的儿子？|邊份可以保護師傅個仔？',
  safe:['Public copy|公开件|公開本','Crew fares|工人车费|工友車費','36 × 48'],
  risk:['Staff file|人事档案|人事檔案','Apprentice ID|学徒工号|學徒工號','N° 312'],
  success:'The clerk accepts the fare total. No one has to name the apprentice.|职员认可了车费总额，没人需要说出学徒的名字。|職員接納車費總數，唔使講個學徒叫咩名。',
  miss:'The officer seals the staff file. Pilar has to testify alone.|申诉员封存了人事档案。皮拉尔得独自作证。|聆訊官封存咗人事檔案。皮拉爾要自己作供。'
 }
 return null
}
