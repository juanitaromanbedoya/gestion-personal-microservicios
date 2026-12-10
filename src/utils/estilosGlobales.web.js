const ID = 'estilos-globales-app';

// CSS global solo para web, inyectado una sola vez.
// 1) Barras de desplazamiento ocultas en toda la app (html, body, listas, modal...).
//    Solo se ocultan visualmente: la rueda del mouse, el touchpad y el teclado siguen desplazando.
// 2) La página nunca tiene scroll propio: html, body y #root ocupan exactamente la ventana
//    y cada pantalla desplaza su propio contenido (ScrollView o FlatList).
const CSS = `
html, body, #root {
  height: 100%;
  margin: 0;
  overflow: hidden;
  overscroll-behavior: none;
}
#root { min-height: 0; }

* {
  scrollbar-width: none;
  -ms-overflow-style: none;
}
*::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}
`;

export function aplicarEstilosGlobales() {
  if (typeof document === 'undefined') return;
  // Si ya existe (por ejemplo, tras una recarga en caliente), se actualiza en vez de duplicarlo.
  let estilo = document.getElementById(ID);
  if (!estilo) {
    estilo = document.createElement('style');
    estilo.id = ID;
    document.head.appendChild(estilo);
  }
  estilo.textContent = CSS;
}
