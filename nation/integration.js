const county=$('county'), west=/^(台北市|新北市|桃園市)$/
const countyNorm=s=>String(s).replaceAll('臺','台')
const districtPattern=/^(?:台北市|新北市|桃園市|台中市|台南市|高雄市|基隆市|新竹市|嘉義市|新竹縣|苗栗縣|彰化縣|南投縣|雲林縣|嘉義縣|屏東縣|宜蘭縣|花蓮縣|台東縣|澎湖縣|金門縣|連江縣)([^區市鎮鄉]{1,5}[區市鎮鄉])/
const namesInOrder=['台北市','新北市','基隆市','桃園市','新竹市','新竹縣','苗栗縣','台中市','彰化縣','南投縣','雲林縣','嘉義市','嘉義縣','台南市','高雄市','屏東縣','宜蘭縣','花蓮縣','台東縣','澎湖縣','金門縣','連江縣']
const extMeta=new Map(), storeCity=i=>extMeta.get(i)?.county||city(i)
const districtOf=s=>countyNorm(s).match(districtPattern)?.[1]||''
const storeArea=i=>extMeta.get(i)?.district||countyNorm(city(i)+data[i][3]).match(districtPattern)?.[1]||''
const cityOfText=s=>namesInOrder.find(n=>countyNorm(s).startsWith(n))||({'台中':'台中市','基隆':'基隆市','嘉義':'嘉義市','宜蘭':'宜蘭縣','花蓮':'花蓮縣','台南':'台南市','高雄':'高雄市'})[countyNorm(s).slice(0,2)]||''
const allowsCounty=(name,c=county.value)=>!c||(c==='雙北'?['台北市','新北市'].includes(name):name===c)
const townsIn={台南市:[['府城・中西區',['中西區']],['安平老街',['安平區']],['赤崁周邊',['北區']]],高雄市:[['美麗島・新興區',['新興區']],['左營車站',['左營區']],['大寮捷運站周邊',['大寮區']],['三多商圈',['苓雅區']],['五甲商圈',['鳳山區']]],台中市:[['舊城・中區',['中區']],['公益路周邊',['西區']],['豐原市街',['豐原區']]],基隆市:[['廟口商圈',['仁愛區']]],宜蘭縣:[['宜蘭市・梅洲',['宜蘭市']],['礁溪商圈',['礁溪鄉']],['羅東商圈',['羅東鎮']]],嘉義市:[['中山路商圈',['東區']],['成功街周邊',['西區']]],花蓮縣:[['花蓮市中心',['花蓮市']]],新竹市:[['東大路周邊',['東區']]],彰化縣:[['彰化市街',['彰化市']]]}
for(const r of [...regionalShops,...museShops]){
 const c=r.county||r.city+'市', area=districtOf(r.address),p=geoStores[r.id], i=data.length
 const sameBranch=r.id==='mn-kaohsiung'?'不二緻果（高鐵左營店）':null
 const before=sameBranch?data.findIndex(v=>v[0]===sameBranch):-1
 const b=before<0?Math.max(...brand)+1:brand[before]
 const type=({'文創小物':3,'傳統糕餅':6,'地方糕點':6,'老店小吃':6,'新派甜點':13,'烘焙':6,'糖果':5,'蜜餞果乾':15,'餅乾':16,'醬料':15})[r.kind]||6
 add(b,r.name,type,r.product,r.address.slice(c.length),'依門市公告',area,'朋友長輩同事',p?.[0]||0,p?.[1]||0,r.why,refs.push(r.store)-1)
 if(!p)unlocated.add(i)
 extMeta.set(i,{county:c,district:area,...r})
 pics[b]=thumb[b]='assets/images/south/'+(r.photo||r.art+'.svg');sources[b]=r.creditURL||r.store
}
for(let j=unpinned.length-1;j>=0;j--){
 const r=unpinned[j], p=geoStores[r.name], c=cityOfText(r.address)
 if(!p||!c)continue
 const i=data.length,b=Math.max(...brand)+1,area=districtOf(r.address),streetAddress=r.address.split(/[；;]/)[0]
 const a=countyNorm(streetAddress)
 add(b,r.name,expandedTypeCodes[r.category-1],r.p,a.startsWith(c)?a.slice(c.length):a,'依門市公告',area,'朋友長輩同事',p[0],p[1],r.blurb,refs.push(r.source||p[2])-1)
 extMeta.set(i,{county:c,district:area,id:r.name})
 pics[b]=thumb[b]='assets/images/south/pastry.svg';textOnly.add(b);sources[b]=p[2]
 unpinned.splice(j,1)
}
const routeCounties={}
railNames.forEach((_,i)=>{routeCounties[i]=i===6?['台北市','新北市','桃園市']:['台北市','新北市']})
for(const [c,name,code,color,rows] of extendedRail){
 const k=railNames.length;railNames.push(name);codes.push(code);colors.push(color);routeCounties[k]=[c]
 const line=[]
 for(const [n,x,y] of rows){
   let prior=stations.find(s=>s[0]===n&&distance(s.slice(1,3),[x,y])<.15)
   if(prior){prior[3].push(k);line.push(prior.slice(1,3))}
   else{stations.push([n,x,y,[k]]);line.push([x,y])}
 }
 tracks.push([k,line])
}
const countyBoxes=Object.fromEntries(islandShapes.map(([name,box])=>[name,box]))
const countyCityCenters={台北市:[121.54,25.055],新北市:[121.475,25.01],桃園市:[121.27,25.00],台中市:[120.677,24.15],台南市:[120.19,23.0],高雄市:[120.32,22.64],花蓮縣:[121.60,23.98],宜蘭縣:[121.745,24.755],嘉義市:[120.45,23.48],彰化縣:[120.55,24.075],新竹市:[120.96,24.80],基隆市:[121.741,25.13]}
const countyOfStop=(p,line)=>{
 const c=routeCounties[line]
 return c?.length===1?c[0]:(p[0]<121.40&&line===6?'桃園市':p[0]>=121.49&&p[1]>=25.021?'台北市':'新北市')
}
const metroCodes=c=>c?Object.keys(routeCounties).map(Number).filter(k=>c==='雙北'?routeCounties[k].some(n=>['台北市','新北市'].includes(n)):routeCounties[k].includes(c)):[]
function drawIsland(point){
 let out=''
 for(const [name,box,rings] of islandShapes){
   const [x2,y2]=point([box[0],box[1]]),[x1,y1]=point([box[2],box[3]])
   if(Math.max(x1,x2)<0||Math.min(x1,x2)>map.clientWidth||Math.max(y1,y2)<0||Math.min(y1,y2)>map.clientHeight)continue
   const path=rings.map(r=>'M'+r.map(p=>point(p).map(x=>x.toFixed(1)).join(' ')).join('L')+'Z').join('')
   out+='<path d="'+path+'" stroke="#ccaa87" stroke-width="1.1" fill="'+(county.value===name?'#f4d8b2':'#f8e6c8')+'"/>'
 }
 return out
}
function fitPoints(ps,min=5,max=16){
 const w=Math.max(200,map.clientWidth-30),h=Math.max(140,map.clientHeight-35)
 const l=Math.min(...ps.map(p=>p[0])),r=Math.max(...ps.map(p=>p[0]))
 const merc=lat=>(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2, inv=y=>Math.atan(Math.sinh(Math.PI*(1-2*y)))*180/Math.PI
 const y0=Math.min(...ps.map(p=>merc(p[1]))),y1=Math.max(...ps.map(p=>merc(p[1])))
 center=[(r+l)/2,inv((y0+y1)/2)]
 level=clamp(Math.log2(Math.min(w/Math.max((r-l)/360,.000004),h/Math.max(y1-y0,.000004))/256),min,max)
 position()
}
