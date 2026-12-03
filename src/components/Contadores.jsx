// Painel de números-chave — seis cartões compactos
export default function Contadores({
  totalEfetivo, totalEb, totalPm, totalMulheres, totalLeaving, totalMissoes, totalRetornados, logado, aoVerRetornados
}) {
  const pct = parte => (totalEfetivo > 0 ? Math.round((parte / totalEfetivo) * 100) : 0)
  const card = (accent) => ({padding:'9px 12px', ...(accent ? {borderTopColor:accent} : {})})

  return (
    <section className="contadores contadores-com-retornados" style={{gridTemplateColumns:"repeat(auto-fit,minmax(min(100%, 160px),1fr))"}}>
      <div className="contador acc-ciano" style={card('#24549A')}>
        <span className="rotulo">🌐 Total Desdobrado</span>
        <span className="valor" style={{color:'#477FCB'}}>{totalEfetivo}</span>
        <span className="contexto">Em {totalMissoes} missões</span>
      </div>
      <div className="contador acc-azul" style={card('#708238')}>
        <span className="rotulo">🪖 Militares do EB</span>
        <span className="valor" style={{color:'#8EA65A'}}>{totalEb}</span>
        <span className="contexto">{pct(totalEb)}% do efetivo total</span>
      </div>
      <div className="contador acc-roxo" style={card('#70B9F4')}>
        <span className="rotulo">🛡️ Policiais Militares</span>
        <span className="valor" style={{color:'#70B9F4'}}>{totalPm}</span>
        <span className="contexto">{pct(totalPm)}% do efetivo total</span>
      </div>
      <div className="contador acc-rosa" style={card()}>
        <span className="rotulo">♀ Mulheres</span>
        <span className="valor">{totalMulheres}</span>
        <span className="contexto">{pct(totalMulheres)}% do total (Meta ONU)</span>
      </div>
      <div className="contador acc-laranja" style={card()}>
        <span className="rotulo">⏳ Em Leaving</span>
        <span className="valor">{totalLeaving}</span>
        <span className="contexto">{pct(totalLeaving)}% do efetivo total</span>
      </div>
      <div className="contador acc-ciano" style={card('#B9C3D0')}>
        <span className="rotulo">↩ Retornados – 15 dias</span>
        <span className="valor" style={{color:'#D2D9E3'}}>{totalRetornados ?? '—'}</span>
        {logado ? <button type="button" className="contexto" onClick={aoVerRetornados} style={{background:'rgba(210,217,227,0.10)',border:'1px solid #657386',borderRadius:6,padding:'3px 12px',color:'#D2D9E3',cursor:'pointer',fontSize:11,fontWeight:600,alignSelf:'center',textDecoration:'none',textTransform:'none'}}>visualizar</button> : <span className="contexto">Últimos 15 dias corridos</span>}
      </div>
    </section>
  )
}
