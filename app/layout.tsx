import type { Metadata } from 'next';
import 'maplibre-gl/dist/maplibre-gl.css';
import './style.css';

export const metadata: Metadata = {
  title: 'Mapiim · Mapa de ocorrências da Grande Manaus',
  applicationName: 'Mapiim',
  description: 'Dados sobre roubo e furto de celulares na Grande Manaus.'
};
export default function Layout({ children }: {children: React.ReactNode}) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
