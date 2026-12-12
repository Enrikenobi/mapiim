'use client';
import { FormEvent, useState } from 'react';
import Marca from '../marca';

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
  return <><Marca moderacao/><main className="moderacao card"><h1>Moderação</h1>
    {!auth && <form onSubmit={login}><label>Usuário<input name="usuario" required autoComplete="username"/></label>
      <label>Senha<input name="senha" type="password" required autoComplete="current-password"/></label><button>Entrar</button></form>}
    {auth && <div className="actions"><button onClick={()=>void run(()=>load(auth))}>Atualizar fila</button>
      <button onClick={()=>{setAuth('');setRows([]);setStatus('');}}>Sair</button></div>}
    <p role="status">{status}</p>
    <ul>{rows.map(row=><li key={row.id}><p>{row.nome} · {row.tipo} · {row.mes.slice(0,7)} · célula {row.gx}/{row.gy}
      {' · recebido em '}{new Date(row.criado).toLocaleString('pt-BR',{timeZone:'America/Manaus'})}</p>
      <div className="actions"><button onClick={()=>void run(()=>decide(row.id,'aprovado'))}>Aprovar</button>
      <button onClick={()=>void run(()=>decide(row.id,'rejeitado'))}>Rejeitar</button></div></li>)}</ul>
    {rows.length===100 && <button onClick={()=>void run(()=>load(auth,rows.at(-1)!.id))}>Página seguinte</button>}
  </main></>;
}
