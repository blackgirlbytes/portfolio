(() => {
  const {edition, post} = document.currentScript.dataset
  const progress = document.createElement('div')
  progress.className = 'reading-line'
  progress.setAttribute('aria-hidden', 'true')
  document.body.append(progress)
  const article = document.querySelector('article.copy')
  let sections = [], links = [], updateArt = () => {}
  if (edition !== 'progress' && article) {
    const body = document.body
    body.dataset.edition = edition
    const style = getComputedStyle(body)
    const prop = name => style.getPropertyValue('--'+name).trim()
    const accent = prop('spot') || prop('tone') || prop('accent') || prop('bg') || '#8793bf'
    body.style.setProperty('--thread', accent)
    const rail = document.createElement('aside')
    rail.className = 'margin-art'
    const layout = document.createElement('div')
    layout.className = 'pageset'
    article.before(layout)
    layout.append(rail,article)
    sections = Array.from(article.querySelectorAll(':scope > h2,:scope > div.markdown-heading > h2'))
    if (sections.length < 2) sections = Array.from(article.querySelectorAll(':scope > :is(h2,h3)'))
    sections = sections.filter(h=>h.textContent.trim())
    const list = document.createElement('div')
    list.className = 'chapters'
    list.setAttribute('role','navigation')
    list.setAttribute('aria-label','Article sections')
    links = sections.map((h,i)=>{
      h.classList.add('chapter')
      if(!h.id) h.id = 'reading-section-'+(i+1)
      const a = document.createElement('a')
      a.href = '#'+encodeURIComponent(h.id)
      a.textContent = h.textContent.trim().replace(/\s+/g,' ')
      list.append(a)
      return a
    })
    const art = document.createElement('div')
    art.className = 'engraving'
    art.setAttribute('aria-hidden','true')
    rail.append(art)
    if (links.length>1) {
      rail.append(list)
      const jump = document.createElement('select')
      jump.className = 'section-picker'
      jump.setAttribute('aria-label','Jump to a section')
      jump.add(new Option('Jump to a section', ''))
      links.forEach(link=>jump.add(new Option(link.textContent,link.hash)))
      jump.onchange=()=>{
        if (!jump.value) return
        const target = sections[jump.selectedIndex-1]
        target.tabIndex = -1
        location.hash = jump.value
        target.focus({preventScroll:true})
        jump.selectedIndex = 0
      }
      layout.insertBefore(jump,article)
    }
    const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
    const svg=shapes=>{art.innerHTML='<svg viewBox="0 0 200 76" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">'+shapes+'</svg>'}
    const dot=(x,y,r=4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="var(--sheet)"/>'
    const box=(x,y,w,h,r=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="var(--sheet)"/>'
    const bars=()=>repeat(34,i=>'<path d="M'+(5+i*5.7)+' 38v0"/>')
    switch(edition){
      case 'voice':
        svg(bars())
        updateArt=p=>Array.from(art.querySelectorAll('path')).forEach((bar,i)=>{
          const h=4+26*Math.abs(Math.sin(i*.47+p*20)*Math.sin(i*.16+p*7))
          bar.setAttribute('d','M'+(5+i*5.7)+' '+(38-h)+'v'+h*2)
        })
        break
      case 'glasshouse':
        art.innerHTML='<img alt="" src="town.svg">'
        break
      case 'polar':
        svg(repeat(3,j=>'<path d="M0 74 L'+(47+j*50)+' '+(23-j*7)+' l50 65 Z" fill="var(--sheet)"/>')+repeat(13,i=>dot((i*37)%196,(i*13)%29,1)))
        break
      case 'menu':
        svg('<ellipse cx="100" cy="39" rx="38" ry="32"/><ellipse cx="100" cy="39" rx="30" ry="25"/><path d="M43 67V13m-7 0v17q7 10 14 0V13M155 67V11q-12 13-8 32h8"/>')
        break
      case 'print':
        svg('<path d="M0 34H79M121 34H200M0 41H79M121 41H200M100 19Q101 37 116 38Q101 39 100 57Q99 39 84 38Q99 37 100 19Z" fill="currentColor"/>')
        break
      case 'ledger':
        if(post==='128'){
          svg(repeat(5,j=>'<path opacity=".3" d="M5 '+(8+15*j)+'h180"/>'+repeat(16,i=>dot(5+12*i,8+j*15,3))))
          const commits=art.querySelectorAll('circle')
          updateArt=p=>commits.forEach((c,k)=>{
            const row=k>>4, i=k%16, [lo,hi]=[[0,15],[7,15],[7,11],[9,11],[9,10]][row]
            c.style.opacity=row>p*5?.12:1
            c.style.fill=i<=lo?'#16906a':i>=hi?'#c64637':'var(--sheet)'
          })
        }else svg('<path d="M5 53H193M32 53C58 53 42 18 73 18H123C149 18 135 53 166 53"/>'+[11,32,98,166,190].map(x=>dot(x,53)).join('')+dot(73,18)+dot(123,18))
        break
      case 'pipelines':
        svg('<path d="M18 38H174M60 38V13H155V63H60V38"/>'+box(2,27,31,22)+[3,28,53].map(y=>box(87,y,38,20)).join('')+dot(183,38,13))
        break
      case 'passes':
        svg('<g transform="rotate(-10 85 40)">'+box(34,10,95,52,6)+'</g><g transform="rotate(7 118 40)">'+box(66,10,95,56,6)+dot(87,31,7)+'<path d="M76 51q11-18 22 0M109 26h40m-40 10h28m-28 10h20"/></g>')
        break
      case 'screen':
        svg(box(43,4,114,68,5)+'<path d="M43 19H157M57 31h30m-30 9h54m-54 9h36"/>'+[53,60,67].map(x=>dot(x,12,1)).join('')+'<path d="M113 38l9 26 4-10 11-4Z" fill="currentColor"/>')
        break
      case 'sketch':
        svg(repeat(10,i=>'<ellipse cx="100" cy="38" rx="76" ry="28" transform="rotate('+(i-5)*3+' 100 38)"/>'))
        break
      default:
        svg(repeat(17,i=>repeat(5,j=>dot(7+i*11.5,14+j*12,1+3*Math.abs(Math.sin(i*.4+j*.6))))))
    }
    const pieces = art.querySelectorAll('circle,ellipse,rect')
    if(pieces.length && post!=='128')updateArt=p=>{
      const at=Math.min(pieces.length-1,Math.floor(p*pieces.length))
      pieces.forEach((piece,i)=>piece.style.fill=i===at?'currentColor':'')
    }
  }
  let waiting=false,active=-2
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  function paint(){
    waiting=false
    const p=Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))
    progress.style.transform='scaleX('+p+')'
    if(edition==='progress')return
    let index=-1
    sections.forEach((h,i)=>{if(h.getBoundingClientRect().top<innerHeight*.32)index=i})
    if(p===1)index=links.length-1
    if(index!==active){
      links[active]?.removeAttribute('aria-current')
      active=index
      const a=links[active]
      if(a){
        a.setAttribute('aria-current','location')
        const list=a.parentElement
        list.scrollTop=a.offsetTop-list.clientHeight*.36
      }
    }
    if(innerWidth>=1120)updateArt(reduced.matches?1:p)
  }
  function schedule(){if(!waiting){waiting=true;requestAnimationFrame(paint)}}
  addEventListener('scroll',schedule,{passive:true})
  addEventListener('resize',schedule)
  addEventListener('load',schedule)
  paint()
})()
