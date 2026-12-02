// Painel de números-chave — 5 cartões com faixas de cores distintas (estilo Skip)
export default function Contadores({
  totalEfetivo, totalEb, totalPm, totalMulheres, totalLeaving, totalMissoes, totalRetornados, logado, aoVerRetornados
}) {
  const pct = parte => (totalEfetivo > 0 ? Math.round((parte / totalEfetivo) * 100) : 0)

  return (
    <section className="contadores contadores-com-retornados" style={{gridTemplateColumns:"repeat(auto-fit,minmax(min(100%, 160px),1fr))"}}>
      <div className="contador acc-ciano">
        <span className="rotulo">🌐 Total Desdobrado</span>
        <span className="valor">{totalEfetivo}</span>
        <span className="contexto">Em {totalMissoes} missões da ONU</span>
      </div>
      <div className="contador acc-azul">
        <span className="rotulo">⚓ Militares do EB</span>
        <span className="valor">{totalEb}</span>
        <span className="contexto">{pct(totalEb)}% do efetivo total</span>
      </div>
      <div className="contador acc-roxo">
        <span className="rotulo">🛡️ Policiais Militares</span>
        <span className="valor">{totalPm}</span>
        <span className="contexto">{pct(totalPm)}% do efetivo total</span>
      </div>
      <div className="contador acc-rosa">
        <span className="rotulo">♀ Mulheres Desdobradas</span>
        <span className="valor">{totalMulheres}</span>
        <span className="contexto">{pct(totalMulheres)}% do total (Meta ONU)</span>
      </div>
      <div className="contador acc-laranja">
        <span className="rotulo">⏳ Em Leaving Agora</span>
        <span className="valor">{totalLeaving}</span>
        <span className="contexto">Desmobilização ou transição</span>
      </div>
      <div className="contador acc-ciano" style={{borderTopColor:'#2DD4BF'}}>
        <span className="rotulo">↩ Retornados – 15 dias</span>
        <span className="valor" style={{color:'#5EEAD4'}}>{totalRetornados ?? '—'}</span>
        {logado ? <button type="button" className="contexto" onClick={aoVerRetornados} style={{background:'none',border:0,padding:0,color:'#5EEAD4',cursor:'pointer',textDecoration:'underline',font:'inherit',fontSize:12}}>Visualizar militares →</button> : <span className="contexto">Últimos 15 dias corridos</span>}
      </div>
    </section>
  )
}