(() => {
  const style = document.createElement('style');
  style.textContent = `
    .ux-lab{--ink:#20201e;--sun:#ffda45;--sea:#94e5c7;color:var(--ink);background:var(--paper);padding:clamp(14px,4vw,30px);border-radius:18px;font-size:15px;line-height:1.65;container-type:inline-size;text-align:left;letter-spacing:normal}
    .ux-lab *{box-sizing:border-box}
    .ux-lab b{font-weight:750}
    .ux-lab svg{display:block;max-width:100%;height:auto}
    .ux-lab button{border:1.8px solid var(--ink);border-radius:12px;min-height:44px;background:white;padding:8px 13px;font-size:14px;line-height:1.5;font-weight:700;cursor:pointer;color:var(--ink)}
    .ux-lab button:focus-visible,.ux-lab input:focus-visible{outline:3px solid #1f47d6;outline-offset:4px}
    .ux-lab button[aria-pressed=true],.ux-lab button.ux-go{background:var(--ink);color:white}
    .ux-lab button.ux-go[aria-disabled=true]{cursor:progress;background:#585658}
    .ux-lab button:active{transform:translateY(1px)}
    .ux-lab [hidden]{display:none}
    .ux-brand,.ux-row,.ux-choice{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    .ux-brand{font-size:14px;font-weight:700;gap:7px;line-height:1.25;margin-bottom:18px}
    .ux-brand span{display:inline-block;font-size:13px;font-weight:600;border-left:1px solid currentColor;padding-left:10px;margin-left:3px}
    .ux-choice{justify-content:center;gap:8px}
    .ux-choice button{border-radius:30px;min-width:72px}
    .ux-note{font-size:14px;margin:17px 0 0;line-height:1.65}
    .ux-sheet{background:#fff;border:2px solid var(--ink);box-shadow:3px 4px var(--ink);padding:clamp(13px,4cqw,24px);border-radius:15px;margin:16px auto 6px;max-width:500px}
    .ux-quote{display:flex;gap:14px;align-items:center;justify-content:center;margin:18px auto}
    .ux-quote b,.ux-title{font-size:clamp(17px,4cqw,21px);line-height:1.5}
    .ux-quote svg{width:clamp(64px,20cqw,94px);flex-shrink:0}
    .ux-road{display:grid;grid-template-columns:repeat(4,1fr);gap:15px}
    .ux-stop{display:flex;flex-direction:column;align-items:center;background:white;text-align:center;font-size:14px;gap:4px;position:relative;padding:12px 4px;border-radius:12px;border:1.8px solid var(--ink);box-shadow:2px 2px var(--ink)}
    .ux-stop:nth-child(2){background:var(--sun)}.ux-stop:last-child{background:var(--sea)}
    .ux-stop:not(:last-child)::after{content:"";position:absolute;width:11px;height:6px;background:var(--ink);clip-path:polygon(0 35%,55% 35%,55% 0,100% 50%,55% 100%,55% 65%,0 65%);left:calc(100% + 4px);top:50%}
    .ux-stop span{font-size:12px;letter-spacing:1px;font-weight:600}
    .ux-path{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px;font-weight:700;text-align:center}
    .ux-path button{background:none;text-decoration:underline;text-underline-offset:4px;border:none;padding:7px;font-size:15px}
    .ux-doors{display:grid;gap:9px;grid-template-columns:repeat(3,1fr);position:relative;margin-top:30px}
    .ux-doors:before,.ux-doors:after{content:"";position:absolute;left:50%;top:-30px;height:30px;border-left:1.8px solid var(--ink)}
    .ux-doors:after{border:1.8px solid var(--ink);border-bottom:none;top:-15px;height:15px;left:16%;right:16%;border-radius:8px 8px 0 0}
    .ux-lab .ux-doors button{padding:9px 3px;font-weight:700;background:#f9dcff}
    .ux-lab .ux-doors button:first-child{background:var(--sun)}
    .ux-lab .ux-doors button:last-child{background:var(--sea)}
    .ux-ticket{padding:18px 0 0;text-align:center;margin:10px 0 0;border-top:2px dashed var(--ink)}
    .ux-ticket b{font-size:22px}
    .ux-inline{display:flex;justify-content:center;gap:18px;align-items:center;flex-wrap:wrap}
    .ux-book{width:110px;transform:rotate(-5deg);flex-shrink:0}
    .ux-lab button.ux-collect{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:14px;box-shadow:2px 2px var(--ink);background:var(--sun)}
    .ux-lab button.ux-collect.ux-saved{background:var(--sea)}
    .ux-collect.ux-saved path{fill:var(--ink)}
    .ux-pocket{padding-top:15px;margin-top:20px;border-top:1.5px dashed var(--ink);text-align:center;font-size:14px}
    .ux-row .ux-state{flex:1;min-width:120px}
    .ux-state b{display:block;font-size:17px;margin-bottom:4px}
    .ux-row .ux-symbol{--book-size:54px;--turn:.9s;flex-shrink:0;display:grid;place-items:center;width:62px;height:62px;background:var(--sun);border:2px solid var(--ink);border-radius:50%}
    .ux-lab button.ux-wide{width:100%;margin-top:18px}
    .ux-scale{width:100%;display:flex;align-items:center;gap:14px;font-size:14px;font-weight:650;margin:5px 0}
    .ux-scale input{display:block;min-width:0;flex:1;min-height:44px;margin:0;accent-color:#20201e;cursor:ew-resize}
    .ux-details{display:flex;align-items:center;justify-content:space-between;gap:7px;margin-top:8px;font-variant-numeric:tabular-nums;flex-wrap:wrap}
    .ux-details span{font-weight:700;background:var(--sun);padding:3px 10px;border-radius:6px}
    .ux-precision{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:15px}
    .ux-lab .ux-precision button{padding:7px 3px;font-size:13px}
    .ux-lab .ux-precision button:disabled{opacity:.6;cursor:default}
    @container(max-width:460px){.ux-precision{grid-template-columns:repeat(2,minmax(0,1fr))}}
    .ux-scene{display:flex;align-items:center;gap:10px;margin-top:16px}
    .ux-scene div{flex:1;border-radius:15px 15px 15px 0;padding:12px 16px;border:1.8px solid var(--ink);background:white;font-weight:600}
    .ux-scene svg{width:68px;flex-shrink:0}
    .ux-reel{display:flex;align-items:center;justify-content:space-between;gap:6px;position:relative;margin-top:10px}
    .ux-reel:before{content:"";position:absolute;top:50%;inset-inline:2px;border-top:2px dashed currentColor}
    .ux-reel button{position:relative;min-width:44px;border-radius:10px;font-variant-numeric:tabular-nums;font-size:13px;padding:6px 12px}
    .ux-reel button[aria-pressed=true]{background:var(--sun);color:var(--ink);box-shadow:2px 2px var(--ink)}
    .ux-record{display:grid;grid-template-columns:58px auto;align-items:start;gap:8px;font-size:14px}
    .ux-record b{border-radius:6px;padding:1px 0;background:var(--sea);text-align:center}
    .ux-record+.ux-record{margin-top:12px}
    .ux-record+.ux-record b{background:#fdd0b7}
    @container(max-width:400px){
      .ux-row:has(.ux-state){min-height:5.5em}
      .ux-quote{gap:8px}
      .ux-choice button,.ux-reel button{padding:6px 9px;min-width:0;font-size:13px}
      .ux-choice{gap:5px}
      .ux-road{grid-template-columns:1fr;gap:11px}
      .ux-stop{padding:6px 12px;flex-direction:row;gap:10px;text-align:left}
      .ux-stop:not(:last-child)::after{top:calc(100% + 5px);left:50%;transform:rotate(90deg)}
      .ux-doors{gap:6px}
      .ux-lab .ux-doors button{font-size:13px}
      .ux-book{width:82px}
      .ux-inline{gap:12px}
      .ux-path{font-size:14px;gap:1px}
      .ux-path button{font-size:14px;padding:4px}
      .ux-scene svg{width:52px}
      .ux-scene div{padding:9px 12px}
    }
    @media(hover:hover){.ux-lab button:hover{box-shadow:2px 2px var(--ink)}}
  `;
  document.head.appendChild(style);

  const art = (w,h,body,cls='') => `<svg aria-hidden="true" focusable="false" class="${cls}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" stroke="#20201e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none">${body}</svg>`;
  const acorn = art(28,29,`<g transform="rotate(16 14 15)" stroke-width="1.9"><path d="M13 6q0-3 3-4"/><path d="M5 12q-1 11 9 14 10-3 9-14" fill="#ffc442"/><path d="M3 14q-1-9 11-9t11 9z" fill="#ff8763"/><path d="M10 18v1m8-1v1m-5 1q1 1 2 0"/></g>`);
  const reader = art(88,86,`<path d="M8 77q12-21 36-20t35 20z" fill="#7bb5ff"/><path d="M12 40q0-30 31-30t32 33q14 5 1 16Q70 73 43 73T12 59Q-1 50 12 40z" fill="#ffdfb5"/><path d="M12 45Q-1 14 24 9T56 7Q83 9 75 46L55 25q-6 9-22 10l5-9Q29 39 12 45" fill="#282831"/><path d="M34 57q9 10 18 0M31 43v5m25-5v5" stroke-width="3.7"/><path d="M20 50h5m37 0h5" stroke-width="5" stroke="#ff956d"/>`);
  const icons = {
    home:'<path d="M5 19 23 4l18 15v20H5z" fill="#ffb87d"/><path d="M18 39V24h10v15M3 19 23 3l20 16"/>',
    library:'<path d="M3 15 23 4l20 11v2H3zM4 35h38v5H4z" fill="#ff9b80"/><path d="M9 18v17m6 0V18m5 0v17m6 0V18m5 0v17m6 0V18"/>',
    moon:'<path d="M27 3A19 19 0 1 0 41 30Q18 34 27 3z" fill="#ffda45"/><path d="m37 5 2 5 4 2-4 2-2 5-2-5-5-2 5-2z" fill="#fc9f83"/>',
    search:'<circle cx="18" cy="18" r="14" fill="white"/><path d="M10 17q1-7 8-8"/><path d="M30 26l12 12-5 5-12-12z" fill="#66c7f1"/>',
    pin:'<path d="M23 43Q7 25 7 19a16 16 0 0 1 32 0q0 7-16 24" fill="#ff866a"/><circle cx="23" cy="19" r="6" fill="white"/>',
    screen:'<rect x="3" y="5" width="40" height="29" rx="3" fill="white"/><path d="M23 34v7m-9 0h18M12 14h22M12 20h12"/>',
    date:'<rect x="4" y="8" width="38" height="33" rx="5" fill="white"/><path d="M6 18h34M14 4v8m18-8v8M13 26h2m7 0h2m7 0h2m-20 7h2m7 0h2"/>',
    stairs:'<path d="M4 39V29h11V19h10V9h12V4M8 18 21 5H10m11 0v10M4 39h38"/>',
    play:'<circle cx="23" cy="23" r="20" fill="white"/><path d="M18 14v18l14-9Z" fill="#20201e"/>',
    book:'<path d="M3 8q9-4 20 3 10-7 20-3v30q-9-4-20 3-10-7-20-3z" fill="white"/><path d="M23 11v30M8 15l9 2M8 22l9 2M8 29l9 2"/>',
    tick:'<path d="m9 22 10 10 17-19" stroke-width="5"/>',
    time:'<circle cx="23" cy="23" r="17" fill="white"/><path d="M23 12v12l10 3"/>',
    offline:'<path d="M6 16q17-14 34 0M12 23q11-9 22 0M18 30q5-4 10 0M23 37h.1M7 6l31 34" stroke-width="4"/>',
    unknown:'<path d="M13 15c0-13 20-13 20-1q0 6-6 9t-4 5M23 36v1" stroke-width="4"/>'
  };
  const icon = key => art(46,46,icons[key]);
  const cover = art(112,144,`
    <path d="M6 4h98v130H6z" fill="#ffde55"/><path d="M6 134h98l4 6H10z" fill="#fffaf0"/><path d="M16 4v130"/>
    <path d="M24 69l-2-12 11 2 2-12 10 10 5-13 11 12 8-7 3 12 9-1-1 11" fill="#ff735c"/>
    <path d="M27 120q-9-47 12-60 26-14 42 9 24 9 7 25-11 10-36 1l9 25" fill="#51cfa0"/>
    <path d="M71 74v3M59 71v3M84 84h2m-9 0h1M47 83q5 9 20 7"/>
    <path d="M28 94h6m-4-10h4m-4 21h7" stroke="#127252" stroke-width="4"/>
    <path d="M79 29q8 0 10-9 0 8 8 9-7 2-8 10-2-8-10-10" fill="white"/>
    <path d="M29 20h35M29 28h26" stroke-width="5"/>
  `,'ux-book');
  const lab = (name, color, content) => `<div class="ux-lab" style="--paper:${color}"><div class="ux-brand">${acorn}橡果图书馆<span>${name}</span></div>${content}</div>`;
  const btn = (word,attr='') => `<button type="button" ${attr}>${word}</button>`;
  const choice = (labels,cls='ux-choice') => `<div class="${cls}">${labels.map((word,i)=>btn(word,`data-ux-pick="${i}" aria-pressed="${i===0}"`)).join('')}</div>`;
  const choose = (root,show) => {
    const picks = root.querySelectorAll('[data-ux-pick]');
    picks.forEach((button,i) => button.addEventListener('click', () => {
      picks.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
      show(i);
    }));
    show(0);
  };
  const status = '<div class="ux-note" role="status"></div>';
  const wcag = (name,slug) => ['W3C · '+name, 'https://www.w3.org/WAI/WCAG22/Understanding/'+slug+'.html'];

  window.book.ux = [
    {
      title:'从一个愿望画出任务流程',
      intro:'小满明天要介绍恐龙。图书馆网站上有个很漂亮的「预约」按钮，可他今天就得读到书。我们用六个小实验，看看怎样帮他把事情办成。',
      figure:lab('任务路线图','#fff1c7',`
        ${choice(['放学路上','已经到馆','晚上在家'])}
        <div class="ux-quote">${reader}<b></b></div>
        <div class="ux-road"></div>${status}`),
      caption:'换一个时间或地点，看黄色那一步变了什么。绿色格子写的是能看得见的结果。这是虚构的图书馆，所有操作都只在书里演示。',
      mount(root){
        const routes = [
          ['我五点才到，书还在吗？',[['home','放学出发'],['search','查库存和时间'],['date','预约自取'],['book','到馆拿到书']],'附近分馆六点关门，能把书留到五点半。这时，地点、截止时间和余量比封面大图更重要。'],
          ['我就在书架旁，去哪儿找？',[['library','来到大厅'],['pin','查楼层和架号'],['stairs','上二楼找书'],['book','翻到恐龙那页']],'读者已经到了。把「二楼 · A3 架」放在书名旁，胜过让他再填一次取书时间。'],
          ['图书馆关门了，还能读吗？',[['moon','在家查资料'],['screen','找可读电子版'],['play','打开试读'],['book','读到恐龙那页']],'纸书已经借不到了。假如电子版有授权，先标明可读范围，别让人一路点进去才发现没有那一页。']
        ];
        choose(root,i=>{
          const [goal,steps,why]=routes[i];
          root.querySelector('.ux-quote b').textContent=goal;
          root.querySelector('.ux-road').innerHTML=steps.map(([key,step],n)=>`<div class="ux-stop"><span>0${n+1}</span>${icon(key)}<b>${step}</b></div>`).join('');
          root.querySelector('.ux-note').textContent=why;
        });
      },
      sections:[
        ['把画面拉远一点','<strong>界面（UI）</strong>是小满能看见、能操作的部分，比如书的封面和下方按钮。<strong>交互</strong>是他做一步，系统回一步。<strong>体验（UE，也常写 UX）</strong>还包括点之前的担心、等待时的感受和离开屏幕后的结果。如果网页说预约成功，到了才发现分馆关门了，小满会怎么评价这次借书？'],
        ['把愿望写成一句话','先填四个空。<strong>谁，在什么情况下，想做什么，为了什么？</strong>「明天要上台的小满，放学路上想确认哪家分馆还能借到恐龙书，好在今晚准备讲稿。」这句话允许我们想出好几种办法。若只写「用户需要一个预约按钮」，就很容易漏掉电子版。问问真实读者上一次怎么找书、在哪儿放弃，才能知道这些猜测靠不靠谱。'],
        ['用动词画一条路','把「找书 → 查库存 → 选取书点 → 拿到书」写在纸条上，按顺序连起来。这叫<strong>任务流程</strong>。遇到「还有库存吗」这样的判断，分出有、没有两条路。没有库存，可以查其他分馆。若最早到书时间已晚于上台日期，就得换一本。每条分支最后都要有结果，或能回到上一步。'],
        ['再画一行，看看人在哪里发愁','给每一步添上「他在想什么、哪里卡住、谁能帮忙」，就有了一张简单的<strong>用户旅程图</strong>。比如小满在公交车上怕错过取书时间，网站可以显示截止时间，馆员还得真的把书留到那一刻。把猜测画上问号，观察后再擦掉。最后检查两个结果，网页上能否独立查到地点和时间，现实里能否按时取到书。']
      ],
      task:'换成「想让外婆听到自己录的故事」。画四个动作，在「外婆没有安装这个应用」处分一条支路。最后一格写下能证明外婆听到了的事。',
      quiz:{q:'小满觉得周六来取书太晚。下一步最值得问什么？',options:['预约按钮换成什么颜色？','你最晚什么时候要用书里的内容？','把周六排到第一位会好吗？'],answer:1,why:'先问清时间和用途。今晚就要查资料和下周才要带实物到学校，适合的办法可能完全不同。'},
      sources:[['GOV.UK · 了解用户和需求','https://www.gov.uk/service-manual/user-research/start-by-learning-user-needs'],['GOV.UK · 绘制体验地图','https://www.gov.uk/service-manual/user-research/creating-an-experience-map']]
    },
    {
      title:'信息架构与导航',
      intro:'小满已经预约好了书，站在取书柜前却找不到取书码。柜门在眼前，钥匙藏在哪个菜单里？',
      figure:lab('找出取书码','#e9e1ff',`
        ${choice(['按部门分类','按读者任务分类'])}
        <div class="ux-sheet">
          <div class="ux-path" tabindex="-1"></div>
          <div class="ux-options"></div>
        </div>${status}`),
      caption:'先在第一棵菜单树里找出取书码，再换一种分法。点带下划线的路径可以退回上层。两棵树的深度相同。',
      mount(root) {
        const departments = {
          '文献部':{'资源检索':'输入书名查库存','分类目录':'按主题找书','文献推荐':'馆员推荐书单'},
          '服务部':{'借阅记录':'正在借阅 2 本','预约凭证':'code','预约历史':'过去取过的书'},
          '行政部':{'馆务公告':'周三闭馆','机构信息':'分馆地址','服务咨询':'服务台在一楼'}
        };
        const actions = {
          '找书':{'搜书名':'输入书名查库存','逛分类':'按主题找书','看推荐':'馆员推荐书单'},
          '去图书馆':{'看公告':'周三闭馆','查地址':'分馆地址','找人帮忙':'服务台在一楼'},
          '我的借阅':{'在借的书':'正在借阅 2 本','取书码':'code','已取的书':'过去取过的书'}
        };
        const path = root.querySelector('.ux-path'), options=root.querySelector('.ux-options');
        let tree, trail, count;
        function render(moveFocus=true){
          const node=trail.reduce((parent,key)=>parent[key],tree);
          path.innerHTML=['首页',...trail].map((name,i)=>i===trail.length?`<b aria-current="page">${name}</b>`:btn(name,`data-ux-level="${i}"`)).join('<span aria-hidden="true"> › </span>');
          const leaf=typeof node==='string', found=node==='code';
          options.innerHTML=leaf?`<div class="ux-ticket">${found?'《恐龙的一天》 · 取书码<br><b>3 6 2 8</b>':node}</div>`:
            `<div class="ux-doors">${Object.keys(node).map(key=>btn(key,'data-ux-branch')).join('')}</div>`;
          root.querySelector('.ux-note').textContent=`已选 ${count} 次。`+(found?'找到了！换个分法，看看第一次能不能猜对入口。':leaf?'这条路没有取书码。点上方路径回去，再试一个入口。':'你会点哪个入口？先猜一猜，里面会有什么。');
          if(moveFocus) path.focus({preventScroll:true});
        }
        root.querySelector('.ux-sheet').addEventListener('click',event=>{
          const button=event.target.closest('button');
          if(!button) return;
          if(button.hasAttribute('data-ux-level')) trail=trail.slice(0,Number(button.dataset.uxLevel));
          else {trail.push(button.textContent); count++}
          render();
        });
        choose(root,i=>{tree=i?actions:departments;trail=[];count=0;render(false)});
      },
      sections:[
        ['先给东西分家，再挂路牌','书放在哪一层、哪几本摆在一起、那一排叫什么，合起来就是<strong>信息架构</strong>。帮助人看见这些关系、在各处移动的菜单、链接和路标，叫<strong>导航</strong>。分馆按部门安排工作很方便，但来取书的人可能压根儿不知道哪一部管预约。先问「他会从哪个词开始找」。'],
        ['用纸片找出大家的分法','把「取书码、查地址、还书日期、续借」分别写在纸片上，请几位读者各自把相近的放一起，再给每堆起名。这叫<strong>卡片分类</strong>。记录有分歧的纸片。有人把码放进「我的借阅」，也有人放进「去图书馆」。可以让两处都通往同一张凭证，避免两份信息各改各的。'],
        ['路牌要能回答三个问题','<strong>我在哪儿？</strong>用标题和当前项标出位置。<strong>我还能去哪儿？</strong>用看得懂的动作词，知道书名的人可以直接搜索，想随便逛的人可以按主题找。<strong>我怎样回去？</strong>层级深时加一条「首页 › 我的借阅 › 取书码」。它叫面包屑，显示这页属于哪里。浏览器的返回键按来时的历史走，从搜索进来时，两条路就不同。'],
        ['藏起图标，单考文字','只给从没见过菜单的人看一棵文字树，请他们「把柜门打开」。这叫<strong>树测试</strong>。记下他们第一步去哪儿、在哪里折返、能不能找到终点。若大家第一次就走错，先检查分类和名字。若文字树里能找到，放回页面却看漏，再查字号、位置或图标。上面的实验会越玩越熟，比较两版时请换一批新读者，或调换顺序。']
      ],
      task:'把「个人中心、业务办理、其他」换成三个能预测内容的名字。只把名字给朋友看，让他猜「改取书时间」该去哪儿。把他犹豫时说的原话记下来。',
      quiz:{q:'从搜索结果直接打开一本书后，点面包屑里的「科普」通常去哪里？',options:['这本书所属的科普分类','刚才的搜索结果','上次打开的最后一页'],answer:0,why:'面包屑交代内容的归属。来时经过了哪一页，由浏览历史记录。'},
      sources:[['W3C · 面包屑和搜索','https://www.w3.org/WAI/tutorials/menus/multiple-ways/'],['Defra · 卡片分类与树测试','https://defradigital.blog.gov.uk/2022/07/27/user-research-techniques-for-content-designers/']]
    },
    {
      title:'让每次点击都有回音',
      intro:'在书店里，拿起一本书放进篮子，手变轻了，篮子变重了。隔着一块玻璃，我们怎么知道「加入书单」真的成功了？',
      figure:lab('操作与反馈','#d8f3e7',`
        <div class="ux-sheet">
          <div class="ux-inline">
            ${cover}
            <div><b class="ux-title">恐龙的一天</b><div>少儿科普 · 64 页</div>
              ${btn(art(21,24,'<path d="M3 3h15v18l-7.5-5L3 21Z" stroke-width="2"/>')+'<span>加入书单</span>','class="ux-collect"')}
            </div>
          </div>
          <div class="ux-pocket" role="status">我的书单还没有书</div>
        </div>${status}`),
      caption:'先猜一猜，点一下会发生什么？再按第二次，看看能不能回到原来的状态。这里的书单独立于本书收藏。',
      mount(root){
        const button=root.querySelector('.ux-collect'), note=root.querySelector('.ux-note');
        let saved=false;
        note.textContent='操作前 · 轮廓提示哪里可以按，动词说明按下会做什么。';
        button.addEventListener('click',()=>{
          saved=!saved;
          button.classList.toggle('ux-saved',saved);
          button.querySelector('span').textContent=saved?'移出书单':'加入书单';
          root.querySelector('.ux-pocket').textContent=saved?'✓ 已加入 · 我的书单 1 本《恐龙的一天》':'已移出 · 我的书单 0 本';
          note.textContent=saved?'操作后 · 书签变实心，书单增加一本。按钮的文字告诉你如何反悔。':'撤回后 · 图形、文字和数量一起恢复。再按一次也可以加回来。';
        });
      },
      sections:[
        ['让眼睛先知道，手才敢按','门把手可以握住，门板可以推。物体和使用者之间「能做什么」的关系叫<strong>可供性</strong>。把手的形状、「拉」字，都是告诉你怎么做的<strong>线索</strong>。屏幕看上去哪里都一样平，设计师就得用边框、文字、位置告诉你哪里能按。把普通标签也画成同样的按钮，人就得一个个试。'],
        ['按之前，先说清后果','把「确定」换成「加入书单」，可以提前消除一个疑问。一个空心书签有可能代表标记读到哪一页，也可能是收藏整本书。把图标和动作放在一起，初次来的读者更容易猜对。若一排有十本书，按钮就紧挨着对应的书，别让人猜它究竟管上面还是下面那本。'],
        ['把按下和办好分开','<strong>反馈</strong>是界面对行动的回应。按下时按钮轻轻下沉，意思是「收到」。等远处的电脑保存完，才说「已加入」。若要等一会儿，中间写「正在加入」，暂时挡住重复请求。列表里的数字和书页上的图标要一起更新，否则人会怀疑书去了哪儿。读屏软件也应能听到状态变化，焦点可以留在刚按过的地方。'],
        ['让一次小动作容易反悔','收藏这种随时能改的小事，每次弹窗追问都把阅读打断了。这里换成「移出书单」，再按就能恢复。若移除一本书会连同读书笔记永远删除，那就要提前说明损失，给人检查和取消的机会。检查设计时，遮住按钮旁边的说明，让朋友依次回答「能做什么、做成了吗、想改怎么办」。']
      ],
      task:'找一个只写「好的」的确认框。试着把它改成一个动词加一个对象，再写出这件事办好时会出现的提示。对照两段话，检查承诺和结果是否一致。',
      quiz:{q:'刚按下「提交预约」，图书馆还没回复，最合适的提示是什么？',options:['已预约，稍后核实','什么也不显示，等结果回来','正在提交预约，请稍候'],answer:2,why:'按下只说明发起了操作。「正在提交」说明当前进度，又给最终结果留出了位置。'},
      sources:[['Don Norman · 可供性与设计','https://jnd.org/affordances-and-design/'],['GOV.UK · 按钮与动作文案','https://design-system.service.gov.uk/components/button/'],['W3C · 按钮的行为与语义','https://www.w3.org/WAI/ARIA/apg/patterns/button/'],wcag('状态消息','status-messages')]
    },
    {
      title:'出错了，怎样走回来',
      intro:'小满刚约好时间，电梯门一关，手机没信号了。屏幕上只写着「出错了」。要是再按一次，会不会约两遍？',
      figure:lab('故障演习','#ffe4d9',`
        ${choice(['回信丢失','没有发出','名额已满'])}
        <div class="ux-sheet">
          <div style="margin-bottom:15px">《恐龙的一天》 · <b class="ux-hour">周五 17:00</b></div>
          <div class="ux-row">
            <div class="ux-symbol"></div>
            <div class="ux-state" role="status"></div>
          </div>
          ${btn('提交预约','class="ux-go ux-wide"')}
        </div>${status}`),
      caption:'挑一种故障，提交一次，再试着把书约到手。留意每种故障需要的下一步。这里的回信和等待时间都是模拟的。',
      mount(root,flip){
        const action=root.querySelector('.ux-go'), clock=root.querySelector('.ux-hour');
        const problems=[
          ['unknown','暂时查不到结果','网络已恢复，先查查预约记录。','查看预约记录','回信丢了，预约可能已经办好。先查记录，可以避免再约一次。'],
          ['offline','预约没有发出','刚才没连上网。现在网络已恢复，可以重试。','重新提交','系统确定请求没发出，保留选好的书和时间，重试就行。'],
          ['date','五点的名额已满','还有五点半的名额，来得及吗？','改选 17:30','同一个时间已经没名额了。先展示替代时段，等读者选好再提交。']
        ];
        let scenario,phase,timer;
        function draw(next,parts){
          phase=next;
          const [key,title,line,label,help]=parts;
          root.querySelector('.ux-symbol').innerHTML=next==='waiting'?flip:icon(key);
          root.querySelector('.ux-symbol').style.background=next==='done'?'var(--sea)':'var(--sun)';
          root.querySelector('.ux-state').innerHTML=`<b>${title}</b>${line}`;
          root.querySelector('.ux-note').textContent=help;
          action.setAttribute('aria-disabled',String(next==='waiting'));
          action.setAttribute('aria-busy',String(next==='waiting'));
          action.textContent=label;
        }
        function reset(i){
          clearTimeout(timer);
          scenario=i;
          clock.textContent='周五 17:00';
          draw('ready',['date','橡果图书馆 · 总馆','一楼自取柜，请核对取书时间。','提交预约','先核对，再提交。你选的故障会在这一步出现。']);
        }
        choose(root,reset);
        action.addEventListener('click',()=>{
          if(phase==='waiting')return;
          if(phase==='done')return reset(scenario);
          if(phase==='issue'&&scenario===2){
            clock.textContent='周五 17:30';
            return draw('changed',['date','已改选 17:30','新时间还没提交。','确认预约 17:30','修改选择和提交预约是两件事。先让读者核对新时间。']);
          }
          const first=phase==='ready', lookup=!first&&scenario===0;
          draw('waiting',['time',lookup?'正在查询记录':'正在提交预约','请稍候。',lookup?'查询中…':'提交中…','等待时，重复按下不会多交一份。']);
          timer=setTimeout(()=>{
            if(!root.isConnected)return;
            if(first) draw('issue',problems[scenario]);
            else draw('done',['tick',lookup?'查到已有预约':'预约成功','请到总馆一楼凭取书码 3628 取书。','再试一次',lookup?'查到了刚才那一笔。整条路只提交了一次预约。':'出错后，只重做了有问题的那一步。']);
          },750);
        });
        return ()=>clearTimeout(timer);
      },
      sections:[
        ['把一张图画成一串小漫画','画面在某一刻的样子叫<strong>状态</strong>。正常的一串可以画成「已选时段 → 正在提交 → 预约成功」。在箭头上写清谁做了什么，第一条是小满按按钮，第二条是图书馆发回成功消息。再问每根箭头，万一没走通怎么办？这就能画出等待太久、没连上网、最后一个名额被抢走等分支。'],
        ['空白也有三种意思','刚打开时段列表，白纸一张，是还在查、今天没位置，还是查询失败？还在查可以显示「正在查周五的时段」。查完确实没有，就写「周五已约满，看看周六」。查询失败时，给出「重新查询」。若把三种情况都画成空盒子，就可能让人把网络毛病当成没有名额。'],
        ['先判断事情走到了哪一步','想象寄出去一封信。信还在手里，重寄就行。信已投进邮筒，却没收到回信，这时应该先查结果。若只是在屏幕上把按钮变灰，刷新之后仍可能重复提交。真正的系统还可以给同一份申请一个编号，让接收方认出重送的信，只办一次。'],
        ['给出具体又能做到的补救','错误提示里写清<strong>哪里没办成、哪些东西还在、现在能怎么做</strong>。如「五点的名额已满。书已选好，请换个时间」。把提示放在时间选项旁，保留原来的书名和分馆。能提前发现的问题更好办，已知约满的选项先标出原因，别让人填完整张表才被挡回来。']
      ],
      task:'画四格「上传作业」小漫画。分别演一遍文件太大和交上去后没收到回信。哪种可以直接换文件？哪种应该先看提交记录？',
      quiz:{q:'列表请求失败，哪句提示会让读者做出错误决定？',options:['暂时查不到时段，重新查询','这周所有时段已满','连接中断，请联网后重试'],answer:1,why:'请求失败时，我们并不知道还有没有空位。把未知写成已满，读者很可能直接走开。'},
      sources:[['GOV.UK · 错误消息的写法','https://design-system.service.gov.uk/components/error-message/'],wcag('纠错建议','error-suggestion'),['GOV.UK · 防止重复提交','https://design-system.service.gov.uk/components/button/'],['Stripe · 如何避免重试时重复办理','https://docs.stripe.com/api/idempotent_requests']]
    },
    {
      title:'无障碍，让更多人用得上',
      intro:'阳光照在手机上，小满看不清浅灰色的取书码。和他一起来的爷爷把字放大后，最后两位又被挤出了屏幕。试试给同一张票做两次检查。',
      figure:lab('取书票检查台','#dff0ff',`
        <div class="ux-sheet ux-contrast">
          <div class="ux-row">${icon('library')}<b class="ux-title">总馆一楼 · 自取柜</b></div>
          <div class="ux-ticket" style="font-size:16px">取书码 3628<br>请在周五 17:30 前取书</div>
        </div>
        <label class="ux-scale">浅灰<input type="range" aria-label="票面文字深浅" min="0" max="210" value="50">深黑</label>
        <div class="ux-details" role="status"><b></b><span></span></div>
        <div class="ux-precision">
          ${btn('定位 #777777','class="ux-near"')}
          ${btn('深一格','class="ux-step"')}
          ${btn('试试深灰','class="ux-darker"')}
          ${btn('放大到 200%','class="ux-zoom"')}
        </div>`),
      caption:'拖动滑块，看普通文字达到 4.5∶1 时的样子。再把字放大到两倍，检查能否读完整。这里按普通文字的标准判断两种倍率。',
      mount(root){
        const slide=root.querySelector('input'), ticket=root.querySelector('.ux-ticket'), zoom=root.querySelector('.ux-zoom');
        function paint(){
          root.querySelector('.ux-step').disabled=slide.value===slide.max;
          const grey=Number(slide.max)-Number(slide.value);
          const channel=grey/255;
          const luminance=channel<=0.04045?channel/12.92:Math.pow((channel+0.055)/1.055,2.4);
          const ratio=1.05/(luminance+0.05);
          const color='#'+grey.toString(16).padStart(2,'0').repeat(3).toUpperCase();
          ticket.style.color=color;
          slide.setAttribute('aria-valuetext',`${color} 对白底 ${ratio.toFixed(2)} 比 1`);
          root.querySelector('.ux-details b').textContent=`${color} · ${ratio.toFixed(2)}∶1`;
          const verdict=root.querySelector('.ux-details span');
          verdict.textContent=ratio>=4.5?'✓ 普通文字达标':'× 对比度不足';
          verdict.style.background=ratio>=4.5?'var(--sea)':'var(--sun)';
        }
        paint();
        slide.addEventListener('input',paint);
        root.querySelector('.ux-near').addEventListener('click',()=>{slide.value=91;paint()});
        root.querySelector('.ux-step').addEventListener('click',()=>{slide.stepUp();paint()});
        root.querySelector('.ux-darker').addEventListener('click',()=>{slide.value=140;paint()});
        zoom.addEventListener('click',()=>{
          const double=ticket.style.fontSize==='16px';
          ticket.style.fontSize=double?'32px':'16px';
          zoom.textContent=double?'恢复到 100%':'放大到 200%';
        });
      },
      sections:[
        ['能看见、能操作、能理解、能被读出','轮椅坡道也能帮到推婴儿车的人。网页里的坡道有很多种。给图片写出传递关键信息的文字说明，为输入框配上清楚的名字，用真正的按钮执行动作。这能让人看懂，也让读屏软件知道「这是一个按钮，按下能查取书码」。只画一个好看的图标，软件可能根本不知道它是什么。'],
        ['第一关，字和背景分得开吗','文字和底色的明暗差可以用<strong>对比度</strong>来量。黑白两端是 21∶1，同色是 1∶1。按照网页无障碍指南 WCAG 2.2 的 AA 级要求，一般正文至少 <strong>4.5∶1</strong>，符合定义的大号文字至少 3∶1。纯装饰、徽标等有例外。白底上 #777777 的比值约 4.48∶1，只差一点也没到线。再看票的状态，只用红绿区分很容易漏掉信息，加上「已过期」「可以取书」更清楚。'],
        ['第二关，点得到吗','图标可以小，响应点击的范围可以大。WCAG 2.2 的 AA 级目标尺寸条款一般要求至少 <strong>24 × 24 CSS 像素</strong>。满足特定间距条件的较小目标、句子里的链接等有例外。这个数字是网页的一道最低检查线。可以用留白扩大取书按钮的点击区，让它离「取消预约」远一点，再用一只手试。'],
        ['换一种方式，从头走到尾','把鼠标放到一边，用 Tab 向前走，Shift 加 Tab 往回走。能看见表示当前位置的<strong>焦点框</strong>吗？能用回车或空格按下按钮吗？再把正文放大到 200%，让长句换行、盒子长高，看看数字和功能有没有丢失。最后用读屏软件听一遍，请平时就用这些工具的人来试。过了对比度这一关，只检查了整条路上的一小段。']
      ],
      task:'在上面的白票上找到 #777777，再把滑块向深色方向挪一格。比较两次结果。接着用键盘操作放大按钮，找出焦点框留在了哪里。',
      quiz:{q:'「已过期」和「可以取书」只用两个不同颜色的圆点表示。怎样让分不清颜色的人也能一眼看懂？',options:['让两个圆点都更鲜艳','把两个圆点各自放大','在圆点旁分别写清状态'],answer:2,why:'文字传递与颜色同样的意思。就算颜色完全消失，信息也还在。'},
      sources:[wcag('文字对比度 1.4.3','contrast-minimum'),wcag('目标尺寸 2.5.8','target-size-minimum'),wcag('颜色的使用 1.4.1','use-of-color'),wcag('文字缩放 1.4.4','resize-text'),wcag('键盘 2.1.1','keyboard'),wcag('焦点可见 2.4.7','focus-visible')]
    },
    {
      title:'可用性测试，看看人怎么用',
      intro:'小满说「这个网站挺好看的」。可你坐到他旁边，才发现他在取书柜前找了半天。好不好看可以问，能不能用还要看他怎么做。',
      figure:lab('观察记录本','#ffeec1',`
        ${choice(['00:00','00:05','00:14','00:26'],'ux-reel')}
        <div class="ux-scene">${reader}<div></div></div>
        <div class="ux-sheet" aria-live="polite">
          <div class="ux-record"><b>看见</b><div></div></div>
          <div class="ux-record"><b>猜想</b><div></div></div>
          ${btn('翻开追问卡','class="ux-wide" aria-expanded="false"')}
          <div class="ux-note" hidden></div>
        </div>`),
      caption:'依次点四个时间点，分清亲眼看见的事和自己的推测。每次先想想下一句怎么问，再翻开追问卡。这是一段虚构的观察记录。',
      mount(root){
        const log=[
          ['「已经约好了，开柜要用手机吧？」','听完任务后，他拿起手机，打开首页。','他可能以为靠近柜门就能自动打开。','可以先等。等他做完，再问「刚站到柜子前，你以为接下来会发生什么？」'],
          ['「让我找找看。」','他先点「文献部」，随即返回。','他可能以为和书有关的东西都在这里。','回看这一步，问「刚才进文献部，你想在那里找到什么？」'],
          ['「预约凭证……会在这里吗？」','他读了一遍「预约凭证」，停下，抬头看主持人。','可能是名字陌生，也可能在等主持人同意。','可以说「按你平时的方式继续就好」。结束后再问「你当时怎么理解凭证这个词？」'],
          ['「找到了，三六二八！」','他打开「预约凭证」，独立读出正确的四位数。','「取书码」这个名字可能更容易猜中。','请下一位新读者试改名版，保留原位置。除了是否成功，也看第一次走错路的情况是否减少。']
        ];
        const toggle=root.querySelector('.ux-sheet button'),hint=root.querySelector('.ux-note');
        const fields=root.querySelectorAll('.ux-scene div, .ux-record div, .ux-note');
        function reveal(visible){
          hint.hidden=!visible;
          toggle.setAttribute('aria-expanded',String(visible));
          toggle.textContent=visible?'收起追问卡':'翻开追问卡';
        }
        toggle.addEventListener('click',()=>reveal(hint.hidden));
        choose(root,i=>{
          fields.forEach((field,n)=>field.textContent=log[i][n]);
          reveal(false);
        });
      },
      sections:[
        ['先决定怎样才算成功','<strong>可用性测试</strong>像试走一条新修的路。让可能来借书的人自己走，你在旁边看哪里容易迷路。出发前写清问题，「第一次取书的人，能独立找到开柜所需的数字吗？」约好标准，独立找到并读对算成功，提示后才找到另记，放弃也记下来。用模拟借阅信息，提前征得同意，告诉参与者可以随时停下。'],
        ['给目标，把路线留给对方','「请点服务部里的预约凭证」已经把答案说出来了。试着说「你昨天约了一本书，现在站在自取柜前。柜子请你输入四个数字，你会怎么做？」任务要像真的，又不能暗示入口。先让对方安静试一会儿，愿意的话可以边做边说。卡住时别抢过手机，必要时给帮助，并把帮助记下。'],
        ['把眼睛看到的和脑子猜的分开','「点了文献部又返回」是观察。「这个名字让人看不懂」是解释。还可能是手滑，也可能是想先看看馆藏。回到刚才那一刻，问「你点这里时，期待看见什么？」把对方的原话写在旁边。若好几位新读者都走向同一个错误入口，这条线索就值得优先检查。'],
        ['改一点，再走一遍','假设演练里有 4 人，2 人独立完成，1 人靠提示，1 人放弃。独立完成率是 2 ÷ 4，也就是 50%。这只描述眼前的四次尝试，不能推算全城读者。把「预约凭证」改成「取书码」，位置和颜色保持不变，找情况相近的新读者用同一任务再试。看看独立完成、第一次走错、完成用时和主观感受是否一起改善。若还是卡在第一步，就回去改上一级的名字。']
      ],
      task:'选一个身边的小任务，比如找下次还书日期。请一位愿意帮忙的朋友试走一遍。写下一个动作、一句原话、一个待验证的猜想，最后只改一个地方。',
      quiz:{q:'参与者停在一个图标前十秒。哪条是可以直接记进「观察」栏的事实？',options:['他在图标前停了十秒','他一定没看懂图标','图标需要画大一倍'],answer:0,why:'停留时间可以直接记录。没看懂是一个猜想，画大是一个方案。先问他当时在想什么，再决定改哪里。'},
      sources:[['GOV.UK · 主持可用性测试','https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing'],['GOV.UK · 怎样避免引导参与者','https://userresearch.blog.gov.uk/2019/08/05/advice-for-better-moderated-usability-testing/']]
    }
  ];
})();
