import { useWindowDimensions } from 'react-native';
import { esWeb, medidas } from '../components/theme';

// Punto de corte del diseño adaptable. El diseño de computador solo aplica en web,
// así el celular (Expo Go) conserva siempre su diseño, sin importar el tamaño de pantalla.
export default function useDisenio() {
  const { width } = useWindowDimensions();
  const esEscritorio = esWeb && width >= medidas.puntoEscritorio;
  return { esWeb, esEscritorio, ancho: width };
}
