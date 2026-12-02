import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { formatarData } from '../formatos'
import { Eye } from './IconesAcoes'
import ModalDetalhesMilitar from './ModalDetalhesMilitar'

function intervalo(dias) {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone:'America/Sao_Paulo', year:'numeric', month:'2-digit', day:'2-digit' }).formatToParts(new Date())
  const v = k => Number(p.find(x => x.type === k).value)
  const fim = new Date(Date.UTC(v('year'), v('month')-1, v('day')))
  const inicio = new Date(fim)
  inicio.setUTCDate(inicio.getUTCDate() - dias + 1)
  return [inicio.toISOString().slice(0,10), fim.toISOString().slice(0,10)]
}
export default function ModalRetornados({ aoFechar }) {
  const navegar = useNavigate()
  const [dias,setDias] = useState(15)
  const [rows,setRows] = useState([])
  const [missoes,setMissoes] = useState([])
  const [busca,setBusca] = useState('')
  const [missao,setMissao] = useState('')
  const [detalhe,setDetalhe] = useState(null)
  const [podeEditar,setPodeEditar] = useState(false)
  const [carregando,setCarregando] = useState(true)
  const [erro,setErro] = useState('')
  useEffect(() => {
    let ativo = true
    async function carregar() {
      setCarregando(true);setErro('');setRows([]);setDetalhe(null)
      try {
        const {data:u,error:eu} = await supabase.auth.getUser()
        if(eu || !u?.user) throw new Error('Entre no sistema para consultar os retornados.')
        const [inicio,fim] = intervalo(dias)
        const [m,p] = await Promise.all([
          supabase.from('missoes').select('id,sigla').order('sigla'),
          supabase.from('perfis').select('nivel').eq('id',u.user.id).maybeSingle()
        ])
        if(m.error) throw m.error
        const registros=[]
        for(let i=0;;i+=500){
          const {data,error}=await supabase.from('desdobrados').select('*').eq('situacao','Retornou').gte('data_retorno_real',inicio).lte('data_retorno_real',fim).order('data_retorno_real',{ascending:false}).order('id').range(i,i+499)
          if(error) throw error
          registros.push(...(data||[]));if((data||[]).length<500) break
        }
        if(ativo){setRows(registros);setMissoes(m.data||[]);setPodeEditar(!p.error&&['admin','super_admin'].includes(p.data?.nivel))}
      } catch(e){if(ativo)setErro(e.message||'Erro ao consultar retornados.')}
      finally{if(ativo)setCarregando(false)}
    }
    carregar();return()=>{ativo=false}
  },[dias])
  useEffect(()=>{const fechar=e=>{if(e.key==='Escape'){if(detalhe)setDetalhe(null);else aoFechar()}};window.addEventListener('keydown',fechar);return()=>window.removeEventListener('keydown',fechar)},[detalhe,aoFechar])
  const sigla=id=>missoes.find(m=>m.id===id)?.sigla||'—'
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  const lista=rows.filter(r=>(!missao||r.missao_id===missao)&&norm([r.nome_guerra,r.nome_completo,r.posto_graduacao,sigla(r.missao_id)].join(' ')).includes(norm(busca)))
  const indicadores=[['Total',rows.length,'#5EEAD4'],['EB',rows.filter(r=>r.tipo==='Militar do EB').length,'#62C879'],['PM',rows.filter(r=>r.tipo==='Policial Militar').length,'#60A5FA'],['Mulheres',rows.filter(r=>r.genero==='Feminino').length,'#F49AC2']]
  const posto=r=>[r.posto_graduacao,r.tipo==='Militar do EB'?r.qms:r.tipo==='Policial Militar'?'PM'+(r.estado_pm||'').replace(/^PM/i,''):null].filter(Boolean).join(' ')
  return <div className="modal-efetivos" onClick={aoFechar}>
    <div className="modal-efetivos-caixa" role="dialog" aria-modal="true" aria-labelledby="retornados-titulo" onClick={e=>e.stopPropagation()}>
      <div className="modal-cabecalho"><div><h2 id="retornados-titulo" className="modal-sigla">Retornados nos últimos {dias} dias</h2><p className="modal-sub">Retorno real • {intervalo(dias).map(formatarData).join(' a ')}</p></div><button type="button" className="modal-fechar" aria-label="Fechar" onClick={aoFechar}>×</button></div>
      <div className="modal-stats" style={{gridTemplateColumns:'repeat(4,minmax(0,1fr))'}}>{indicadores.map(([label,n,color])=><div key={label}><span className="modal-valor" style={{color}}>{carregando||erro?'—':n}</span><span className="modal-rotulo">{label}</span></div>)}</div>
      <div className="efetivos-filtros">
        <input className="efetivos-busca" aria-label="Buscar militar" placeholder="Buscar militar..." value={busca} onChange={e=>setBusca(e.target.value)}/>
        <select className="efetivos-select" aria-label="Período" value={dias} onChange={e=>{setMissao('');setDias(Number(e.target.value))}}>{[7,15,30,60].map(n=><option key={n} value={n}>{n} dias</option>)}</select>
        <select className="efetivos-select" aria-label="Missão" value={missao} onChange={e=>setMissao(e.target.value)}><option value="">Todas as missões</option>{missoes.filter(m=>rows.some(r=>r.missao_id===m.id)).map(m=><option key={m.id} value={m.id}>{m.sigla}</option>)}</select>
      </div>
      {erro?<p className="aviso-erro">{erro}</p>:carregando?<p className="carregando">Carregando retornados…</p>:<><div className="tabela-wrap"><table className="tabela-efetivos"><thead><tr>{['Posto / Grad.','Nome de guerra','Missão','Retorno real','Ações'].map(t=><th key={t}>{t}</th>)}</tr></thead><tbody>{lista.map(r=><tr key={r.id} className={r.tipo==='Militar do EB'?'linha-efetivo-eb':'linha-efetivo-pm'}><td>{posto(r)}</td><td>{r.nome_guerra}</td><td>{sigla(r.missao_id)}</td><td>{formatarData(r.data_retorno_real)}</td><td><button type="button" className="ef-acao-btn ef-acao-ver" onClick={()=>setDetalhe(r)}><Eye size={15}/> Detalhes</button></td></tr>)}</tbody></table></div>{!lista.length&&<p className="carregando">Nenhum retorno encontrado no período com os filtros atuais.</p>}<p className="ef-contagem">{lista.length} registro(s) encontrado(s)</p></>}
      <div className="me-rodape"><button className="botao-fechar-modal" onClick={aoFechar}>Fechar</button></div>
      {detalhe&&<div onClick={e=>e.stopPropagation()}><ModalDetalhesMilitar detalhe={detalhe} siglaMissao={sigla} podeEditar={podeEditar} aoFechar={()=>setDetalhe(null)} aoEditar={registro=>navegar('/admin',{state:{editarDesdobrado:registro}})}/></div>}
    </div>
  </div>
}
