import type { Metadata } from 'next';
import 'maplibre-gl/dist/maplibre-gl.css';
import './style.css';
import './mapa.css';
import './inicio.css';
import './bairros.css';
import './dados.css';
import {site} from '../lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: 'Mapiim · Mapa de ocorrências da Grande Manaus',
  applicationName: 'Mapiim',
  description: 'Compare faixas de roubo a transeunte nos 63 bairros de Manaus, indicadores municipais de celulares e relatos da comunidade.'
};
export default function Layout({ children }: {children: React.ReactNode}) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
