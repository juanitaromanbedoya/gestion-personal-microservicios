import { useEffect, useState } from 'react';

// Devuelve true cuando "activo" lleva más de "ms" milisegundos en true.
// Sirve para avisar que el servidor gratuito puede estar despertando.
export default function useDemora(activo, ms = 6000) {
  const [demorado, setDemorado] = useState(false);

  useEffect(() => {
    if (!activo) {
      setDemorado(false);
      return undefined;
    }
    const temporizador = setTimeout(() => setDemorado(true), ms);
    return () => clearTimeout(temporizador);
  }, [activo, ms]);

  return demorado;
}
