'use strict';
const regionNav=document.getElementById('region-nav'), regionView=document.getElementById('regional'), metroMain=document.querySelector('main')
const fromHash=()=>({'#tainan':'tainan','#kaohsiung':'kaohsiung','#other-cities':'other'})[location.hash]||'metro'
const regions={metro:'雙北地圖',tainan:'台南',kaohsiung:'高雄',other:'其他縣市'}
function placeCard(r){
 const path='assets/images/south/'+(r.photo||r.art+'.svg'), caption=r.photo?'<a href="'+giftEsc(r.creditURL)+'" target="_blank" rel="noopener noreferrer">'+giftEsc(r.credit)+'</a>':'品類插畫 · 非商品實照'
 const navHref=mapURL(r.name+' '+r.address)
 return '<article class="regional-card"><figure><img loading="lazy" decoding="async" src="'+path+'" alt="'+giftEsc(r.alt||r.kind+'插畫，非商品實照')+'"><figcaption>'+caption+'</figcaption></figure><div class="regional-content"><div class="region-kicker">'+giftEsc(r.district)+' ／ '+giftEsc(r.kind)+'</div><h3>'+giftEsc(r.name)+'</h3><p class="region-product">'+giftEsc(r.product)+'</p><p>'+giftEsc(r.why)+'</p><dl><dt>門市</dt><dd>'+giftEsc(r.address)+'</dd><dt>價格</dt><dd>'+giftEsc(r.price)+'</dd><dt>保存</dt><dd>'+giftEsc(r.life)+'</dd></dl>'+(r.warning?'<p class="catalog-warning">'+giftEsc(r.warning)+'</p>':'')+'<details class="region-gift"><summary>送禮時可以這樣說</summary><p>'+giftEsc(r.gift)+'</p></details><div class="region-links"><a class="region-map" href="'+navHref+'" target="_blank" rel="noopener noreferrer">Google Maps ↗</a><a href="'+giftEsc(r.store)+'" target="_blank" rel="noopener noreferrer">門市來源 ↗</a>'+(r.sku!==r.store?'<a href="'+giftEsc(r.sku)+'" target="_blank" rel="noopener noreferrer">商品資料 ↗</a>':'')+'</div></div></article>'
}
function drawRegion(){
 const region=fromHash(), query=document.getElementById('q').value.trim().toLowerCase()
 document.body.classList.toggle('regional-active',region!=='metro')
 for(const a of regionNav.querySelectorAll('a')){const active=a.dataset.region===region;if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 if(region==='metro'){regionView.hidden=true;requestAnimationFrame(()=>fit());return}
 regionView.hidden=false
 if(region==='other'){
  const records=unpinned.filter(x=>/台中|基隆|嘉義|花蓮|宜蘭/.test(x.address)&&(x.name+' '+x.address+' '+x.p).toLowerCase().includes(query))
  regionView.innerHTML='<div class="region-banner"><p>TAIWAN TRAVEL NOTES</p><h2>其他縣市</h2><p>既有清單中的台中、嘉義、基隆、宜蘭與花蓮品項。先查營業門市或宅配；現階段不加入捷運半徑。</p></div><div class="other-grid">'+records.map(recordOutlet).join('')+'</div>'+(records.length?'':'<p>沒有符合的品項。</p>')
  return
 }
 const city=regions[region]
 const cards=regionalShops.filter(r=>r.city===city&&(r.name+' '+r.address+' '+r.product+' '+r.kind).toLowerCase().includes(query))
 const context=region==='tainan'?'老街糕粿、文創小物，到安平買一盒冷藏甜點。':'從左營上車前的芋頭蛋糕，到鳳山花生糖、大寮漢餅。'
 regionView.innerHTML='<div class="region-banner"><p>TAIWAN TRAVEL NOTES</p><h2>'+city+'帶一口</h2><p>'+context+'</p><small>'+cards.length+' 間實體店 · 查核日 2026-12-26 · 價格以門市為準 · 地圖連結直接導航，不套用雙北捷運半徑。</small></div><div class="regional-grid">'+cards.map(placeCard).join('')+'</div>'+(cards.length?'':'<p>沒有符合的門市，試試其他關鍵字。</p>')
}
window.addEventListener('hashchange',drawRegion)
const oldSearch=document.getElementById('q').oninput
document.getElementById('q').placeholder='搜尋店家、商品或地區…'
document.getElementById('q').oninput=()=>fromHash()==='metro'?oldSearch():drawRegion()
drawRegion()
