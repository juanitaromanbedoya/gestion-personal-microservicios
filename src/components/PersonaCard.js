import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { colores } from './theme';

function nombreDe(persona) {
  return (
    persona.nombreCompleto ||
    [persona.primerNombre, persona.segundoNombre, persona.primerApellido, persona.segundoApellido]
      .filter(Boolean)
      .join(' ')
  );
}

export default function PersonaCard({ persona, onEliminar, eliminando }) {
  const telefonos = (persona.telefonos || []).filter((t) => t.activo !== 0);
  const perfiles = persona.perfilesSociales || [];
  const detalles = [
    persona.edad != null ? `${persona.edad} años` : null,
    persona.ciudadDomicilio,
    persona.fechaNacimiento ? `Nació el ${String(persona.fechaNacimiento).slice(0, 10)}` : null,
  ].filter(Boolean);

  return (
    <View style={styles.tarjeta}>
      <View style={styles.encabezado}>
        <View style={styles.flex}>
          <Text style={styles.nombre}>{nombreDe(persona)}</Text>
          <Text style={styles.detalle}>{detalles.join(' · ')}</Text>
        </View>
        <Pressable
          onPress={() => onEliminar(persona)}
          disabled={eliminando}
          hitSlop={8}
          style={({ pressed }) => [styles.botonEliminar, pressed && styles.botonEliminarPresionado]}
          accessibilityLabel={`Eliminar a ${nombreDe(persona)}`}
        >
          {eliminando ? (
            <ActivityIndicator size="small" color={colores.error} />
          ) : (
            <Text style={styles.textoEliminar}>Eliminar</Text>
          )}
        </Pressable>
      </View>

      <Text style={styles.seccion}>Teléfonos</Text>
      {telefonos.length === 0 ? (
        <Text style={styles.vacio}>Sin teléfonos</Text>
      ) : (
        telefonos.map((t) => (
          <Text key={t.id} style={styles.item}>
            <Text style={styles.etiqueta}>{t.tipoTelefono}: </Text>
            {t.numeroTelefono}
          </Text>
        ))
      )}

      <Text style={styles.seccion}>Redes sociales</Text>
      {perfiles.length === 0 ? (
        <Text style={styles.vacio}>Sin redes sociales</Text>
      ) : (
        perfiles.map((p) => (
          <Text key={`${p.redSocialId}-${p.usuarioId}`} style={styles.item} numberOfLines={1}>
            <Text style={styles.etiqueta}>{p.redSocial?.nombre || 'Red social'}: </Text>
            {p.urlPerfil ? (
              <Text style={styles.enlace} onPress={() => Linking.openURL(p.urlPerfil).catch(() => {})}>
                {p.urlPerfil}
              </Text>
            ) : (
              'sin dirección'
            )}
          </Text>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: colores.superficie,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E4E8EE',
  },
  encabezado: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 4 },
  flex: { flex: 1, paddingRight: 8 },
  nombre: { fontSize: 17, fontWeight: '700', color: colores.texto },
  detalle: { fontSize: 13, color: colores.textoSuave, marginTop: 2 },
  botonEliminar: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colores.error,
    minWidth: 76,
    alignItems: 'center',
  },
  botonEliminarPresionado: { backgroundColor: colores.errorFondo },
  textoEliminar: { color: colores.error, fontWeight: '600', fontSize: 13 },
  seccion: { fontSize: 12, fontWeight: '700', color: colores.textoSuave, marginTop: 12, marginBottom: 4, textTransform: 'uppercase' },
  item: { fontSize: 14, color: colores.texto, marginBottom: 2 },
  etiqueta: { fontWeight: '600' },
  enlace: { color: colores.primario },
  vacio: { fontSize: 14, color: colores.textoSuave, fontStyle: 'italic' },
});
