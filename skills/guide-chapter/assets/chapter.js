// 单节示例。另存为 chapters/forms.js 后，在注册器和 app.js 之间加载。
(() => {
  const cover = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" role="img" aria-label="一块带笑脸的记录板和一支铅笔"
         fill="#fff" stroke="#1d2122" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <g transform="rotate(-10 75 80)">
        <rect x="24" y="16" width="102" height="132" rx="14" fill="#ffb38e"/>
        <rect x="34" y="27" width="82" height="110" rx="7"/>
        <path d="M52 36V20q0-4 5-4h8a10 10 0 0 1 20 0h8q5 0 5 4v16Z" fill="#a3c8ff"/>
        <path d="M63 50v5m24-5v5m-18 4q6 9 12 0"/>
        <rect x="46" y="75" width="58" height="17" rx="5" fill="#b5ebd6"/>
        <path d="m52 83 4 4 7-9m6 6h25M48 107h41m-41 12h22"/>
      </g>
      <g transform="rotate(31 122 96)">
        <rect x="112" y="48" width="20" height="77" rx="5" fill="#ffdf80"/>
        <path d="M112 115h20l-10 23Z" fill="#fff3df"/>
        <path d="M112 64h20m-20 7h20m-10 8v28m0 24v4"/>
      </g>
      <path d="m135 13 3 10 10 3-10 4-3 10-4-10-10-4 10-3Z" fill="#ffdf80"/>
    </svg>`

  const figure = `
    <div class="forms-demo">
      <style>
        .forms-demo{padding:clamp(14px,5%,34px);background:#dcf3e7;border-radius:18px;font-size:15px;line-height:1.55}
        .forms-sheet{margin:auto;max-width:365px;padding:18px;background:white;border:2px solid #1d2122;border-radius:15px;box-shadow:3px 4px #1d2122}
        .forms-tools{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
        .forms-tools button{min-height:44px;padding:7px 16px;border:1.5px solid #1d2122;border-radius:24px;font-weight:650}
        .forms-tools button:first-child{background:#ffdf80}
        .forms-switch{display:flex;align-items:center;min-height:48px;gap:9px;cursor:pointer}
        .forms-switch input{width:20px;height:20px;margin:0;accent-color:#1d2122}
        .forms-name{display:block;margin:10px 0 4px;font-weight:700}
        .forms-demo:not(.forms-visible) .forms-name{clip-path:inset(50%)}
        .forms-number{display:block;width:100%;min-height:46px;padding:8px 12px;border:1.5px solid #1d2122;border-radius:8px;background:#fff;font-size:17px}
        .forms-number::placeholder{color:#64645f;opacity:1}
        .forms-sheet [role="status"]{margin-top:12px;font-size:14px;color:#494944}
      </style>
      <div class="forms-sheet">
        <b>星星博物馆 · 藏品记录卡</b>
        <div class="forms-tools">
          <button type="button" class="forms-fill">填入样例</button>
          <button type="button" class="forms-clear">清空</button>
        </div>
        <label class="forms-switch"><input type="checkbox">把标签留在框外</label>
        <label class="forms-name" for="forms-case">展柜编号</label>
        <input class="forms-number" id="forms-case" placeholder="展柜编号" maxlength="3" inputmode="numeric" autocomplete="off">
        <label class="forms-name" for="forms-object">展品编号</label>
        <input class="forms-number" id="forms-object" placeholder="展品编号" maxlength="3" inputmode="numeric" autocomplete="off">
        <div role="status">先填入样例，再找找哪个数字代表展柜。</div>
      </div>
    </div>`

  function mount(root) {
    const demo = root.querySelector('.forms-demo')
    const toggle = demo.querySelector('input[type="checkbox"]')
    const fields = [...demo.querySelectorAll('.forms-number')]
    const status = demo.querySelector('[role="status"]')

    function update() {
      // 两版始终保留关联的 label，实验只改变它在画面上是否可见。
      demo.classList.toggle('forms-visible', toggle.checked)
      fields.forEach(field => {
        field.placeholder = toggle.checked ? '' : field.labels[0].textContent
      })
      status.textContent = toggle.checked
        ? '试着点“展柜编号”，看看光标会落在哪里。'
        : fields.some(field => field.value)
          ? '哪一格要填展柜编号？打开标签核对一下。'
          : '先填入样例，再找找哪个数字代表展柜。'
    }

    demo.querySelector('.forms-fill').onclick = () => {
      fields[0].value = '024'
      fields[1].value = '138'
      update()
    }
    demo.querySelector('.forms-clear').onclick = () => {
      fields.forEach(field => { field.value = '' })
      update()
    }
    toggle.onchange = update
    fields.forEach(field => { field.oninput = update })
    update()
  }

  window.addChapter({
    key: 'forms',
    title: '表单设计',
    desc: '让每个问题都容易回答',
    color: '#b5ebd6',
    art: cover,
    lessons: [{
      title: '占位文字为什么不能代替标签？',
      intro: '你是博物馆的小讲解员。记录卡填到一半，朋友喊你去看化石。等你回来，卡上剩下 024 和 138。哪个是展柜的号码？',
      figure,
      caption: '点“填入样例”，再勾选“把标签留在框外”。来回切换时，两个编号和输入框的位置都不变。练习数据不会提交。',
      sections: [
        ['问题去哪儿了', '空白输入框里写着“展柜编号”。一填入 024，那行字就消失了。这种在空框里短暂出现的提示叫<strong>占位文字</strong>。它像一张写在黑板上的问题，老师刚写下你的答案，就把问题擦掉了。两个答案长得很像时，回头检查只能靠记忆。'],
        ['给问题留个座位', '把“展柜编号”放在输入框上方，让它在填写前、填写中、填完后都能看见。这个一直陪着输入框的名字叫<strong>标签</strong>。如果编号必须写满三位，还要在旁边说明“不足三位，前面补零”。问题告诉你填什么，说明告诉你怎么填，框里留给你写答案。'],
        ['让电脑也能认出这一对', '网页里可以用 label 表示标签，让它的 for 和输入框的 id 写成同一个名字。这样，轻点标签也能把光标放进对应的框，读屏软件也能知道这个框在问什么。图里的两版都保留了这层联系，只把第一版的标签藏起来，让你体验眼睛找不到问题时的困难。'],
        ['用一次中断来检验', '有人会说，标签多占了一行。试试让朋友填完两项，再聊一会儿别的事。回来后请他“把展品编号改成 139”，别提示第几格。看他有没有清空原来的答案找提示、有没有改错行。换一位朋友试另一版。把你看见的动作写下来，先别用一次结果代表所有人。']
      ],
      plate: {
        title: '同一栏里，三行字各有分工',
        art: `
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 108" role="img" aria-label="标签说明填什么，提示说明如何填写，输入框展示已填的编号 024">
            <g fill="none" stroke="#1d2122" stroke-width="1.5" stroke-linecap="round">
              <rect x="9" y="62" width="150" height="37" rx="7" fill="#f7f7f3"/>
              <path d="M80 18h105m-34 26h34m-26 36h26"/>
              <rect x="185" y="5" width="128" height="25" rx="12" fill="#ffdf80"/>
              <rect x="185" y="33" width="128" height="25" rx="12" fill="#e2daff"/>
              <rect x="185" y="68" width="128" height="25" rx="12" fill="#b5ebd6"/>
            </g>
            <g fill="#1d2122" font-size="13">
              <text x="9" y="23" font-size="15" font-weight="700">展柜编号</text>
              <text x="9" y="49">不足三位，前面补零</text>
              <text x="20" y="87" font-size="17">024</text>
              <g text-anchor="middle">
                <text x="249" y="22">标签 · 填什么</text>
                <text x="249" y="50">提示 · 怎么填</text>
                <text x="249" y="85">答案 · 填了什么</text>
              </g>
            </g>
          </svg>`,
        caption: '用手挡住 024，问题和填写规则依然完整。再放开手，你能马上检查前面的零有没有漏掉。'
      },
      task: '找一张有两个日期的表单，画出填完后的样子。在笔记里记下两个标签，以及读者可能把它们弄混的原因。',
      quiz: {
        q: '借书日期和还书日期都填好后，怎样让人最快核对？',
        options: ['只在空框里提示日期名称', '在每个框上方保留各自的日期名称', '只用两种底色区分日期'],
        answer: 1,
        why: '两个日期的格式一样。保留名称，读者就能直接把每个答案和问题对上，也不用记住颜色的含义。'
      },
      sources: [
        ['WHATWG HTML 标准 · 占位文字', 'https://html.spec.whatwg.org/multipage/input.html#the-placeholder-attribute'],
        ['W3C WAI · 为表单控件关联标签', 'https://www.w3.org/WAI/tutorials/forms/labels/'],
        ['W3C WAI · 编写表单说明', 'https://www.w3.org/WAI/tutorials/forms/instructions/']
      ],
      terms: [
        ['表单标签', 'Label', '说明某一格要填什么的名字。填完以后，读者还能用它核对答案。'],
        ['占位文字', 'Placeholder', '空框里暂时显示的短提示。输入内容后会消失，重要问题应另有可见的标签。']
      ],
      mount
    }]
  })
})()
