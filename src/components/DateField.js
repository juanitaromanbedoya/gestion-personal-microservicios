import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import Ionicons from '@expo/vector-icons/Ionicons';
import CampoMarco from './CampoMarco';
import { colores, radioControl, tipografia, web } from './theme';

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const FECHA_INICIAL = new Date(2000, 0, 1); // donde abre el selector si aún no hay fecha

// Date (hora local) → 'AAAA-MM-DD'. No se usa toISOString porque pasa a UTC y puede correr un día.
export function aTextoFecha(fecha) {
  const mm = String(fecha.getMonth() + 1).padStart(2, '0');
  const dd = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mm}-${dd}`;
}

// 'AAAA-MM-DD' → Date en hora local (o null).
function aFecha(texto) {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto || '');
  return partes ? new Date(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3])) : null;
}

function finDeHoy() {
  const hoy = new Date();
  hoy.setHours(23, 59, 59, 999);
  return hoy;
}

/**
 * Campo de fecha con selector nativo. Recibe y entrega el valor como 'AAAA-MM-DD'.
 * No permite fechas futuras (maximumDate = hoy).
 */
export default function DateField({ label, value, onChange, error, placeholder = 'Elegir fecha' }) {
  const [abiertoIOS, setAbiertoIOS] = useState(false);
  const [abiertoAndroid, setAbiertoAndroid] = useState(false); // solo para el estilo de foco
  const fecha = aFecha(value);

  const elegir = (seleccionada) => {
    if (!seleccionada) return;
    const limite = finDeHoy();
    onChange(aTextoFecha(seleccionada > limite ? new Date() : seleccionada));
  };

  const abrir = () => {
    if (Platform.OS === 'android') {
      // En Android el selector es un diálogo del sistema.
      setAbiertoAndroid(true);
      DateTimePickerAndroid.open({
        value: fecha ?? FECHA_INICIAL,
        mode: 'date',
        maximumDate: new Date(),
        onChange: (evento, seleccionada) => {
          setAbiertoAndroid(false);
          if (evento.type === 'set') elegir(seleccionada);
        },
      });
    } else {
      if (!fecha) elegir(FECHA_INICIAL);
      setAbiertoIOS((v) => !v);
    }
  };

  const texto = fecha ? `${fecha.getDate()} ${MESES[fecha.getMonth()]} ${fecha.getFullYear()}` : placeholder;

  return (
    <View style={styles.contenedor}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      {/* Con el selector abierto se marca como enfocado (borde azul y halo, igual que los demás campos). */}
      <CampoMarco enfocado={abiertoIOS || abiertoAndroid} error={Boolean(error)} style={styles.marco}>
        <Pressable
          onPress={abrir}
          style={({ pressed }) => [styles.campo, pressed && styles.presionado]}
          accessibilityRole="button"
          accessibilityLabel={`${label || 'Fecha'}: ${fecha ? texto : 'sin elegir'}`}
        >
          <Text style={[styles.valor, !fecha && styles.placeholder]}>{texto}</Text>
          <Ionicons name="calendar-outline" size={20} color={colores.textoSuave} />
        </Pressable>
      </CampoMarco>

      {Platform.OS === 'ios' && abiertoIOS ? (
        <View style={styles.selectorIOS}>
          <DateTimePicker
            value={fecha ?? FECHA_INICIAL}
            mode="date"
            display="spinner"
            maximumDate={new Date()}
            locale="es-ES"
            onChange={(_evento, seleccionada) => elegir(seleccionada)}
          />
          <Pressable onPress={() => setAbiertoIOS(false)} style={styles.listo} hitSlop={8}>
            <Text style={styles.listoTexto}>Listo</Text>
          </Pressable>
        </View>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { marginBottom: 16 },
  label: { ...tipografia.label, marginBottom: 6 },
  marco: { overflow: 'hidden' },
  campo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 11,
    minHeight: 42, // + 2 px de borde = 44 px de área táctil
    ...web.cursor,
  },
  presionado: { backgroundColor: colores.superficieSuave },
  valor: { fontSize: 16, color: colores.texto },
  placeholder: { color: colores.textoSuave },
  selectorIOS: {
    backgroundColor: colores.superficie,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: radioControl,
    marginTop: 8,
  },
  listo: { alignSelf: 'flex-end', paddingHorizontal: 14, paddingVertical: 8 },
  listoTexto: { color: colores.primario, fontWeight: '700', fontSize: 15 },
  error: { color: colores.error, fontSize: 13, marginTop: 4 },
});
