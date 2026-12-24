import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import {HomeScreen} from './screens/HomeScreen'
import {FindRideScreen} from './screens/FindRideScreen'
import {RideDetailsScreen} from './screens/RideDetailsScreen'
import {AdvancedSearchScreen} from './screens/AdvancedSearchScreen'
import {OfferRideScreen} from './screens/OfferRideScreen'
import {RideHistoryScreen} from './screens/RideHistoryScreen'
import {Navigation} from './state/NavigationContext'
import {BottomNav} from './components/AppChrome'
const telas={home:HomeScreen,'find-ride':FindRideScreen,'advanced-search':AdvancedSearchScreen,'ride-details':RideDetailsScreen,'offer-ride':OfferRideScreen,history:RideHistoryScreen}
function Demo(){
 const [pilha,set]=useState([{rota:'home'}])
 const [aviso,avisar]=useState(false)
 const atual=pilha.at(-1)
 const Tela=telas[atual.rota]
 const voltar=()=>set(p=>p.length>1?p.slice(0,-1):[{rota:'home'}])
 function navegar(rota,params={}){
  if(!Object.hasOwn(telas,rota)){avisar(true);return}
  set(p=>{
    if(rota==='home')return [{rota}]
    const base=rota==='ride-details' && params.filtros ? [...p.slice(0,-1),{...atual,params:{filtros:params.filtros}}] : p
    return [...base,{rota,params}]
  })
 }
 const substituir=(rota,params)=>set(p=>[...p.slice(0,-2),{rota,params}])
 return <Navigation.Provider value={{atual,navegar,voltar,substituir}}>
   <Tela key={atual.rota}/>
   <BottomNav rotaAtual={atual.rota} onNavegar={navegar}/>
   {aviso&&<div className="limite" onClick={()=>avisar(false)}><div role="dialog" aria-modal="true"><b>Demonstração do UniCarona</b><p>Esta área fica fora da simulação de pedido de carona.</p><button autoFocus onClick={()=>avisar(false)}>Continuar</button></div></div>}
 </Navigation.Provider>
}
createRoot(document.getElementById('app')).render(<Demo/>)


