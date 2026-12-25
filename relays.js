// Two physical steps. The first secures an object, the second uses it elsewhere.
// A previous decision supplies either a crew contact or extra time on the next leg.
const links=[
 ['phone/Take the message|接收消息|收訊息','radio/Send it to Pilar|转给皮拉尔|傳畀皮拉爾'],
 ['camera/Frame the van|对准货车|對準貨車','radio/Relay the plate|报出车牌|報車牌'],
 ['binoculars/Spot the dock|找到码头|搵碼頭','beacon/Mark the dock|标出码头|標記碼頭'],
 ['phone/Call reception|联系前台|打去前台','register/Check the suite|核对套房号|對套房號碼'],
 ['bag/Unzip the bag|拉开拉链|拉開拉鏈','case/Check the seal|检查封条|睇封條'],
 ['carbon/Lift the yellow copy|拿起黄联|拎起黃底單','camera/Photograph the fare|拍下车费|影低車費'],
 ['cabinet/Open drawer|拉开抽屉|拉開櫃桶','log/Take the log|取出日志|攞紀錄'],
 ['lamp/Light the bend|照亮弯道|照住個彎','radio/Warn Pilar|提醒皮拉尔|提皮拉爾'],
 ['worker/Find the family|找到家属|搵屋企人','bus/Show their bus|指出车辆|指畀佢哋睇邊架車'],
 ['antenna/Pick up signal|接收信号|收訊號','fax/Confirm fax|确认传真|確認傳真'],
 ['monitor/Read the report|查阅报告|睇報告','audit/Check approval|查审批人|睇邊個批'],
 ['phone/Call the desk|联系申诉处|打去申訴處','lamp/Flash your position|闪灯示意|閃燈示意']
]
const finishes=[
 links[0],
 ['antenna/Get reception|寻找信号|搵訊號','drone/Alert Safiya|通知萨菲娅|通知莎菲雅'],
 ['phone/Patch in Eno|接入埃诺|駁通埃諾','radio/Call the hotel|转接酒店|駁去酒店'],
 ['case/Lock the case|锁箱|鎖箱','phone/Arrange handover|约好交接|約好交收'],
 ['document/Count the sheets|清点收据|點收據','stamp/Get the stamp|请他盖章|請佢蓋印'],
 ['rope/Catch the line|接住缆绳|接住條纜','mooring/Make it fast|系在缆桩上|綁實喺纜樁'],
 ['log/Find the date|找到日期|搵日期','phone/Ask bank to hold|通知银行留存|叫銀行保留'],
 ['manifest/Find the list|找出名单|搵名單','stamp/Ask for a stamp|请车场盖章|請車廠蓋印'],
 ['radio/Call last bus|呼叫尾车|叫最尾架車','log/Log arrivals|登记到达人数|記低到場人數'],
 ['manifest/Secure the list|收好名单|收好名單','case/Latch case|扣好箱子|扣好個箱'],
 ['audit/Sign correction|签署更正书|簽更正書','phone/Send to Yan|转给阿欣|傳畀阿欣'],
 ['case/Present the case|递交箱子|交箱','stamp/Request receipt|索取回执|攞收據']
]
export function relay(s,id){
 const opening=id===4&&s.m!==0
 if(!opening&&id!==32)return
 const [name,label]=(opening?links:finishes)[s.m][s.partial?1:0].split('/')
 return {name,label,help:opening?s.record[s.m-1]:null}
}
