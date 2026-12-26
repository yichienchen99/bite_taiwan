const place=$('place'),rail=$('rail'),range=$('range'),mode=$('mode')
let initialHash={
 '#metro':'雙北','#tainan':'台南市','#kaohsiung':'高雄市'
}[location.hash]||''
county.innerHTML='<option value="">全台縣市</option><option value="雙北">雙北（台北＋新北）</option>'+namesInOrder.map(c=>'<option>'+c+'</option>').join('')
county.value=initialHash
const northHubs=[['西門町','西門'],['永康街','東門'],['台北車站','台北車站'],['大稻埕・迪化街','大橋頭'],['中山南西','中山'],['東區','忠孝敦化'],['信義商圈','市政府'],['師大商圈','台電大樓'],['南門市場','中正紀念堂'],['士林','士林'],['民生社區','松山機場'],['南京三民','南京三民'],['內湖商圈','內湖']]
let currentAreas=[]
function area(){return currentAreas[Number(place.value)-1]||null}
function updateControls(){
 const ls=metroCodes(county.value),previous=rail.value
 rail.hidden=ls.length===0
 rail.innerHTML='<option value="">全部路線</option>'+ls.map(k=>'<option value="'+k+'">'+codes[k]+' '+railNames[k]+'</option>').join('')
 rail.value=ls.includes(+previous)?previous:''
 place.hidden=!county.value;place.setAttribute('aria-label',ls.length?'選商圈或捷運站':'選商圈')
 if(ls.length===0)rail.value=''
 $('legend').innerHTML=ls.map(k=>'<span data-code="'+codes[k]+'" style="border-color:'+colors[k]+'">'+codes[k]+' '+railNames[k]+'</span>').join('')
}
function options(){
 currentAreas=[]
 const c=county.value,ls=metroCodes(c),selected=rail.value
 function group(k,items){
  return items.length?'<optgroup label="'+k+'">'+items.map(o=>{currentAreas.push(o);return '<option value="'+currentAreas.length+'">'+o.label+'</option>'}).join('')+'</optgroup>':''
 }
 if(!c){place.innerHTML='<option value="">選縣市後找商圈</option>';range.hidden=true;return}
 let opts='<option value="">'+(ls.length?'選商圈或捷運站':'全部商圈')+'</option>'
 const districtDefs=townsIn[c]||[]
 if(selected===''){
   if(['台北市','雙北'].includes(c))opts+=group('熱門商圈',northHubs.map(([label,name])=>({label,n:label,p:stops.find(s=>s.n===name).p,mode:'radius'})))
   const seen=new Set(districtDefs.flatMap(x=>x[1]))
   const rest=[...new Set(data.map((_,i)=>allowsCounty(storeCity(i))?storeArea(i):'').filter(x=>x&&!seen.has(x)))]
   const pick=[...districtDefs,...rest.map(n=>[n,[n]])]
   opts+=group('行政區／商圈',pick.map(([label,districts])=>({label,n:label,mode:'district',districts})))
 }
 for(const k of ls){
   if(selected!==''&&k!==+selected)continue
   const entries=stops.filter(s=>s.ls.includes(k)).map(s=>{let count=coords.filter((p,i)=>!unlocated.has(i)&&allowsCounty(storeCity(i))&&distance(p,s.p)<=+range.value).length;return {...s,label:s.n+' · '+count+' 家',mode:'radius',count}})
   opts+=group(codes[k]+' '+railNames[k],entries)
 }
 place.innerHTML=opts;place.value=''
 range.hidden=true
}
function inArea(i){
 if(!allowsCounty(storeCity(i)))return false
 const t=area();if(t&&t.mode==='district')return t.districts.includes(storeArea(i))
 if(unlocated.has(i)&&(t||rail.value))return false
 if(t&&t.mode==='radius')return distance(coords[i],t.p)<=+range.value
 return !rail.value||nearStop[i].ls.includes(+rail.value)||(+rail.value===6&&distance(coords[i],stops.find(s=>s.n==='機捷台北車站').p)<=.6)
}
function focusArea(){
 const t=area(),c=county.value
 if(t?.mode==='radius'){
   const r=+range.value,lat=t.p[1],dy=r/111.2,dx=dy/Math.cos(lat*Math.PI/180)
   fitPoints([[t.p[0]-dx,lat-dy],[t.p[0]+dx,lat+dy]],8,17);return true
 }
 let catalogPoints=visible.filter(i=>!unlocated.has(i)).map(i=>coords[i])
 if(t?.mode==='district'&&!catalogPoints.length)catalogPoints=data.map((_,i)=>i).filter(i=>!unlocated.has(i)&&inArea(i)).map(i=>coords[i])
 if(t?.mode==='district'&&catalogPoints.length){fitPoints(catalogPoints,8,15);return true}
 if(!c){fitPoints([[119.25,21.83],[122.17,25.34]],5,11);return true}
 if(catalogPoints.length){fitPoints(catalogPoints,6,c==='雙北'?14.8:15.1);return true}
 if(rail.value){const pts=stops.filter(s=>s.ls.includes(+rail.value)).map(s=>s.p);if(pts.length){fitPoints(pts,7,14);return true}}
 const p=countyCityCenters[c]||countyCityCenters['台北市']
 const b=countyBoxes[c];fitPoints(b?[[b[0],b[1]],[b[2],b[3]]]:[p],6,c==='雙北'?12:14);return true
}
function changeArea(){range.hidden=area()?.mode!=='radius';main.classList.remove('list');$('mobile').innerText='看清單';render();fit()}
county.onchange=()=>{rail.value='';updateControls();options();changeArea()}
rail.onchange=()=>{options();changeArea()}
place.onchange=changeArea
range.onchange=()=>{let v=place.value;options();place.value=v;changeArea()}
mode.onclick=()=>{street=!street;mode.innerText=street?'看手繪圖':'看街道圖';position()}
$('clear').onclick=()=>{only=false;county.value='';updateControls();reset()}
updateControls();options()
