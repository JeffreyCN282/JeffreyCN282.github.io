const root=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)')
const menuButton=document.querySelector('#menu'), toggle=document.querySelector('#theme')
function themeMode(light){
  root.classList.toggle('light',light)
  toggle.setAttribute('aria-pressed',light)
}
try{themeMode(localStorage.getItem('mode')==='light')}catch{}
toggle.onclick=()=>{
  themeMode(!root.classList.contains('light'))
  try{localStorage.setItem('mode',root.classList.contains('light')?'light':'dark')}catch{}
}
function drawer(open){
  sectionsNav.classList.toggle('open',open)
  menuButton.setAttribute('aria-expanded',open)
  menuButton.textContent=open?'×':'☰'
}
document.addEventListener('click',e=>drawer(menuButton.contains(e.target)&&!sectionsNav.classList.contains('open')))
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&sectionsNav.classList.contains('open')){drawer(false);menuButton.focus()}
})
function scrollScene(){
  for(const item of document.querySelectorAll('#education>div,#experience>div')){
    const box=item.getBoundingClientRect()
    item.style.setProperty('--progress',(reduced.matches?1:Math.min(1,Math.max(0,(innerHeight*.87-box.top)/box.height)))*100+'%')
  }
  const t=reduced.matches?0:Math.min(1,scrollY/innerHeight)
  if(document.querySelector('#sky')) document.querySelector('#sky').style.transform='translateY('+t*10+'%) scale('+(1+t*.13)+')'
}
addEventListener('scroll',scrollScene,{passive:true})
addEventListener('resize',scrollScene)
reduced.onchange=scrollScene
scrollScene()

// Reveal each section once, leaving anchor targets and focused controls stable.
if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue
      reveal.unobserve(target)
      if (reduced.matches || document.querySelector('#pause')?.getAttribute('aria-pressed') === 'true') continue
      target.classList.add('arriving')
      target.addEventListener('animationend', event => {
        if (event.target === target.lastElementChild) target.classList.remove('arriving')
      })
    }
  }, {rootMargin: '0px 0px -32px'})
  document.querySelectorAll('main section').forEach(section => reveal.observe(section))
}

