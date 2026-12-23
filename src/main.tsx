import {createRoot} from 'react-dom/client'
import {useState,useEffect,useRef,startTransition,ViewTransition,lazy,Suspense, useCallback} from 'react'
import type {FormEvent,ReactNode,CSSProperties,TouchEvent} from 'react'
import {ArrowLeft,ArrowRight,ArrowUpRight,Heart,Play,Minus,Plus,X,ChevronDown,MapPin,Phone,Volume2,VolumeX,ArrowUp,Check} from 'lucide-react'
import {Wordmark} from './Identity'
import {looks,events,arrangements,phone,address,mapURL,whatsapp,answers,initialMix,varieties,hues,tones,describe,budgets} from './data'
import type {Mix} from './data'
import '@fontsource/eb-garamond/latin-400.css'
import '@fontsource/eb-garamond/latin-400-italic.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import './style.css'
const Sculpture=lazy(()=>import('./Sculpture'))
type Panel='menu'|'film'|'saved'|'photo'|'plan'|null
type Look=typeof looks[number]
const number=(i:number)=>String(i).padStart(2,'0')
function remembered<T,>(key:string,fallback:T):[T,(v:T)=>void]{
 const [value,set]=useState<T>(()=>{try{return JSON.parse(localStorage.getItem('mf2-'+key)??'null')??fallback}catch{return fallback}})
 return [value,v=>{set(v);try{localStorage.setItem('mf2-'+key,JSON.stringify(v))}catch{}}]
}
function swipe(move:(by:number)=>void){
 let x=0,y=0
 return {onTouchStart:(e:TouchEvent)=>{x=e.touches[0].clientX;y=e.touches[0].clientY},onTouchEnd:(e:TouchEvent)=>{
 const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
 if(Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy)*2)move(dx<0?1:-1)
 }}
}
function Ring({text,click,children}:{text:string,click:()=>void,children:ReactNode}){
 return <button type="button" className="ring" onClick={click} aria-label={text}>{children}</button>
}
function Hero({plan,film,open,saved}:{plan:()=>void,film:()=>void,open:(p:Panel)=>void,saved:number}){
 const [slide,setSlide]=useState(0)
 const [pinned,pin]=useState(false)
 const hero=useRef<HTMLElement>(null)
 const active=arrangements[slide]
 const move=(by:number)=>setSlide(i=>(i+by+3)%3)
 useEffect(()=>{
  let raf=0
  function update(){
   const h=hero.current!
   pin(window.scrollY>12)
   if(window.scrollY<h.offsetHeight+50)h.style.setProperty('--depth',Math.min(window.scrollY,1000)*.14+'px')
   raf=0
  }
  update()
  const handler=()=>{if(!raf)raf=requestAnimationFrame(update)}
  addEventListener('scroll',handler,{passive:true})
  return ()=>{removeEventListener('scroll',handler);cancelAnimationFrame(raf)}
 },[])
 return <section id="home" ref={hero} style={{'--paper':active.paper,'--ink':active.ink} as CSSProperties}>
 <header className={pinned?'solid':''}>
  <a href="#home" className="signature" aria-label="Manikanta Flower Decoration, home"><img alt="" width="48" height="48" src="/flower.svg"/><i>{pinned?'Manikanta':'Flower Decoration'}</i></a>
  <nav aria-label="Main"><a href="#collection">Collection</a><a href="#lab">Flower Lab</a><a href="#studio">Studio</a></nav>
  <div className="head-actions"><button className="faves" aria-label={'Saved designs, '+saved} onClick={()=>open('saved')}><Heart fill={saved?'currentColor':'none'}/>{saved>0&&<small>{saved}</small>}</button>
  <button className="action" onClick={plan}>Plan an event <ArrowUpRight/></button>
  <button className="mobile-menu" aria-label="Open navigation" onClick={()=>open('menu')}><span/><span/></button></div>
 </header>
 <div className="cover" aria-label="Floral arrangements" aria-roledescription="carousel" role="region" {...swipe(move)}>
  <h1 aria-label="Manikanta"><Wordmark/></h1>
  <div className="arrangement">
   {arrangements.map(({name,asset,description},i)=><img key={name} src={'/media/'+asset+'.webp'} fetchPriority={i===0?'high':'low'} width="1585" height="992" decoding="async" className={slide===i?'shown':''} alt={description} aria-hidden={slide!==i}/>)}
  </div>
  <div className="air" key={slide} aria-hidden="true">{Array.from({length:5},(_,i)=><b key={i}/>)}</div>
  <div className="choice" onKeyDown={e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}}>
   <em key={active.name} aria-live="polite">{active.name}</em><span>{number(slide+1)} / 03</span>
   <Ring click={()=>move(-1)} text="Previous arrangement"><ArrowLeft/></Ring><Ring click={()=>move(1)} text="Next arrangement"><ArrowRight/></Ring>
  </div>
  <div className="introduction"><p>Wedding florals,<br/>crafted in Hyderabad.</p><div>
   <button className="action" onClick={plan}>Plan an event <ArrowUpRight/></button>
   <button className="play" onClick={film}><span><Play fill="currentColor"/></span>Watch film</button>
  </div></div>
 </div></section>
}
function Save({saved,onClick,label}:{saved:boolean,onClick:()=>void,label:string}){
 return <button className="love" onClick={onClick} aria-label={(saved?'Unsave ':'Save ')+label} aria-pressed={saved}><Heart fill={saved?'currentColor':'none'}/></button>
}
function Collection({saved,save,show}:{saved:number[],save:(id:number)=>void,show:(set:Look[],i:number)=>void}){
 const [filter,setFilter]=useState('All'),[page,setPage]=useState(0)
 const items=looks.filter(l=>filter==='All'||filter===l.event)
 const group=items.slice(page*3,page*3+3)
 const pages=Math.ceil(items.length/3)
 const turn=(d:number)=>{
  startTransition(()=>setPage(i=>(i+d+pages)%pages))
  document.querySelector('#collection .filters')?.scrollIntoView({block:'start'})
 }
 return <section id="collection" className="block">
 <div className="split"><h2>The collection</h2><p>Save the looks you love. <br/>Bring them to your consultation.</p></div>
 <div className="filters" role="group" aria-label="Occasions">{['All',...events].map(f=><button key={f} aria-pressed={f===filter} onClick={()=>startTransition(()=>{setFilter(f);setPage(0)})}>{f}</button>)}</div>
 <ViewTransition default="gallery"><div className={'spread count'+group.length} {...swipe(turn)}>
 {group.map((look,i)=><article key={look.id}>
  <button className="still" aria-label={'Explore '+look.name} onClick={()=>show(items,page*3+i)}>
   <img src={look.image} alt={look.text} width="760" height="504" loading="lazy"/><span><ArrowUpRight/></span>
  </button>
  <div className="caption"><button onClick={()=>show(items,page*3+i)}><i>{look.name}</i></button>
  <Save saved={saved.includes(look.id)} label={look.name} onClick={()=>save(look.id)}/></div>
 </article>)}
 </div></ViewTransition>
 <div className="album-end"><small>Floral concepts illustrated with AI</small>{pages>1&&<div className="turn"><Ring text="Previous collection page" click={()=>turn(-1)}><ArrowLeft/></Ring><span aria-live="polite">{number(page+1)} / {number(pages)}</span><Ring text="Next collection page" click={()=>turn(1)}><ArrowRight/></Ring></div>}</div>
 </section>
}
function Lab({mix,setMix,saved,keep,plan}:{mix:Mix,setMix:(m:Mix)=>void,saved:Mix|null,keep:(m:Mix|null)=>void,plan:()=>void}){
 const ref=useRef<HTMLElement>(null)
 const [awake,setAwake]=useState(false)
 useEffect(()=>{const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){setAwake(true);io.disconnect()}},{rootMargin:'650px'});io.observe(ref.current!);return()=>io.disconnect()},[])
 const adjust=(v:Partial<Mix>)=>setMix({...mix,...v})
 const matches=JSON.stringify(mix)===JSON.stringify(saved)
 return <section ref={ref} id="lab" className="block">
 <h2>Flower Lab</h2>
 <div className="experiment"><div className="botanical">
 {awake&&<Suspense fallback={<span>Growing your flowers…</span>}><Sculpture mix={mix}/></Suspense>}
 </div>
 <div className="bench"><p>Grow your<br/><i>own palette.</i></p>
 <div className="tools">
 <label><i>Flower</i><span className="selector"><select aria-label="Flower" value={mix.species} onChange={e=>adjust({species:+e.target.value})}>{varieties.map((v,i)=><option key={v} value={i}>{v}</option>)}</select><ChevronDown/></span></label>
 <div><i>Colour</i><div className="hues" role="group" aria-label="Petal colour">{hues.map((h,i)=><button key={h} aria-label={tones[i]} title={tones[i]} aria-pressed={mix.colour===i} onClick={()=>adjust({colour:i})}><b style={{backgroundColor:h}}/></button>)}</div></div>
 <label><i>Bloom</i><input type="range" aria-label="Bloom" min="12" max="100" value={mix.bloom} onChange={e=>adjust({bloom:+e.target.value})}/></label>
 <div><i>Stems</i><div className="quantity"><button disabled={mix.count<=1} aria-label="Remove stem" onClick={()=>adjust({count:mix.count-1})}><Minus/></button><span aria-live="polite">{mix.count}</span><button disabled={mix.count>=5} aria-label="Add stem" onClick={()=>adjust({count:mix.count+1})}><Plus/></button></div></div>
 </div>
 <div className="lab-end"><button onClick={()=>keep(matches?null:mix)} aria-pressed={matches}>{matches?<Check/>:<Heart/>}{matches?'Palette saved':'Save palette'}</button><button onClick={()=>{keep(mix);plan()}}>Enquire <ArrowUpRight/></button></div>
 </div></div></section>
}
function Studio({plan}:{plan:()=>void}){
 return <>
 <section className="block" id="studio"><div className="process"><img src="/media/event7.webp" width="760" height="504" alt="Jasmine buds being threaded into a garland by hand" loading="lazy"/></div>
 <div className="story"><h2>Our studio</h2>
 <p>From the jasmine in your hair to the flowers above your mandapam, it starts with a conversation in Old Bowenpally.</p>
 <p>Bring a saree swatch, your muhurtham and a photograph of the venue. We’ll work out what to hang, what to carry and which flowers are in season.</p>
 <a className="under" target="_blank" rel="noopener" href={mapURL}><MapPin/> Visit the studio <ArrowUpRight/></a>
 </div></section>
 <section id="contact" className="block"><div><h2>Let’s plan<br/><i>your flowers.</i></h2>
 <button className="action" onClick={plan}>Plan an event <ArrowUpRight/></button>
 <a className="under" href={whatsapp('Hello Manikanta! I would like to discuss flowers for my event.')} target="_blank" rel="noopener">WhatsApp <ArrowUpRight/></a></div>
 <div>{answers.map(([q,a])=><details name="faq" key={q}><summary>{q}<Plus/></summary><p>{a}</p></details>)}</div></section>
 <footer><div><a href={mapURL} target="_blank" rel="noopener">{address}<ArrowUpRight/></a><a href="tel:+918121114052"><Phone/>{phone}</a><a href="#home">Back to top <ArrowUp/></a></div><Wordmark/></footer>
 </>
}
function Modal({close,children,title,kind}:{close:()=>void,children:ReactNode,title:string,kind:string}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const d=ref.current!;d.showModal();return()=>d.close()},[])
 return <dialog ref={ref} className={kind} aria-label={title} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
 <div className="inside"><button type="button" className="close" aria-label="Close" onClick={close}><X/></button>{children}</div>
 </dialog>
}
function Film(){
 const ref=useRef<HTMLVideoElement>(null)
 const [muted,mute]=useState(false)
 return <><video playsInline controls autoPlay onVolumeChange={()=>mute(!!ref.current?.muted)} ref={ref} src="/media/atelier.mp4" poster="/media/event0.webp" aria-label="From stringing jasmine to a palace reception, a wedding flower concept film with instrumental music"/>
 <div className="filmfoot"><i>Manikanta in motion</i><button onClick={()=>{if(ref.current)ref.current.muted=!muted}}>{muted?<VolumeX/>:<Volume2/>}{muted?'Sound off':'Sound on'}</button></div></>
}
type Brief={customer:string,occasion:string,date:string,venue:string,guests:string,budget:string,notes:string}
const blank:Brief={customer:'',occasion:'Weddings',date:'',venue:'',guests:'',budget:'',notes:''}
function Enquiry({brief,edit,ids,palette,remove,removePalette}:{brief:Brief,edit:(v:Brief)=>void,ids:number[],palette:Mix|null,remove:(n:number)=>void,removePalette:()=>void}){
 const [draft,setDraft]=useState('')
 const [copied,copy]=useState(false)
 const now=new Date()
 const today=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
 function control(key:keyof Brief){return {name:key,value:brief[key],onChange:(e:{target:{value:string}})=>edit({...brief,[key]:e.target.value})}}
 function send(e:FormEvent){e.preventDefault()
  const v=brief
  const message=['Hello Manikanta, I’m '+v.customer.trim()+'. Could you check availability for my event?','Occasion: '+v.occasion,
  v.date&&'Date: '+new Date(v.date+'T12:00').toLocaleDateString('en-IN',{dateStyle:'long'}),v.venue.trim()&&'Venue: '+v.venue.trim(),v.guests&&'Guests: '+v.guests,v.budget&&'Flower budget: '+v.budget,
  palette&&'Flower Lab: '+describe(palette),...ids.map(id=>'Look: '+looks[id].name),v.notes.trim()].filter(Boolean).join('\n')
  setDraft(message);copy(false);window.open(whatsapp(message),'_blank','noopener,noreferrer')
 }
 useEffect(()=>{setDraft('')},[brief,ids,palette])
 return <form onSubmit={send} autoComplete="off">
 <h2>Plan an event</h2><p>Share your plans with our florist. We’ll confirm your date and quote on WhatsApp.</p>
 {(ids.length>0||palette)&&<div className="includes">
 {ids.map(id=><button type="button" key={id} aria-label={'Remove '+looks[id].name} onClick={()=>remove(id)}>{looks[id].name}<X/></button>)}
 {palette&&<button type="button" onClick={removePalette}>{describe(palette)} <X/></button>}</div>}
 <div className="fields">
 <label>Your name *<input {...control('customer')} required pattern=".*\S.*" maxLength={65} autoComplete="name" placeholder="Full name…"/></label>
 <label>Occasion *<select {...control('occasion')} required>{[...events,'Other'].map(e=><option key={e}>{e}</option>)}</select></label>
 <label>Event date<input type="date" {...control('date')} min={today}/></label>
 <label>Venue or city<input {...control('venue')} maxLength={120} placeholder="Hyderabad…"/></label>
 <label>Guests<input {...control('guests')} type="number" min="1" max="100000" inputMode="numeric" placeholder="Around 200…"/></label>
 <label>Flower budget<select {...control('budget')}><option value="">Still deciding</option>{budgets.map(b=><option key={b}>{b}</option>)}</select></label>
 </div>
 <label>Special requests<textarea {...control('notes')} maxLength={500} rows={2} placeholder="Your muhurtham, colours or favourite flowers…"/></label>
 <button className="action">Continue to WhatsApp <ArrowUpRight/></button>
 <small>Review your message in WhatsApp and tap Send to enquire.</small>
 {draft&&<div className="backup" aria-live="polite"><p>WhatsApp didn’t open? Call <a href="tel:+918121114052">{phone}</a> or <button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(draft);copy(true)}catch{document.querySelector<HTMLTextAreaElement>('.backup textarea')?.select()}}}>{copied?'copied':'copy the enquiry'}</button>.</p><textarea value={draft} aria-label="Enquiry message" readOnly/></div>}
 </form>
}
function App(){
 const [panel,open]=useState<Panel>(null)
 const [saved,persist]=remembered<number[]>('looks',[])
 const [palette,keep]=remembered<Mix|null>('mix',null)
 const [mix,setMix]=useState<Mix>(palette??initialMix)
 const [view,setView]=useState<Look[]>(looks),[index,setIndex]=useState(0)
 const [brief,edit]=useState<Brief>(blank)
 const [ids,include]=useState<number[]>([])
 const [omit,setOmit]=useState(false)
 const close=useCallback(()=>open(null),[])
 const save=(i:number)=>persist(saved.includes(i)?saved.filter(k=>k!==i):[...saved,i])
 const show=(set:Look[],i:number)=>{setIndex(i);setView(set);open('photo')}
 const plan=(pick?:Look)=>{
  include(pick?[...new Set([pick.id,...saved])]:saved)
  if(pick)edit({...brief,occasion:pick.event})
  else if(saved.length===1&&brief.occasion==='Weddings')edit({...brief,occasion:looks[saved[0]].event})
  setOmit(false);open('plan')
 }
 const move=(n:number)=>setIndex(i=>(i+n+view.length)%view.length)
 useEffect(()=>{
  if(panel!=='photo')return
  const navigate=(e:KeyboardEvent)=>{
   if(e.key==='ArrowRight'||e.key==='ArrowLeft')setIndex(i=>(i+(e.key==='ArrowRight'?1:-1)+view.length)%view.length)
  }
  window.addEventListener('keydown',navigate)
  return ()=>window.removeEventListener('keydown',navigate)
 },[panel,view.length])
 const selected=view[index]
 const count=saved.length+Number(!!palette)
 const savedList=saved.map(k=>looks[k])
 return <>
 <a className="skip" href="#collection">Skip to collection</a>
 <main><Hero plan={()=>plan()} film={()=>open('film')} open={open} saved={count}/>
 <Collection saved={saved} show={show} save={save}/>
 <Lab mix={mix} setMix={setMix} saved={palette} keep={keep} plan={()=>plan()}/>
 <Studio plan={()=>plan()}/></main>
 {panel&&<Modal key={panel} close={close} title={{film:'Wedding film',menu:'Navigation',photo:'Floral concept',plan:'Plan an event',saved:'Saved ideas'}[panel]} kind={panel}>
 {panel==='menu'&&<nav aria-label="Mobile navigation">{['Collection','Flower Lab','Studio','Contact'].map((v,i)=><a key={v} href={'#'+['collection','lab','studio','contact'][i]} onClick={close}>{v}<ArrowUpRight/></a>)}<button className="action" onClick={()=>plan()}>Plan an event <ArrowUpRight/></button></nav>}
 {panel==='film'&&<Film/>}
 {panel==='saved'&&<div className="saved-list"><h2>Saved ideas</h2>
 {count===0?<><p>Tap a heart in the collection or save a palette in Flower Lab to start your shortlist.</p><a className="under" href="#collection" onClick={close}>Explore the collection <ArrowRight/></a></>:<>
 {savedList.map((l,i)=><div key={l.id}><button onClick={()=>show(savedList,i)}><img width="80" height="68" src={l.image} alt=""/>{l.name}</button><Save saved label={l.name} onClick={()=>save(l.id)}/></div>)}
 {palette&&<div><a href="#lab" onClick={()=>{setMix(palette);close()}}><b style={{backgroundColor:hues[palette.colour]}}/>{describe(palette)}</a><button aria-label="Remove palette" onClick={()=>keep(null)}><X/></button></div>}
 <button className="action" onClick={()=>plan()}>Enquire with these ideas <ArrowUpRight/></button></>}</div>}
 {panel==='photo'&&<div className="viewer">
 <div className="focus-image" {...swipe(move)}><img key={selected.id} width="760" height="504" alt={selected.text} src={selected.image}/>
 {view.length>1&&<><Ring text="Previous look" click={()=>move(-1)}><ArrowLeft/></Ring><Ring text="Next look" click={()=>move(1)}><ArrowRight/></Ring></>}</div>
 <div className="info"><div className="split"><h3 aria-live="polite">{selected.name}</h3><Save saved={saved.includes(selected.id)} label={selected.name} onClick={()=>save(selected.id)}/></div>
 <p>{selected.text}</p><button className="action" onClick={()=>plan(selected)}>Enquire about this look <ArrowUpRight/></button></div></div>}
 {panel==='plan'&&<Enquiry brief={brief} edit={edit} ids={ids} palette={omit?null:palette} remove={i=>include(ids.filter(n=>n!==i))} removePalette={()=>setOmit(true)}/>}
 </Modal>}
 </>
}
createRoot(document.getElementById('root')!).render(<App/>)
import './screens.css'
