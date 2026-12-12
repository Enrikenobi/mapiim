import type {MetadataRoute} from 'next';
import {bairros} from '../lib/bairros';
import {site} from '../lib/site';

export default function sitemap():MetadataRoute.Sitemap{
 const paginas=['','/mapa','/dados','/comunidade','/sobre','/bairros'].map(p=>({url:site+p,changeFrequency:'monthly' as const,priority:p===''?1:.7}));
 return [...paginas,...bairros().map(b=>({url:`${site}/bairros/${b.slug}`,changeFrequency:'yearly' as const,priority:.8}))];
}
