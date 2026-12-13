/** Compara nomes sem acento nem caixa: "são jorge" encontra "São Jorge". */
export const normalizar=(s:string)=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();

type Item={id:string;nome:string};
export type Filtro<T>={bairro:T}|{busca:string}|{faixa:number};

/** Lê /mapa?bairro=1302603001, ?busca=centro e ?faixa=5.
 * Um id de bairro ou uma busca com um único resultado abre o bairro; uma faixa fora de 0 a 5 vira -1 (todas). */
export function filtroDaUrl<T extends Item>(search:string,bairros:T[]):Filtro<T>{
 const q=new URLSearchParams(search),f=Number(q.get('faixa'));
 const bairro=bairros.find(b=>b.id===q.get('bairro'));
 if(bairro)return {bairro};
 const busca=q.get('busca')?.trim()||'';
 const achados=busca?bairros.filter(b=>normalizar(b.nome).includes(normalizar(busca))):[];
 if(achados.length===1)return {bairro:achados[0]};
 if(busca)return {busca};
 return {faixa:q.has('faixa')&&f>=0&&f<6?f:-1};
}
