(() => {
  'use strict';
  const languages = {'zh-Hant':-1,en:0,ja:1,ko:2};
  const storage = 'bite-taiwan-language';
  const dict = Object.assign(Object.create(null), window.BiteGeo, window.BiteUI, window.BiteCatalog);
  const brands = new Set();
  const srcText = new WeakMap(), srcAttr = new WeakMap();
  const attrs = ['aria-label','placeholder','title','alt','label'];
  const escapeRegExp = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const keys = Object.keys(dict).filter(k => k && Array.isArray(dict[k])).sort((a,b)=>b.length-a.length);
  const fragments = new RegExp(keys.map(escapeRegExp).join('|'), 'gu');
  const containsCJK = /[\p{Script=Han}]/u;
  const ui = document.getElementById('site-language');
  const selector = 'script,style,textarea,code,noscript,#site-language';
  const param = new URLSearchParams(location.search).get('lang');
  let stored;
  try { stored=localStorage.getItem(storage); } catch {}
  let lang = Object.hasOwn(languages,param) ? param : Object.hasOwn(languages,stored) ? stored : 'zh-Hant';

  const units = {
    en:{家:' shops',天:' days',週:' weeks',個月:' months',年:' years',入:' pieces',支:' sticks',顆:' pieces',盒:' boxes',包:' packs',瓶:' bottles',條:' bars',袋:' bags',片:' slices',克:' g',吋:' in'},
    ja:{家:' 軒',天:' 日',週:' 週間',個月:' か月',年:' 年',入:' 個入り',支:' 本',顆:' 個',盒:' 箱',包:' 袋',瓶:' 本',條:' 本',袋:' 袋',片:' 枚',克:' g',吋:' インチ'},
    ko:{家:'곳',天:'일',週:'주',個月:'개월',年:'년',入:'개입',支:'개',顆:'개',盒:'상자',包:'팩',瓶:'병',條:'개',袋:'봉지',片:'조각',克:'g',吋:'인치'}
  };
  const label = (key, target, showOriginal) => {
    const translated = dict[key]?.[languages[target]];
    if (!translated || translated===key) return key;
    return showOriginal && brands.has(key) && containsCJK.test(key) ? translated+' ('+key+')' : translated;
  };
  function translate(value, {target=lang, bilingual=true}={}) {
    if (!value || target==='zh-Hant' || !containsCJK.test(value)) return value;
    // Display real, searchable street addresses in their authoritative script.
    if (/\d[\d-]*號(?:之\d+)?/.test(value) && /路|街|巷|弄/.test(value) && !/價格|請|參考|市場附近/.test(value)) return value;
    const str=String(value);
    const trimmed=str.trim();
    if (dict[trimmed]) return str.replace(trimmed, label(trimmed,target,bilingual));
    return str.replace(fragments,(key,idx)=>{
      const x=label(key,target,bilingual);
      if(target==='ja'||x===key) return x;
      const prev=str[idx-1], after=str[idx+key.length];
      return ((prev&&/[\p{Script=Han}0-9]/u.test(prev)&&/^[\p{L}]/u.test(x))?' ':'')+
        x+((after&&/[\p{Script=Han}0-9]/u.test(after)&&/[\p{L}）)]$/u.test(x))?' ':'');
    }).replace(/(\d+(?:[–~.-]\d+)?)\s*(家|天|週|個月|年|入|支|顆|盒|包|瓶|條|袋|片|克|吋)(?![度份級])/g,(_,n,u)=>n+units[target][u])
      .replace(/(?:約\s*(?=NT\$|\d))/g,target==='en'?'approx. ':target==='ja'?'約':'약 ')
      .replace(/\s{2,}/g,' ').replace(target==='en' ? /\b1 (brands|listings|online-only listings|mapped listings|locations)\b/g : /$^/g,(_,n)=>'1 '+n.slice(0,-1));
  }
  const excluded = e => !e || Boolean(e.closest(selector));
  function updateText(node) {
    const e=node.parentElement;
    if (excluded(e)) return;
    const old=srcText.get(node), value=node.nodeValue;
    if(!old && !containsCJK.test(value)) return;
    const original=old && old.output===value ? old.original : value;
    const next=translate(original,{bilingual:!e.closest('option,optgroup,svg,.pin')});
    if(original!==next && e.tagName==='OPTION' && !e.hasAttribute('value')) e.setAttribute('value',e.value);
    if (value!==next) node.nodeValue=next;
    srcText.set(node,{original,output:next});
  }
  function updateAttrs(e) {
    if (excluded(e)) return;
    let cache=srcAttr.get(e);
    for (const a of attrs) {
      if (!e.hasAttribute(a) || (a==='label' && e.tagName!=='OPTGROUP')) continue;
      const value=e.getAttribute(a), old=cache?.[a];
      if(!old && !containsCJK.test(value)) continue;
      if(!cache) { cache=Object.create(null);srcAttr.set(e,cache); }
      const original=old && old.output===value ? old.original : value;
      const output=translate(original,{bilingual:false});
      if(value!==output) e.setAttribute(a,output);
      cache[a]={original,output};
    }
  }
  // Coalesce mutation notifications and never replace interactive DOM elements.
  let observer;
  const config={subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs};
  function walk(root) {
    if(root.nodeType===3) {updateText(root);return;}
    if(root.nodeType!==1 || excluded(root)) return;
    updateAttrs(root);
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
    let node;
    while((node=walker.nextNode())) node.nodeType===3?updateText(node):updateAttrs(node);
  }
  function setLanguage(next,remember=false) {
    lang=next;
    document.documentElement.lang=lang;
    ui.value=lang;
    try {
      if(remember) {
        localStorage.setItem(storage,lang);
        const url=new URL(location.href);
        if(lang==='zh-Hant') url.searchParams.delete('lang'); else url.searchParams.set('lang',lang);
        history.replaceState(null,'',url);
      }
    } catch {}
    document.getElementById('local-wordmark').textContent= ['Bite Taiwan','ひとくち台湾','한입 대만'][languages[lang]] || '';
    const titles=['Bite Taiwan · Taiwan Souvenir Map','ひとくち台湾 · 台湾おみやげマップ','한입 대만 · 대만 기념품 지도'];
    document.title=lang==='zh-Hant'?'一口台灣 • 台灣伴手禮地圖':titles[languages[lang]];
    observer?.disconnect();
    walk(document.body);
    observer?.observe(document.body,config);
  }
  const searchCache=new Map();
  window.BiteI18n={
    start(names) {
      names.forEach(x=>brands.add(x));
      ui.addEventListener('change',()=>setLanguage(ui.value,true));
      observer=new MutationObserver(records=>{
        observer.disconnect();
        for(const r of records) {
          if(r.type==='attributes') updateAttrs(r.target);
          else if(r.type==='characterData') updateText(r.target);
          else for(const n of r.addedNodes) walk(n);
        }
        observer.observe(document.body,config);
      });
      setLanguage(lang);
    },
    tr: v=>translate(v,{bilingual:false}),
    search: parts=>{
      if(!document.getElementById('q').value.trim()) return '';
      return parts.map(v=>{
        if(!searchCache.has(v)) searchCache.set(v,['en','ja','ko'].map(target=>translate(v,{target,bilingual:false})).join(' '));
        return searchCache.get(v);
      }).join(' ');
    }
  };
})();
