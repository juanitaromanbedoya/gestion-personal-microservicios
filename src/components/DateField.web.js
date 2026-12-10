import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import CampoMarco from './CampoMarco';
import { colores, tipografia } from './theme';

// Versión web de DateField.js (Metro la usa automáticamente en el navegador).
// Usa el <input type="date"> del navegador. Recibe y entrega 'AAAA-MM-DD'; no permite fechas futuras.

// Hoy en hora local como 'AAAA-MM-DD' (toISOString pasaría a UTC y podría correr un día).
function hoyComoTexto() {
  const hoy = new Date();
  const mm = String(hoy.getMonth() + 1).padStart(2, '0');
  const dd = String(hoy.getDate()).padStart(2, '0');
  return `${hoy.getFullYear()}-${mm}-${dd}`;
}

export default function DateField({ label, value, onChange, error }) {
  const maximo = hoyComoTexto();
  const [enfocado, setEnfocado] = useState(false);

  const cambiar = (evento) => {
    const texto = evento.target.value; // '' o 'AAAA-MM-DD'
    // Si escriben a mano una fecha futura, se ajusta a hoy (el formato permite comparar como texto).
    onChange(texto && texto > maximo ? maximo : texto);
  };

  return (
    <View style={styles.contenedor}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <CampoMarco enfocado={enfocado} error={Boolean(error)} style={styles.campo}>
        <input
          type="date"
          value={value || ''}
          max={maximo}
          onChange={cambiar}
          onFocus={() => setEnfocado(true)}
          onBlur={() => setEnfocado(false)}
          aria-label={label || 'Fecha'}
          style={styles.input}
        />
      </CampoMarco>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { marginBottom: 16 },
  label: { ...tipografia.label, marginBottom: 6 },
  campo: { paddingHorizontal: 12, justifyContent: 'center' },
  // Estilo del elemento <input> del navegador: solo propiedades CSS válidas.
  input: {
    width: '100%',
    height: 42,
    borderWidth: 0,
    outlineStyle: 'none',
    backgroundColor: 'transparent',
    fontSize: 16,
    fontFamily: 'inherit',
    color: colores.texto,
    cursor: 'pointer',
  },
  error: { color: colores.error, fontSize: 13, marginTop: 4 },
});
