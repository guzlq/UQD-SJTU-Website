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
  const langLinks = all('.lang');
  const url = new URLSearchParams(location.search);
  let languageParams = () => new URLSearchParams();
  let augmentLanguageParams = () => {};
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
  function trackHeader() {
    mast.classList.toggle('solid', document.body.dataset.page !== 'home' || window.scrollY > 24);
  }
  addEventListener('scroll', trackHeader, {passive:true});
  addEventListener('resize', () => { if(innerWidth > 1000) setMenu(false); });
  trackHeader();

  if ($('#query')) {
  const papers=all('.paper'), filters=all('[data-author]'), query=$('#query');
  const topic=$('#topic-filter'),year=$('#year-filter'),joint=$('#joint');
  const previous=$('#previous-page'),next=$('#next-page'),pageSelect=$('#choose-page');
  const more=$('.show-all'),clear=$('#clear'),pager=$('.paper-pager');
  const perPage=6;
  const aliases=new Map([
    ['all',''],
    ['feng-he','何峰 Feng He'],
    ['yang-li','李洋 Yang Li'],
    ['pei-lun-he','何沛伦 Pei-Lun He'],
    ...filters.map(b=>[b.dataset.author,b.dataset.alias || '']),
  ]);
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
    if(joint) joint.checked=params.get('joint')==='1';
    page=Math.max(1,parseInt(params.get('page'),10)||1);
  }
  function selections() {
    const params=new URLSearchParams();
    if(author!=='all') params.set('author',author);
    if(topic.value!=='all') params.set('topic',topic.value);
    if(year.value!=='all') params.set('year',year.value);
    if(joint && joint.checked) params.set('joint','1');
    if(query.value.trim()) params.set('q',query.value.trim());
    if(expanded) params.set('list','full');
    else if(page>1) params.set('page',page);
    return params;
  }
  languageParams = selections;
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
      (!(joint && joint.checked) || p.authors.length>=2) &&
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
    clear.hidden=author==='all'&&topic.value==='all'&&year.value==='all'&&!(joint && joint.checked)&&!words.length;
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
  for(const control of [year,topic,joint].filter(Boolean))control.addEventListener('change',updateFilters);
  query.addEventListener('input',updateFilters);
  clear.addEventListener('click',()=>{restore(new URLSearchParams());updateFilters();query.focus({preventScroll:true});});
  previous.addEventListener('click',()=>navigatePage(page-1));
  next.addEventListener('click',()=>navigatePage(page+1));
  pageSelect.addEventListener('change',()=>navigatePage(+pageSelect.value));
  more.addEventListener('click',()=>navigatePage(1,!expanded));
  window.addEventListener('popstate',()=>{
    if(location.protocol!=='file:') {restore(new URLSearchParams(location.search));showPapers();}
  });
  }
  const openDialog=id=>{
    const dialog = document.getElementById(id);
    dialog.showModal(); dialog.scrollTop=0;
  };
  all('[data-topic]').forEach(b=>b.addEventListener('click',()=>openDialog('about-'+b.dataset.topic)));
  all('[data-open]').forEach(b=>b.addEventListener('click',()=>openDialog(b.dataset.open)));
  const memberPreview = $('#member-preview');
  if (memberPreview) {
    const previewImg = $('#preview-img');
    const previewName = $('#preview-name');
    const previewEn = $('#preview-en');
    const previewRole = $('#preview-role');
    all('[data-preview-src]').forEach(b => b.addEventListener('click', () => {
      const badge = b.closest('.member-card')?.querySelector('.member-badge');
      previewImg.src = b.dataset.previewSrc;
      previewImg.alt = b.dataset.previewName || '';
      previewName.textContent = b.dataset.previewName || '';
      previewEn.textContent = b.dataset.previewEn || '';
      previewRole.textContent = b.dataset.previewRole || '';
      previewRole.className = badge ? badge.className : 'member-badge';
      memberPreview.showModal();
    }));
  }
  const figurePreview = $('#figure-preview');
  if (figurePreview) {
    const figImg = $('#fig-preview-img');
    const figTitle = $('#fig-preview-title');
    const figCredit = $('#fig-preview-credit');
    const figSource = $('#fig-preview-source');
    all('[data-fig-src]').forEach(b => b.addEventListener('click', () => {
      figImg.src = b.dataset.figSrc;
      figImg.alt = b.dataset.figTitle || '';
      figTitle.textContent = b.dataset.figTitle || '';
      figCredit.textContent = b.dataset.figCredit || '';
      figSource.href = b.dataset.figSource || '#';
      figurePreview.showModal();
    }));
  }
  all('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
  all('dialog').forEach(dialog=>dialog.addEventListener('click',e=>{
    if(e.target!==dialog) return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) dialog.close();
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
  if(energy && width) {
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
  drawModel();
  augmentLanguageParams = p => {
    if(+energy.value!==.5)p.set('energy',energy.value);
    if(+width.value!==.5)p.set('width',width.value);
  };
  }

  // Interactive lab tabs + Wave-packet & Strong-field barrier demos
  const labTabs = all('.lab-tabs [role="tab"]');
  if (labTabs.length) {
    let wpRaf = 0;
    const stopWp = () => {
      if (wpRaf) { cancelAnimationFrame(wpRaf); wpRaf = 0; }
      const btn = $('#wp-play');
      if (btn) btn.textContent = t('播放演化', 'Play evolution');
    };
    labTabs.forEach(tab => tab.addEventListener('click', () => {
      stopWp();
      labTabs.forEach(tb => {
        const active = tb === tab;
        tb.setAttribute('aria-selected', String(active));
        const panel = document.getElementById(tb.getAttribute('aria-controls'));
        if (panel) panel.hidden = !active;
      });
    }));

    // Lab 02: 1D infinite square well two-state wave packet
    const wpN2 = $('#wp-n2'), wpTime = $('#wp-time');
    if (wpN2 && wpTime) {
      function drawWavePacket() {
        const n2 = Number(wpN2.value), phi = Number(wpTime.value);
        const N = 220;
        const pts = [];
        let sumX = 0, sumP = 0;
        for (let i = 0; i <= N; i++) {
          const u = i / N;
          const p1 = Math.SQRT2 * Math.sin(Math.PI * u);
          const p2 = Math.SQRT2 * Math.sin(n2 * Math.PI * u);
          const prob = 0.5 * (p1 * p1 + p2 * p2 + 2 * p1 * p2 * Math.cos(phi));
          sumX += u * prob;
          sumP += prob;
          const sx = 29 + 337 * u;
          const sy = 116 - Math.min(prob, 4.2) * 23.5;
          pts.push([sx, sy]);
        }
        const dLine = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
        $('#wp-trace').setAttribute('d', dLine);
        $('#wp-fill').setAttribute('d', `${dLine} L366 116 L29 116 Z`);
        const meanU = sumP > 0 ? sumX / sumP : 0.5;
        const meanX = (29 + 337 * meanU).toFixed(2);
        $('#wp-mean').setAttribute('x1', meanX);
        $('#wp-mean').setAttribute('x2', meanX);
        $('#wp-mean-dot').setAttribute('cx', meanX);
        $('#wp-expect').value = meanU.toFixed(2);
        $('#wp-n2-output').innerHTML = `<math><msub><mi>n</mi><mn>2</mn></msub><mo>=</mo><mn>${n2}</mn></math>`;
        $('#wp-states').innerHTML = `<math><msub><mi>n</mi><mn>1</mn></msub><mo>=</mo><mn>1</mn><mo>,</mo><mspace width="0.3em"/><msub><mi>n</mi><mn>2</mn></msub><mo>=</mo><mn>${n2}</mn></math>`;
        $('#wp-time-output').innerHTML = `<math><mn>${(phi / Math.PI).toFixed(2)}</mn><mspace width="0.16em"/><mi>π</mi></math>`;
      }
      wpN2.addEventListener('input', drawWavePacket);
      wpTime.addEventListener('input', () => { stopWp(); drawWavePacket(); });
      $('#wp-play').addEventListener('click', () => {
        if (wpRaf) { stopWp(); return; }
        $('#wp-play').textContent = t('暂停演化', 'Pause');
        let last = performance.now();
        const step = now => {
          const dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          const next = (Number(wpTime.value) + dt * 2.1) % (2 * Math.PI);
          wpTime.value = next.toFixed(2);
          drawWavePacket();
          wpRaf = requestAnimationFrame(step);
        };
        wpRaf = requestAnimationFrame(step);
      });
      $('#wp-reset').addEventListener('click', () => {
        stopWp(); wpN2.value = 2; wpTime.value = 0; drawWavePacket();
      });
      drawWavePacket();
    }

    // Lab 03: Strong-field Coulomb barrier suppression & Keldysh parameter
    const sfField = $('#sf-field'), sfIp = $('#sf-ip');
    if (sfField && sfIp) {
      function drawStrongField() {
        const F = Number(sfField.value); // a.u.
        const IpEv = Number(sfIp.value);
        const Ip = IpEv / 27.2114;       // a.u.
        const omega = 0.05695;           // 800 nm in a.u.
        const gamma = omega * Math.sqrt(2 * Ip) / F;
        const Fobi = (Ip * Ip) / 4;
        const intensity = 3.5094e2 * F * F; // in 10^14 W/cm^2
        const aSoft = 1.25;
        // Map x in [-10, 22] a.u. -> [29, 366], V in [-1.35, 0.35] a.u. -> [116, 14]
        const mapX = x => 29 + ((x + 10) / 32) * 337;
        const mapY = v => 36 - v * 62;
        const clampY = y => Math.max(12, Math.min(116, y));
        const N = 260;
        const pts = [];
        const barrierPts = [];
        const ipY = clampY(mapY(-Ip));
        for (let i = 0; i <= N; i++) {
          const x = -10 + (32 * i) / N;
          const V = -1 / Math.sqrt(x * x + aSoft * aSoft) - F * x;
          const sx = mapX(x);
          const sy = clampY(mapY(V));
          pts.push([sx, sy]);
          if (x > 0 && V > -Ip) {
            barrierPts.push([sx, sy]);
          }
        }
        $('#sf-trace').setAttribute('d', pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' '));
        $('#sf-ip-line').setAttribute('y1', ipY.toFixed(2));
        $('#sf-ip-line').setAttribute('y2', ipY.toFixed(2));
        $('#sf-ip-label').setAttribute('y', (ipY - 5).toFixed(2));
        if (barrierPts.length > 2) {
          const firstX = barrierPts[0][0].toFixed(2);
          const lastX = barrierPts[barrierPts.length - 1][0].toFixed(2);
          const topD = barrierPts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
          $('#sf-barrier').setAttribute('d', `${topD} L${lastX} ${ipY.toFixed(2)} L${firstX} ${ipY.toFixed(2)} Z`);
        } else {
          $('#sf-barrier').setAttribute('d', '');
        }
        $('#sf-gamma').value = gamma.toFixed(2);
        $('#sf-field-output').value = `${F.toFixed(3)} a.u.`;
        $('#sf-ip-output').value = `${IpEv.toFixed(1)} eV`;
        $('#sf-intensity').innerHTML = t(
          `峰值光强 <math><mi>I</mi><mo>≈</mo><mn>${intensity.toFixed(2)}</mn><mo>×</mo><msup><mn>10</mn><mn>14</mn></msup><mspace width="0.25em"/><msup><mtext>W/cm</mtext><mn>2</mn></msup></math>`,
          `Peak intensity <math><mi>I</mi><mo>≈</mo><mn>${intensity.toFixed(2)}</mn><mo>×</mo><msup><mn>10</mn><mn>14</mn></msup><mspace width="0.25em"/><msup><mtext>W/cm</mtext><mn>2</mn></msup></math>`
        );
        const regimeHtml = F >= Fobi
          ? t('过垒电离 (OBI)', 'Over-the-barrier')
          : (gamma <= 1
            ? t('隧穿电离 (<math><mi>γ</mi><mo>≤</mo><mn>1</mn></math>)', 'Tunneling (<math><mi>γ</mi><mo>≤</mo><mn>1</mn></math>)')
            : t('多光子电离 (<math><mi>γ</mi><mo>&gt;</mo><mn>1</mn></math>)', 'Multiphoton (<math><mi>γ</mi><mo>&gt;</mo><mn>1</mn></math>)'));
        $('#sf-regime').innerHTML = regimeHtml;
      }
      sfField.addEventListener('input', drawStrongField);
      sfIp.addEventListener('input', drawStrongField);
      $('#sf-reset').addEventListener('click', () => {
        sfField.value = 0.065; sfIp.value = 15.8; drawStrongField();
      });
      drawStrongField();
    }
  }
  langLinks.forEach(link=>{
    const target=link.getAttribute('href');
    const update=()=>{
      const p=languageParams();
      augmentLanguageParams(p);
      link.setAttribute('href', target+(p.toString()?'?'+p:''));
    };
    link.addEventListener('pointerdown',update);
    link.addEventListener('click',e=>{
      if(link.hasAttribute('aria-current'))e.preventDefault();
      else update();
    });
  });

  // Homepage 2D TDSE wave-packet animation pause/play toggle
  const animImg = $('#hero-anim-img');
  if (animImg) {
    const freezeCanvas = $('#hero-anim-freeze');
    const toggleBtn = $('#hero-sim-toggle');
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let paused = false;

    function captureFreeze() {
      if (!freezeCanvas || !animImg.naturalWidth) return;
      freezeCanvas.width = animImg.naturalWidth;
      freezeCanvas.height = animImg.naturalHeight;
      const ctx = freezeCanvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, freezeCanvas.width, freezeCanvas.height);
        ctx.drawImage(animImg, 0, 0);
      }
    }

    function setPaused(next) {
      paused = next;
      if (paused) {
        captureFreeze();
        animImg.hidden = true;
        if (freezeCanvas) freezeCanvas.hidden = false;
      } else {
        if (freezeCanvas) freezeCanvas.hidden = true;
        animImg.hidden = false;
      }
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-pressed', String(paused));
        toggleBtn.setAttribute('aria-label', paused ? t('播放二维 TDSE 动画', 'Play 2D TDSE animation') : t('暂停二维 TDSE 动画', 'Pause 2D TDSE animation'));
      }
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => setPaused(!paused));
    }

    if (reducedMotion) {
      if (animImg.complete) setPaused(true);
      else animImg.addEventListener('load', () => setPaused(true), { once: true });
    }
  }
})();
