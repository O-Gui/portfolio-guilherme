import React from 'react'
export function MapaRota(){
 return <svg role="img" aria-label="Trajeto ilustrativo" viewBox="0 0 300 145" style={{width:'100%',borderRadius:12,marginTop:16,background:'#e8eef3'}}>
 <path fill="#cbe1c9" d="M0 15H68V64H0ZM176 97H273V145H176Z"/>
 <path stroke="white" strokeWidth="9" fill="none" d="M-10 16H320M0 65H310M0 112H310M68 0V155M123 0V155M188 0V155M241 0V155M20 155L220 -10M148 155L310 17"/>
 <path d="M42 112H76L133 65H188V16H261" stroke="#f28c18" fill="none" strokeWidth="5" strokeLinejoin="round"/>
 <g stroke="white" strokeWidth="3"><circle cx="42" cy="112" r="9" fill="#16a34a"/><circle cx="261" cy="16" r="9" fill="#dc2626"/></g>
 <text x="290" y="136" textAnchor="end" fontSize="11" fill="#405673">Trajeto ilustrativo</text></svg>
}
