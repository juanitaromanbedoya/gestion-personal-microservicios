import { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Button from '../../src/components/Button';
import Cargando from '../../src/components/Cargando';
import ErrorConReintento from '../../src/components/ErrorConReintento';
import PersonaCard from '../../src/components/PersonaCard';
import PersonaFormModal from '../../src/components/PersonaFormModal';
import { colores } from '../../src/components/theme';
import { avisar, confirmar } from '../../src/utils/dialogos';
import useDisenio from '../../src/hooks/useDisenio';
import { eliminarPersona, listarPersonasCompleto } from '../../src/services/personasService';

export default function PersonasScreen() {
  // En computador (web) la lista va en 2 columnas; en el celular, en una.
  const { esEscritorio } = useDisenio();
  const columnas = esEscritorio ? 2 : 1;
  const [personas, setPersonas] = useState([]);
  const [cargando, setCargando] = useState(true); // primera carga o "Reintentar"
  const [refrescando, setRefrescando] = useState(false); // pull-to-refresh
  const [error, setError] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [eliminandoId, setEliminandoId] = useState(null);

  const cargar = useCallback(async (modo = 'inicial') => {
    if (modo === 'inicial') setCargando(true);
    if (modo === 'refresco') setRefrescando(true);
    try {
      const lista = await listarPersonasCompleto();
      setPersonas(Array.isArray(lista) ? lista : []);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  useEffect(() => {
    cargar('inicial');
  }, [cargar]);

  const confirmarEliminar = async (persona) => {
    const nombre = persona.nombreCompleto || `${persona.primerNombre} ${persona.primerApellido}`;
    const confirmado = await confirmar('¿Seguro?', `Se eliminará a ${nombre}.`, {
      textoConfirmar: 'Eliminar',
      destructivo: true,
    });
    if (!confirmado) return;

    setEliminandoId(persona.id);
    try {
      await eliminarPersona(persona.id);
      await cargar('silencioso');
    } catch (e) {
      avisar('No se pudo eliminar', e.message);
    } finally {
      setEliminandoId(null);
    }
  };

  const alCrear = async (persona, fallos) => {
    setModalVisible(false);
    await cargar('silencioso');
    if (fallos.length > 0) {
      avisar(
        'Persona creada con avisos',
        `${persona.nombreCompleto || 'La persona'} se guardó, pero esto no se pudo agregar:\n\n${fallos.join('\n')}`
      );
    }
  };

  let contenido;
  if (cargando) {
    contenido = <Cargando texto="Cargando personas…" />;
  } else if (error && personas.length === 0) {
    contenido = <ErrorConReintento mensaje={error} onReintentar={() => cargar('inicial')} />;
  } else {
    contenido = (
      <FlatList
        // FlatList exige volver a montarse cuando cambia numColumns.
        key={`columnas-${columnas}`}
        numColumns={columnas}
        data={personas}
        keyExtractor={(p) => String(p.id)}
        renderItem={({ item }) => (
          <PersonaCard
            persona={item}
            onEliminar={confirmarEliminar}
            eliminando={eliminandoId === item.id}
            style={esEscritorio && styles.celdaEscritorio}
          />
        )}
        columnWrapperStyle={esEscritorio ? styles.filaEscritorio : undefined}
        contentContainerStyle={[
          styles.lista,
          esEscritorio && styles.listaEscritorio,
          personas.length === 0 && styles.listaVacia,
        ]}
        refreshControl={
          <RefreshControl refreshing={refrescando} onRefresh={() => cargar('refresco')} colors={[colores.primario]} tintColor={colores.primario} />
        }
        ListHeaderComponent={
          error ? (
            <View style={styles.avisoError}>
              <Text style={styles.textoError}>{error}</Text>
              <Button title="Reintentar" variant="secundario" onPress={() => cargar('refresco')} />
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.vacio}>
            <Text style={styles.vacioTitulo}>Aún no hay personas</Text>
            <Text style={styles.vacioTexto}>Agrega la primera con el botón “Nueva persona”.</Text>
          </View>
        }
      />
    );
  }

  return (
    <View style={styles.fondo}>
      <View style={[styles.barra, esEscritorio && styles.barraEscritorio]}>
        <Text style={styles.contador}>{cargando ? ' ' : `${personas.length} persona${personas.length === 1 ? '' : 's'}`}</Text>
        <View style={styles.botonNueva}>
          <Button title="+ Nueva persona" onPress={() => setModalVisible(true)} />
        </View>
      </View>

      {contenido}

      <PersonaFormModal visible={modalVisible} onCerrar={() => setModalVisible(false)} onCreada={alCrear} />
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colores.fondo },
  barra: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 6,
  },
  contador: { fontSize: 14, color: colores.textoSuave },
  botonNueva: { minWidth: 160 },
  lista: { padding: 16, paddingTop: 8 },
  // Solo computador (web)
  barraEscritorio: { paddingHorizontal: 24, paddingTop: 18, paddingBottom: 8 },
  listaEscritorio: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 32 },
  filaEscritorio: { gap: 16 },
  // Mitad del ancho cada una; con número impar, la última no se estira.
  celdaEscritorio: { flexBasis: 0, flexGrow: 1, maxWidth: 'calc(50% - 8px)', marginBottom: 16 },
  listaVacia: { flexGrow: 1, justifyContent: 'center' },
  avisoError: { backgroundColor: colores.errorFondo, borderRadius: 8, padding: 12, marginBottom: 12 },
  textoError: { color: colores.error, fontSize: 14 },
  vacio: { alignItems: 'center', padding: 24 },
  vacioTitulo: { fontSize: 17, fontWeight: '700', color: colores.texto, marginBottom: 6 },
  vacioTexto: { fontSize: 14, color: colores.textoSuave, textAlign: 'center' },
});
