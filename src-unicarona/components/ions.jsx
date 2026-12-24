import React from 'react'
import icons from './Ionicons.json'
export function Ionicons({name,size,color}){
 return <span aria-hidden="true" style={{fontFamily:'Ionicons',fontSize:size,lineHeight:1,color,display:'inline-block',width:size,height:size}}>{String.fromCodePoint(icons[name])}</span>
}
