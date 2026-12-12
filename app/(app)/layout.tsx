import Explorer from '../explorer';

// O explorador fica no layout para manter o estado ao trocar entre mapa, dados e comunidade.
export default function Layout({children}:{children:React.ReactNode}){
 return <>{children}<Explorer/></>;
}
