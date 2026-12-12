/** "Parque 10 de Novembro" vira "parque-10-de-novembro". Seguro para o navegador. */
export const slug=(nome:string)=>nome.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
