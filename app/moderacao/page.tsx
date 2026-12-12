'use client';
import { FormEvent, useState } from 'react';
import {LogOut, RefreshCw, ShieldCheck} from 'lucide-react';
import Topo from '../topo';
import Rodape from '../rodape';

type Row = {id:string; nome:string; tipo:string; mes:string; gx:number;gy:number;criado:string};
export default function Moderacao() {
  const [auth,setAuth] = useState('');
  const [rows,setRows] = useState<Row[]>([]);
  const [status,setStatus] = useState('');
  async function load(token: string, after = '0') {
    const response = await fetch('/api/moderacao?apos='+after,{headers:{Authorization:token}});
    if (!response.ok) { setRows([]); setStatus(response.status===401?'Credenciais inválidas.':'Moderação indisponível.'); return; }
    setAuth(token);
    const queue: Row[] = await response.json();
    setRows(queue); setStatus(queue.length?'':'Nenhum relato pendente nesta página.');
  }
  async function run(action:()=>Promise<void>) {
    try { await action(); } catch { setStatus('Não foi possível conectar.'); }
  }
  function login(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data=new FormData(event.currentTarget);
    const credential = new TextEncoder().encode(data.get('usuario')+':'+data.get('senha'));
    event.currentTarget.reset();
    void run(()=>load('Basic '+btoa(Array.from(credential,byte=>String.fromCharCode(byte)).join(''))));
  }
  async function decide(id:string,estado:string) {
    const response=await fetch('/api/moderacao',{method:'PATCH',headers:{Authorization:auth,'Content-Type':'application/json'},body:JSON.stringify({id,estado})});
    if (response.ok) { setRows(values=>values.filter(row=>row.id!==id)); setStatus('Decisão registrada.'); }
    else { setStatus('Não foi possível registrar a decisão. Atualize a fila.'); }
  }
  return <><Topo/><main className="moderacao">
    <div className="eyebrow"><ShieldCheck size={15} aria-hidden/>Comunidade</div>
    <h1>Moderação</h1>
    {!auth && <form className="cartao" onSubmit={login}><label>Usuário<input name="usuario" required autoComplete="username"/></label>
      <label>Senha<input name="senha" type="password" required autoComplete="current-password"/></label><button className="botao">Entrar</button></form>}
    {auth && <div className="acoesFila"><button className="botao secundario" onClick={()=>void run(()=>load(auth))}><RefreshCw size={17} aria-hidden/>Atualizar fila</button>
      <button className="botao secundario" onClick={()=>{setAuth('');setRows([]);setStatus('');}}><LogOut size={17} aria-hidden/>Sair</button></div>}
    <p className="hint" role="status">{status}</p>
    <ul className="fila">{rows.map(row=><li key={row.id}><p><b>{row.nome}</b> · {row.tipo} · {row.mes.slice(0,7)}
      <small>Célula {row.gx}/{row.gy} · recebido em {new Date(row.criado).toLocaleString('pt-BR',{timeZone:'America/Manaus'})}</small></p>
      <div className="acoesFila"><button className="botao pequeno" onClick={()=>void run(()=>decide(row.id,'aprovado'))}>Aprovar</button>
      <button className="botao pequeno secundario" onClick={()=>void run(()=>decide(row.id,'rejeitado'))}>Rejeitar</button></div></li>)}</ul>
    {rows.length===100 && <button className="botao secundario" onClick={()=>void run(()=>load(auth,rows.at(-1)!.id))}>Página seguinte</button>}
  </main><Rodape/></>;
}
