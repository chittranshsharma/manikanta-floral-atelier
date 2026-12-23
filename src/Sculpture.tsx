import {useEffect,useRef,useState} from 'react'
import {Rotate3D} from 'lucide-react'
import {describe,type Mix} from './data'
import {garden} from './garden'
export default function Sculpture({mix}:{mix:Mix}){
 const element=useRef<HTMLCanvasElement>(null)
 const scene=useRef<ReturnType<typeof garden>|null>(null)
 const [flat,setFlat]=useState(false)
 useEffect(()=>{
  try{scene.current=garden(element.current!)}catch(err){console.warn('Using the still flower study.',err);setFlat(true)}
  return ()=>scene.current?.dispose()
 },[])
 useEffect(()=>scene.current?.refresh(mix),[mix])
 if(flat)return <><img src={'/media/'+['rosewater','marigold','moon','rosewater'][mix.species]+'.webp'} alt={describe(mix)} style={{filter:'hue-rotate('+[33,0,340,321,47,280][mix.colour]+'deg)',transform:'scale('+(mix.bloom/300+.66)+')'}}/><small>{describe(mix)}</small></>
 return <><canvas aria-label={describe(mix)+'. Use left and right arrow keys to rotate.'} ref={element} tabIndex={0}/><small><Rotate3D size={18}/> Drag to rotate</small></>
}
