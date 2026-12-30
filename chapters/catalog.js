// 数字章节编号也是书签与笔记的存储键。已经发布的章节和小节只在末尾追加。
(() => {
  const chapters = window.chapters = [
    ['eye','审美启蒙','发现好看的秘密','#ffedab'],
    ['ui','视觉设计基础','学会用色、排版与构图','#dcd7ff'],
    ['ux','交互与体验','让每一次操作都顺手','#c8efdf'],
    ['systems','大厂设计体系','读懂四家设计规范','#ffcfbd'],
    ['cases','实战案例拆解','探索 Web 与 iOS 细节','#cce5ff'],
    ['practice','审美训练营','练出自己的设计判断力','#ffd5e4']
  ].map(([key,title,desc,color],i)=>({key,title,desc,color,topic:"design",n:i+1,lessons:window.book[key]}))

  // 追加的独立章节把术语、插页和交互同正文放在一起，沿用原有阅读器的数据格式。
  window.addChapter = chapter => {
    const { key, lessons } = chapter
    if (typeof key !== 'string' || !/^[a-z][a-z0-9-]*$/.test(key) || key in window.book) {
      throw new Error('章节标识无效或重复 · ' + key)
    }
    if (!Array.isArray(lessons) || !lessons.length) throw new Error('章节缺少小节 · ' + key)
    const n = chapters.length + 1
    const terms = lessons.flatMap((item, j) => {
      const id = n + '-' + (j+1)
      if (!Array.isArray(item?.terms) || !item.terms.length ||
          !item.terms.every(term => Array.isArray(term) && term.length === 3)) {
        throw new Error(key + ' · ' + id + ' · terms 应包含 [术语, 别名, 浅释] 三项组成的词条')
      }
      return item.terms.map(term => [...term, id])
    })
    window.terms.push(...terms)
    window.book[key] = lessons
    chapters.push({ topic:"design", ...chapter, n })
  }
})()
