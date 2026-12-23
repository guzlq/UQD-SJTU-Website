function transmission(energy, width) {
  // For an electron, hbar^2 / (2 m_e) is 0.03809982 eV nm^2.
  // A continuous limit of sin(z)/z or sinh(z)/z avoids cancellation at E = V0.
  const V0 = 1, h2over2m = .03809982116;
  if(energy <= 0) return 0;
  const z = Math.sqrt(Math.abs(energy - V0) / h2over2m) * width;
  const wave = z < 1e-8 ? 1 : (energy < V0 ? Math.sinh(z) : Math.sin(z)) / z;
  return 1/(1 + V0*V0*width*width*wave*wave / (4*energy*h2over2m));
}

(function site() {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const en = document.documentElement.lang === 'en';
  const t = (zh, english) => en ? english : zh;
  const mast = $('#mast'), menu = $('.hamburger');
  const nav = all('nav a');
  const sections = nav.map(a => $(a.hash));
  const langLinks = all('.lang');
  const url = new URLSearchParams(location.search);
  let current = 'home';
  function setMenu(show) {
    menu.setAttribute('aria-expanded', String(show));
    mast.classList.toggle('expanded', show);
  }
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', e => {
    if(!menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener('focusin', e => {
    if(!mast.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false); menu.focus();
    }
  });
  function trackSection() {
    mast.classList.toggle('solid', window.scrollY > 24);
    let index = 0;
    for(let i = 0; i < sections.length; i++){
      if(sections[i].getBoundingClientRect().top <= mast.offsetHeight + Math.min(innerHeight*.26,180)) index=i;
    }
    if(scrollY + innerHeight >= document.documentElement.scrollHeight - 4) index = sections.length-1;
    current = sections[index].id;
    nav.forEach((item, i) => {
      if(i===index) item.setAttribute('aria-current','location');
      else item.removeAttribute('aria-current');
    });
  }
  let pending=false;
  addEventListener('scroll', () => {
    if(pending) return;
    pending=true;
    requestAnimationFrame(() => { trackSection();pending=false; });
  }, {passive:true});
  addEventListener('resize', () => { if(innerWidth > 1000) setMenu(false);trackSection(); });
  addEventListener('load', trackSection);


  const papers=all('.paper'), filters=all('[data-author]'), query=$('#query');
  const topic=$('#topic-filter'),year=$('#year-filter'),joint=$('#joint');
  const previous=$('#previous-page'),next=$('#next-page'),pageSelect=$('#choose-page');
  const more=$('.show-all'),clear=$('#clear'),pager=$('.paper-pager');
  const perPage=6;
  const aliases=new Map(filters.map(b=>[b.dataset.author,b.dataset.alias || '']));
  let author='all',page=1,expanded=false;
  const normalize=value=>value.normalize('NFKC').toLowerCase().replace(/[\-\u2010-\u2015]/g,' ').replace(/\s+/g,' ').trim();
  const rows=papers.map(row=>{
    const authors=row.dataset.authors.split(' ');
    const topics=row.dataset.category.split(' ');
    const names=authors.map(a=>aliases.get(a)).join(' ');
    const search=normalize([row.querySelector('.reference').textContent, names, names.replace(/-/g,''), row.dataset.doi, row.dataset.gloss].join(' '));
    return {row,authors,topics,year:row.dataset.year,search};
  });
  function restore(params) {
    author=aliases.has(params.get('author')) ? params.get('author') : 'all';
    for(const [selector,key] of [[topic,'topic'],[year,'year']]){
      selector.value=params.get(key)||'all';
      if(!selector.value) selector.value='all';
    }
    query.value=(params.get('q') || '').slice(0,150);
    expanded=params.get('list')==='full';
    joint.checked=params.get('joint')==='1';
    page=Math.max(1,parseInt(params.get('page'),10)||1);
  }
  function selections() {
    const params=new URLSearchParams();
    if(author!=='all') params.set('author',author);
    if(topic.value!=='all') params.set('topic',topic.value);
    if(year.value!=='all') params.set('year',year.value);
    if(joint.checked) params.set('joint','1');
    if(query.value.trim()) params.set('q',query.value.trim());
    if(expanded) params.set('list','full');
    else if(page>1) params.set('page',page);
    return params;
  }
  function remember() {
    if(location.protocol==='file:') return;
    const p=selections();
    const q=location.search;
    for (const name of ['energy','width']) {
      const value=new URLSearchParams(q).get(name);
      if(value) p.set(name,value);
    }
    const nextUrl=location.pathname+(p.size?'?'+p:'')+'#publications';
    if(nextUrl!==location.pathname+location.search+location.hash) {
      try { history.replaceState(history.state,'',nextUrl); } catch {}
    }
  }
  function showPapers() {
    const words=normalize(query.value).split(' ').filter(Boolean);
    const matches=rows.filter(p=>
      (author==='all'||p.authors.includes(author)) &&
      (topic.value==='all'||p.topics.includes(topic.value)) &&
      (year.value==='all'||p.year===year.value) &&
      (!joint.checked || p.authors.length>=2) &&
      words.every(word=>p.search.includes(word))
    );
    const size=matches.length;
    const totalPages=Math.max(1,Math.ceil(size/perPage));
    page=Math.min(page,totalPages);
    if(size<=perPage) expanded=false;
    const start=expanded?0:(page-1)*perPage;
    const shown=new Set(expanded?matches:matches.slice(start,start+perPage));
    for(const r of rows)r.row.hidden=!shown.has(r);
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.author===author)));
    $('.empty').hidden=size>0;
    pager.hidden=size<=perPage;
    previous.hidden=next.hidden=$('.page-menu').hidden=expanded;
    previous.disabled=page===1;
    next.disabled=page===totalPages;
    if(pageSelect.options.length!==totalPages) {
      pageSelect.replaceChildren(...Array.from({length:totalPages},(_,i)=>new Option(t(`第 ${i+1} / ${totalPages} 页`,`Page ${i+1} / ${totalPages}`),String(i+1))));
    }
    pageSelect.value=String(page);
    more.textContent=expanded?t('分页浏览','Paginate'):t('展开全部','Show all');
    more.setAttribute('aria-expanded',String(expanded));
    clear.hidden=author==='all'&&topic.value==='all'&&year.value==='all'&&!joint.checked&&!words.length;
    $('#results-count').textContent=size===0?t('0 篇','0 papers'):t(`第 ${start+1}–${start+shown.size} 篇，共 ${size} 篇`,`${start+1}–${start+shown.size} of ${size}`);
  }
  function updateFilters(){
    page=1;
    expanded=false;
    showPapers();
    remember();
  }
  function navigatePage(value,full=false) {
    page=value;
    expanded=full;
    showPapers();
    remember();
    $('#results').focus({preventScroll:true});
    $('#publications').scrollIntoView({block:'start'});
  }
  restore(url);
  showPapers();
  filters.forEach(button=>button.addEventListener('click',()=>{ author=button.dataset.author; updateFilters(); }));
  for(const control of [year,topic,joint])control.addEventListener('change',updateFilters);
  query.addEventListener('input',updateFilters);
  clear.addEventListener('click',()=>{restore(new URLSearchParams());updateFilters();query.focus({preventScroll:true});});
  previous.addEventListener('click',()=>navigatePage(page-1));
  next.addEventListener('click',()=>navigatePage(page+1));
  pageSelect.addEventListener('change',()=>navigatePage(+pageSelect.value));
  more.addEventListener('click',()=>navigatePage(1,!expanded));
  window.addEventListener('popstate',()=>{
    if(location.protocol!=='file:') {restore(new URLSearchParams(location.search));showPapers();}
  });
  const openDialog=id=>{
    const dialog = document.getElementById(id);
    dialog.showModal(); dialog.scrollTop=0;
  };
  all('[data-topic]').forEach(b=>b.addEventListener('click',()=>openDialog('about-'+b.dataset.topic)));
  all('[data-open]').forEach(b=>b.addEventListener('click',()=>openDialog(b.dataset.open)));
  all('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
  all('dialog').forEach(dialog=>dialog.addEventListener('click',e=>{
    if(e.target!==dialog) return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) dialog.close();
  }));

  all('[data-papers],[data-author-link]').forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    a.closest('dialog')?.close();
    const p=new URLSearchParams();
    if(a.dataset.authorLink) p.set('author',a.dataset.authorLink);
    if(a.dataset.papers) p.set('topic',a.dataset.papers);
    if(location.protocol!=='file:') {
      try { history.pushState(null,'','?'+p.toString()+'#publications'); } catch {}
    }
    restore(p);showPapers();
    filters.find(b=>b.dataset.author===author).focus({preventScroll:true});
    $('#publications').scrollIntoView({block:'start'});
  }));
  let timer;
  function notification(message) {
    const toast=$('.toast'); toast.textContent=message;
    toast.classList.add('visible');clearTimeout(timer);
    timer=setTimeout(()=>toast.classList.remove('visible'),2300);
  }
  async function copyText(text,success) {
    try {
      await navigator.clipboard.writeText(text); notification(success);
    } catch {
      const field=$('#manual textarea');
      field.value=text; openDialog('manual'); field.focus(); field.select();
    }
  }
  all('[data-copy]').forEach(b=>b.addEventListener('click',()=>{
    if(b.dataset.copy==='email'){
      copyText(b.dataset.email,t('邮箱已复制','Email address copied'));
      return;
    }
    const p=b.closest('.paper');
    const [authors,title,journal]=['.by','h3','.journal'].map(q=>p.querySelector(q).textContent.trim());
    copyText(`${authors}. ${title}. ${journal}. https://doi.org/${p.dataset.doi}`, t('引文已复制','Citation copied'));
  }));

  const energy=$('#energy'), width=$('#width');
  for(const slider of [energy,width]){
    if(url.has(slider.id) && Number.isFinite(Number(url.get(slider.id)))) slider.value = url.get(slider.id);
    slider.addEventListener('input',drawModel);
  }
  function drawModel() {
    const E=Number(energy.value), a=Number(width.value);
    const T=transmission(E,a);
    const x=v=>29+168.5*v, y=v=>116-105*v;
    const trace=[];
    for(let i=0;i<=500;i++){
      const e=i/250;
      trace.push((i?'L':'M')+x(e).toFixed(2)+' '+y(transmission(e,a)).toFixed(3));
    }
    $('#trace').setAttribute('d',trace.join(' '));
    $('#point').setAttribute('cx',x(E)); $('#point').setAttribute('cy',y(T));
    $('#line').setAttribute('d',`M${x(E)} 116V${y(T)}`);
    $('#transmission').value=(T<.0001 ? (100*T).toExponential(2) : (100*T).toFixed(2))+'%';
    $('#energy-output').value=E.toFixed(2)+' eV';
    $('#width-output').value=a.toFixed(2)+' nm';
    energy.setAttribute('aria-valuetext',$('#energy-output').value);
    width.setAttribute('aria-valuetext',$('#width-output').value);
  }
  $('#reset-lab').addEventListener('click',()=>{energy.value=width.value=.5;drawModel()});
  drawModel(); trackSection();
  langLinks.forEach(link=>{
    const target = link.getAttribute('href');
    const update=()=>{
      const p=selections();
      if(+energy.value!==.5)p.set('energy',energy.value);
      if(+width.value!==.5)p.set('width',width.value);
      link.setAttribute('href',target+(p.toString()?'?'+p:'')+(current==='home'?'':'#'+current));
    };
    link.addEventListener('pointerdown',update);
    link.addEventListener('click',e=>{
      if(link.hasAttribute('aria-current'))e.preventDefault();
      else update();
    });
  });
})();
