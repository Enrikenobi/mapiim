import type {Metadata} from 'next';
import Link from 'next/link';
import Topo from '../topo';
import Rodape from '../rodape';
import {colors} from '../cores';
import {anuario,faixas,ibge,repositorio} from '../fontes';
import {silhueta} from '../../lib/silhueta';

export const metadata:Metadata={
 title:'Sobre os dados · Mapiim',
 description:'De onde vêm as faixas de roubo a transeunte dos bairros de Manaus, como o Mapiim as lê e o que elas não dizem.'
};

export default function Sobre(){
 const {porFaixa}=silhueta();
 return <>
 <Topo/>
 <main className="sobre">
  <h1>Sobre os dados</h1>
  <p className="lead">O Mapiim reúne três camadas que não se misturam: faixas oficiais por bairro, indicadores oficiais de celulares por município e relatos voluntários da comunidade.</p>

  <h2>Os números são intervalos</h2>
  <p>O <a href={anuario}>mapa 4 do Anuário de Segurança Pública 2026 da SSP-AM</a>, na página 60, agrupa os roubos a transeunte registrados em 2025 em seis faixas. O documento não informa a contagem exata de cada bairro, só a faixa em que ele ficou.</p>
  <table>
   <caption>Bairros de Manaus em cada faixa de registros, 2025</caption>
   <thead><tr><th scope="col">Registros no bairro</th><th scope="col">Bairros</th></tr></thead>
   <tbody>{faixas.map((f,i)=><tr key={f}><td><i style={{background:colors[i]}}/>{f}</td><td>{porFaixa[i]}</td></tr>)}</tbody>
  </table>

  <h2>Como a faixa chega ao bairro</h2>
  <p>A equipe associou as cores e siglas do mapa da SSP-AM aos <a href={ibge}>limites dos 63 bairros do IBGE, Censo 2022</a>. Essa transcrição é preliminar e pode receber correções. O <a href={repositorio+'/blob/main/scripts/bairros.py'}>script da extração</a> está no repositório.</p>

  <h2>O que a cor não diz</h2>
  <p>A cor representa o total registrado no bairro inteiro. Ela não mede o risco individual, a circulação de pessoas nem o número de roubos em uma rua. Uma rua dentro de um bairro pode ter outra realidade. Ausência de dados não significa ausência de ocorrências.</p>

  <h2>Indicadores de celulares</h2>
  <p>A seção <Link href="/dados">Dados</Link> mostra contagens mensais de roubo de celular divulgadas pela SSP-AM e a taxa anual de aparelhos roubados ou furtados do Fórum Brasileiro de Segurança Pública. A taxa anual combina roubo e furto. As contagens mensais abrangem apenas roubos.</p>

  <h2>Relatos e privacidade</h2>
  <p>O formulário da <Link href="/comunidade">Comunidade</Link> não pede nome, telefone, IMEI, endereço nem texto livre. O navegador arredonda a localização e o banco guarda só uma célula aproximada. A equipe revisa cada envio.</p>
  <p>Depois que o mês termina, só são publicados grupos com pelo menos cinco relatos aprovados na mesma célula, município, mês e tipo de ocorrência. Os relatos não substituem o boletim de ocorrência.</p>

  <h2>Encontrou um erro?</h2>
  <p><a href={repositorio+'/issues/new'}>Abra uma issue no GitHub</a> com o bairro ou município, o período, a página e o link da fonte pública. Não envie dados pessoais nem locais exatos de vítimas.</p>
 </main>
 <Rodape/>
 </>;
}
