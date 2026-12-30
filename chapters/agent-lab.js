// 智能体篇的画具与实验台。所有结果由本页的规则算出，练习不调用模型或外部工具。
(() => {
  const sources = {
    codex:['OpenAI · Codex CLI','https://developers.openai.com/codex/cli/'],
    builds:['OpenAI · Build skills','https://developers.openai.com/codex/skills/'],
    cost:['Federal Reserve Education · Opportunity Cost','https://www.federalreserveeducation.org/teaching-resources/economics/scarcity/opportunity-cost'],
    words:['W3C WAI · Transcribing Audio to Text','https://www.w3.org/WAI/media/av/transcribing/'],
    functional:['W3C WAI · Functional Images','https://www.w3.org/WAI/tutorials/images/functional/'],
    history:['GitHub Docs · Viewing and understanding files','https://docs.github.com/en/repositories/working-with-files/using-files/viewing-and-understanding-files'],
    think:['Nielsen Norman Group · Thinking Aloud','https://www.nngroup.com/articles/thinking-aloud-the-1-usability-tool/'],
    agent:['Anthropic · Building effective agents','https://www.anthropic.com/research/building-effective-agents'],
    context:['Anthropic · Effective context engineering for AI agents','https://www.anthropic.com/research/effective-context-engineering-for-ai-agents'],
    tool:['Anthropic · Writing effective tools for AI agents','https://www.anthropic.com/research/writing-tools-for-agents'],
    prompt:['OpenAI · Prompt engineering','https://developers.openai.com/api/docs/guides/prompt-engineering'],
    spec:['Agent Skills · Specification','https://agentskills.io/specification'],
    skill:['Anthropic · Equipping agents with Agent Skills','https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills'],
    search:['OpenAI · Retrieval','https://developers.openai.com/api/docs/guides/retrieval'],
    rag:['Anthropic · Introducing Contextual Retrieval','https://www.anthropic.com/research/contextual-retrieval'],
    risk:['OpenAI · Designing AI agents to resist prompt injection','https://openai.com/index/designing-agents-to-resist-prompt-injection/'],
    eval:['Anthropic · Demystifying evals for AI agents','https://www.anthropic.com/research/demystifying-evals-for-ai-agents'],
    test:['OpenAI · Evaluation best practices','https://developers.openai.com/api/docs/guides/evaluation-best-practices'],
    people:['Microsoft Research · Guidelines for Human-AI Interaction','https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/'],
    truth:['OpenAI · Why language models hallucinate','https://openai.com/index/why-language-models-hallucinate/'],
    child:['UNICEF · Guidance on AI and children','https://www.unicef.org/innocenti/reports/policy-guidance-ai-children'],
    learn:['UNESCO · Guidance for generative AI in education and research','https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research'],
    audio:['W3C WAI · Transcripts','https://www.w3.org/WAI/media/av/transcripts/'],
    alt:['W3C WAI · An alt Decision Tree','https://www.w3.org/WAI/tutorials/images/decision-tree/'],
    involve:['W3C WAI · Involving Users in Web Projects for Better, Easier Accessibility','https://www.w3.org/WAI/planning/involving-users/'],
    observe:['GOV.UK · Using moderated usability testing','https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing'],
    local:['Chrome for Developers · Built-in AI','https://developer.chrome.com/docs/ai/built-in'],
    retry:['Stripe · Idempotent requests','https://docs.stripe.com/api/idempotent_requests'],
    event:['GitHub Docs · Events that trigger workflows','https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows'],
    recall:['The Learning Scientists · Retrieval Practice','https://www.learningscientists.org/blog/2016/6/23-1']
  }
  const refs=(...keys)=>keys.map(k=>sources[k])
  const quiz=(q,options,answer,why)=>({q,options,answer,why})
  const plate=(title,art,caption)=>({title,art,caption})
  const ink='#1d2122', blue='#97c1ff', gold='#ffdc61', mint='#a6eacb', pink='#ffb5bc', lilac='#d4c6ff', paper='#fffdf3'
  const cover=(alt,art)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" role="img" aria-label="${alt}" fill="${paper}" stroke="${ink}" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round">${art}</svg>`
  const eyes=(x,y)=>`<g transform="translate(${x} ${y})"><ellipse rx="10" ry="14"/><ellipse cx="21" rx="10" ry="14"/><g fill="${ink}"><ellipse cx="3" rx="3" ry="6"/><ellipse cx="24" rx="3" ry="6"/></g><path d="M5 18q6 8 13 0" fill="none"/></g>`
  const star=(x,y,r=1)=>`<path transform="translate(${x} ${y}) scale(${r})" d="M0 -13Q2 -2 12 0Q2 2 0 13Q-2 2 -12 0Q-2 -2 0 -13Z" fill="${gold}"/>`
  const svg=(alt,body,h=124)=>`<svg viewBox="0 0 320 ${h}" role="img" aria-label="${alt}" fill="none" stroke="${ink}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
  const box=(x,y,w,h,color=paper,r=8)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`
  const txt=(x,y,text,size=13,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${ink}" stroke="none" font-size="${size}" font-weight="650">${text}</text>`
  const arrow=(x,y,d=18)=>`<path d="M${x} ${y}h${d}m-5 -4 5 4-5 4"/>`
  // 两条分支都写出条件和后果。对照图保留同一组对齐点，便于沿着行看。
  function fork(start, upper, lower){
    return svg([start,...upper,...lower].join('，'),
      box(3,41,88,42,gold)+txt(47,67,start)+
      `<path d="M91 62H101V31H112M101 62V93H112"/>`+
      [upper,lower].map(([ifText,result],i)=>{
        const y=31+62*i
        return box(112,y-22,82,44,i?lilac:blue)+txt(153,y+5,ifText)+arrow(196,y,15)+box(214,y-22,103,44,i?paper:mint)+txt(265,y+5,result)
      }).join(''))
  }
  function pair(a,b){
    return svg([...a,...b].join('，'),[a,b].map(([head,one,two],i)=>{
      const x=4+160*i
      return box(x+3,11,146,105,ink)+box(x,7,146,105)+box(x+10,17,126,26,i?mint:gold,6)+
        txt(x+73,35,head)+txt(x+73,66,one)+`<path d="M${x+12} 77h122" stroke-dasharray="3 4"/>`+txt(x+73,99,two)
    }).join(''))
  }
  function track(nodes,foot){
    return svg(nodes.flat().join('，')+'。'+foot,
      nodes.map(([top,sub],i)=>{
        const x=3+110*i
        return box(x,12,92,68,[blue,gold,mint][i])+txt(x+46,39,top,14)+txt(x+46,63,sub,12)+(i<2?arrow(x+93,45,15):'')
      }).join('')+txt(160,108,foot))
  }
  // 实验输出只插入章稿中的教学材料、有限的选项和数字，不接收自由文本。
  const slip=(title,...lines)=>`<div class="ag-slip"><b>${title}</b>${lines.map(s=>`<div>${s}</div>`).join('')}</div>`
  const duo=(a,b)=>`<div class="ag-duo">${a}${b}</div>`
  const route=(items,pos)=>`<ol class="ag-path">${items.map((s,i)=>`<li class="${i<pos?'past':i===pos?'now':''}"><b>${i<pos?'✓':i+1}</b>${s}</li>`).join('')}</ol>`
  const bars=(data,max,unit)=>`<div class="ag-bars">${data.map(([name,value])=>`<div><span>${name}</span><i><i style="width:${100*value/max}%"></i></i><b>${value} ${unit}</b></div>`).join('')}<small>刻度从 0 到 ${max} ${unit}</small></div>`
  const pick=(label,options,start=0)=>({label,options,start})
  const many=(label,options,start=[])=>({label,options,start,multiple:true})
  const range=(label,min,max,start,unit='')=>({label,min,max,start,unit})
  const moves=(label,options,start,update,disabled)=>({label,options,start,update,disabled})
  // 一次前进一步，或排一串操作再撤回。边界处停用按钮，保留另一个方向。
  const steps=(label,options,last)=>moves(label,options,0,
    (v,j)=>j?v-1:v+1,(v,j)=>j?v===0:v===last)
  const sequence=(label,options,limit,unique=false)=>{
    const undo=options.length-1
    return moves(label,options,[],(v,j)=>j===undo?v.slice(0,-1):[...v,j],
      (v,j)=>j===undo?!v.length:v.length===limit||(unique&&v.includes(j)))
  }
  function controls(c,i){
    // 长时间轴的相邻秒可能落在同一个触屏像素，给手指一个精确的单步入口。
    const fine=!c.options && c.max-c.min>100
    const input=c.options?
      c.options.map((label,j)=>`<button type="button" data-ag-choice="${j}">${label}</button>`).join(''):
      `<label><input type="range" min="${c.min}" max="${c.max}" value="${c.start}" aria-label="${c.label}"><output></output></label>
      ${fine?'<button type="button" data-ag-step="-1">前一秒</button><button type="button" data-ag-step="1">后一秒</button>':''}`
    return `<fieldset data-ag-group="${i}"><legend>${c.label}${c.multiple?' · 可多选':''}</legend>${input}</fieldset>`
  }
  function lab(title,brief,fields,draw){
    return {
      figure:`<div class="ag-lab">
        <div class="ag-board"><div class="ag-head"><strong>${title}</strong><small>离线模拟</small></div>
        <p>${brief}</p><div class="ag-display"></div>
        <div class="ag-controls">${fields.map(controls).join('')}</div>
        <div class="ag-foot"><p role="status"></p><button type="button" class="ag-reset">重来</button></div></div>
      </div>`,
      mount(root){
        const groups=[...root.querySelectorAll('[data-ag-group]')]
        const fresh=()=>fields.map(c=>c.start)
        let values=fresh()
        function render(){
          fields.forEach((c,i)=>{
            const group=groups[i], v=values[i]
            if(!c.options){
              const input=group.querySelector('input')
              input.value=v
              input.setAttribute('aria-valuetext',v+c.unit)
              group.querySelector('output').textContent=v+c.unit
              group.querySelectorAll('[data-ag-step]').forEach(b=>{
                b.disabled=Number(b.dataset.agStep)<0?v===c.min:v===c.max
              })
            }else if(c.disabled){
              group.querySelectorAll('button').forEach((b,j)=>{b.disabled=c.disabled(v,j)})
            }else if(!c.update){
              group.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',c.multiple?v.includes(j):j===v))
            }
          })
          const [art,note]=draw(...values)
          root.querySelector('.ag-display').innerHTML=art
          root.querySelector('[role="status"]').textContent=note
        }
        groups.forEach((group,i)=>{
          const c=fields[i]
          if(!c.options){
            const range=group.querySelector('input')
            range.oninput=()=>{values[i]=range.valueAsNumber;render()}
            group.querySelectorAll('[data-ag-step]').forEach(b=>{
              b.onclick=()=>{
                range.valueAsNumber+=Number(b.dataset.agStep)
                range.dispatchEvent(new Event('input'))
              }
            })
          }else group.querySelectorAll('button').forEach((b,j)=>{
            b.onclick=()=>{
              const value=values[i]
              if(c.update) values[i]=c.update(value,j,values)
              else if(c.multiple) values[i]=value.includes(j)?value.filter(x=>x!==j):[...value,j]
              else values[i]=j
              render()
            }
          })
        })
        root.querySelector('.ag-reset').onclick=()=>{values=fresh();render()}
        render()
      }
    }
  }
  window.agentLab={refs,quiz,plate,ink,blue,gold,mint,pink,lilac,paper,cover,eyes,star,svg,box,txt,arrow,fork,pair,track,slip,duo,route,bars,pick,many,range,moves,steps,sequence,lab}
})()
