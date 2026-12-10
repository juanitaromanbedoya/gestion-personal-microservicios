import { useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import AvisoDemora from '../../src/components/AvisoDemora';
import Button from '../../src/components/Button';
import Message from '../../src/components/Message';
import { colores, contenidoEscritorio, tarjeta, tipografia } from '../../src/components/theme';
import useDisenio from '../../src/hooks/useDisenio';
import { compartirArchivo, descargarReportePersonas } from '../../src/services/reportesService';

const esWeb = Platform.OS === 'web';

export default function ReporteScreen() {
  const { esEscritorio } = useDisenio();
  const [descargando, setDescargando] = useState(false);
  const [archivo, setArchivo] = useState(null); // último PDF descargado
  const [error, setError] = useState(null);

  const abrir = async (pdf) => {
    try {
      await compartirArchivo(pdf);
    } catch (e) {
      setError(`El PDF se descargó, pero no se pudo abrir: ${e.message}`);
    }
  };

  const generar = async () => {
    setDescargando(true);
    setError(null);
    try {
      const pdf = await descargarReportePersonas();
      setArchivo(pdf);
      setDescargando(false);
      await abrir(pdf);
    } catch (e) {
      // Un 401 ya cerró la sesión desde el cliente de API.
      if (e.status === 502 || e.status === 503) {
        setError('El servicio de gestión no respondió a tiempo (puede estar despertando). Espera unos segundos y vuelve a intentarlo.');
      } else {
        setError(e.message || 'No se pudo generar el reporte.');
      }
      setDescargando(false);
    }
  };

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={[styles.contenido, esEscritorio && contenidoEscritorio]}>
      <View style={styles.tarjeta}>
        <Text style={styles.titulo}>Reporte de personas</Text>
        <Text style={styles.texto}>
          Genera un PDF con todas las personas activas, sus teléfonos y sus redes sociales.{' '}
          {esWeb
            ? 'Al terminar se abre en una pestaña nueva (o se descarga).'
            : 'Al terminar se abre el menú del sistema para verlo, guardarlo en el teléfono o compartirlo.'}
        </Text>

        {descargando ? (
          <View style={styles.cargando}>
            <ActivityIndicator size="large" color={colores.primario} />
            <Text style={styles.textoCargando}>Generando el reporte…</Text>
            <AvisoDemora activo={descargando} />
          </View>
        ) : (
          <>
            {error ? (
              <View style={styles.error}>
                <Message texto={error} />
                <Button title="Reintentar" onPress={generar} />
              </View>
            ) : (
              <Button title="Generar reporte PDF" onPress={generar} />
            )}

            {archivo && !error ? (
              <View style={styles.listo}>
                <Message tipo="exito" texto="Reporte descargado." />
                <Text style={styles.nombreArchivo}>{archivo.name}</Text>
                <Button
                  title={esWeb ? 'Abrir de nuevo' : 'Abrir o compartir de nuevo'}
                  variant="secundario"
                  onPress={() => abrir(archivo)}
                />
              </View>
            ) : null}
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colores.fondo },
  contenido: { padding: 16 },
  tarjeta: { ...tarjeta, padding: 20 },
  titulo: { ...tipografia.titulo, fontSize: 20, marginBottom: 6 },
  texto: { ...tipografia.subtitulo, marginBottom: 16 },
  cargando: { alignItems: 'center', paddingVertical: 20 },
  textoCargando: { marginTop: 12, fontSize: 15, color: colores.texto },
  error: { marginTop: 4 },
  listo: { marginTop: 20 },
  nombreArchivo: { fontSize: 13, color: colores.textoSuave, marginBottom: 6 },
});
