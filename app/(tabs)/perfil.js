import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Button from '../../src/components/Button';
import { colores } from '../../src/components/theme';
import { useAuth } from '../../src/context/AuthContext';

export default function PerfilScreen() {
  const { usuario, cerrarSesion } = useAuth();
  const [saliendo, setSaliendo] = useState(false);

  const salir = async () => {
    setSaliendo(true);
    await cerrarSesion(); // Stack.Protected vuelve al login
  };

  return (
    <View style={styles.fondo}>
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
  tarjeta: {
    backgroundColor: colores.superficie,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E4E8EE',
  },
  nombre: { fontSize: 18, fontWeight: '700', color: colores.texto, marginBottom: 10 },
  label: { fontSize: 12, fontWeight: '700', color: colores.textoSuave, textTransform: 'uppercase' },
  correo: { fontSize: 16, color: colores.texto, marginTop: 4 },
});
