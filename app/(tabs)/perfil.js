import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Button from '../../src/components/Button';
import { colores, contenidoEscritorio, tarjeta } from '../../src/components/theme';
import useDisenio from '../../src/hooks/useDisenio';
import { useAuth } from '../../src/context/AuthContext';

export default function PerfilScreen() {
  const { usuario, cerrarSesion } = useAuth();
  const { esEscritorio } = useDisenio();
  const [saliendo, setSaliendo] = useState(false);

  const salir = async () => {
    setSaliendo(true);
    await cerrarSesion(); // Stack.Protected vuelve al login
  };

  return (
    <View style={[styles.fondo, esEscritorio && contenidoEscritorio]}>
      <View style={styles.tarjeta}>
        {usuario?.nombre ? <Text style={styles.nombre}>{usuario.nombre}</Text> : null}
        <Text style={styles.label}>Correo</Text>
        <Text style={styles.correo}>{usuario?.correo || 'Cargando…'}</Text>
      </View>
      <Button title="Cerrar sesión" variant="secundario" onPress={salir} loading={saliendo} />
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colores.fondo, padding: 16 },
  tarjeta: { ...tarjeta, padding: 20, marginBottom: 16 },
  nombre: { fontSize: 18, fontWeight: '700', color: colores.texto, marginBottom: 10 },
  label: { fontSize: 12, fontWeight: '700', color: colores.textoSuave, textTransform: 'uppercase' },
  correo: { fontSize: 16, color: colores.texto, marginTop: 4 },
});
