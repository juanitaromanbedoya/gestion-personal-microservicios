import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from './Button';
import FormInput from './FormInput';
import DateField from './DateField';
import Message from './Message';
import AvisoDemora from './AvisoDemora';
import { colores, esWeb, medidas, tarjeta, tipografia, web } from './theme';
import {
  MAX_TELEFONO,
  MAX_TEXTO,
  MAX_URL,
  TIPOS_TELEFONO,
  limpiarTelefono,
  validarFechaNacimiento,
  validarTelefono,
  validarTextoOpcional,
  validarTextoRequerido,
  validarTipoTelefono,
  validarUrl,
  configuracionRed,
  enlaceDePerfil,
  normalizarUsuarioRed,
  validarUsuarioRed,
} from './validaciones';
import {
  crearPerfilSocial,
  crearPersona,
  crearTelefono,
  listarRedesSociales,
} from '../services/personasService';

let siguienteClave = 1;
const nuevaClave = () => siguienteClave++;

function Chip({ texto, activo, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ hovered }) => [styles.chip, hovered && !activo && styles.chipHover, activo && styles.chipActivo]}
    >
      <Text style={[styles.chipTexto, activo && styles.chipTextoActivo]}>{texto}</Text>
    </Pressable>
  );
}

// Contenido del formulario. Se monta cada vez que se abre el Modal, así el estado empieza limpio.
function FormularioPersona({ onCerrar, onCreada }) {
  const [datos, setDatos] = useState({
    primerNombre: '',
    segundoNombre: '',
    primerApellido: '',
    segundoApellido: '',
    fechaNacimiento: '',
    ciudadDomicilio: '',
  });
  const [telefonos, setTelefonos] = useState([]); // [{ clave, numeroTelefono, tipoTelefono }]
  const [perfiles, setPerfiles] = useState([]); // [{ clave, redSocialId, entrada }] (entrada = usuario o enlace)
  const [errores, setErrores] = useState({});
  const [errorApi, setErrorApi] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const [redes, setRedes] = useState([]);
  const [cargandoRedes, setCargandoRedes] = useState(true);
  const [errorRedes, setErrorRedes] = useState(null);

  const cargarRedes = async () => {
    setCargandoRedes(true);
    setErrorRedes(null);
    try {
      const lista = await listarRedesSociales();
      setRedes(Array.isArray(lista) ? lista : []);
    } catch (e) {
      setErrorRedes(e.message);
    } finally {
      setCargandoRedes(false);
    }
  };

  useEffect(() => {
    cargarRedes();
  }, []);

  const cambiar = (campo) => (valor) => setDatos((d) => ({ ...d, [campo]: valor }));

  const cambiarTelefono = (clave, campo, valor) =>
    setTelefonos((lista) => lista.map((t) => (t.clave === clave ? { ...t, [campo]: valor } : t)));
  const cambiarPerfil = (clave, campo, valor) =>
    setPerfiles((lista) => lista.map((p) => (p.clave === clave ? { ...p, [campo]: valor } : p)));

  // GitHub, Instagram y LinkedIn: se escribe solo el usuario. Otras redes: enlace completo.
  const configDe = (p) => configuracionRed(redes.find((r) => r.id === p.redSocialId)?.nombre);

  const cambiarEntradaPerfil = (p, texto) => {
    const config = configDe(p);
    cambiarPerfil(p.clave, 'entrada', config ? normalizarUsuarioRed(texto, config) : texto);
  };

  const elegirRed = (p, redSocialId) => {
    const config = configuracionRed(redes.find((r) => r.id === redSocialId)?.nombre);
    setPerfiles((lista) =>
      lista.map((x) =>
        x.clave === p.clave
          ? { ...x, redSocialId, entrada: config ? normalizarUsuarioRed(x.entrada, config) : x.entrada }
          : x
      )
    );
  };

  // Enlace completo que se envía al backend en urlPerfil.
  const enlaceFinal = (p) => {
    const config = configDe(p);
    return config ? enlaceDePerfil(normalizarUsuarioRed(p.entrada, config), config) : p.entrada.trim();
  };

  const validar = () => {
    const e = {
      primerNombre: validarTextoRequerido(datos.primerNombre, 'El primer nombre'),
      segundoNombre: validarTextoOpcional(datos.segundoNombre),
      primerApellido: validarTextoRequerido(datos.primerApellido, 'El primer apellido'),
      segundoApellido: validarTextoOpcional(datos.segundoApellido),
      fechaNacimiento: datos.fechaNacimiento
        ? validarFechaNacimiento(datos.fechaNacimiento)
        : 'Elige la fecha de nacimiento',
      ciudadDomicilio: validarTextoRequerido(datos.ciudadDomicilio, 'La ciudad'),
    };
    telefonos.forEach((t) => {
      e[`tel-num-${t.clave}`] = validarTelefono(t.numeroTelefono);
      e[`tel-tipo-${t.clave}`] = validarTipoTelefono(t.tipoTelefono);
    });
    const redesUsadas = new Set();
    perfiles.forEach((p) => {
      if (!p.redSocialId) e[`perfil-red-${p.clave}`] = 'Elige una red social';
      else if (redesUsadas.has(p.redSocialId)) e[`perfil-red-${p.clave}`] = 'Esa red social ya está en la lista';
      redesUsadas.add(p.redSocialId);
      const config = configDe(p);
      e[`perfil-url-${p.clave}`] = config
        ? validarUsuarioRed(normalizarUsuarioRed(p.entrada, config), config)
        : validarUrl(p.entrada);
    });
    setErrores(e);
    return !Object.values(e).some(Boolean);
  };

  const guardar = async () => {
    setErrorApi(null);
    if (!validar()) {
      setErrorApi({ texto: 'Revisa los campos marcados.' });
      return;
    }

    setGuardando(true);
    let persona;
    try {
      // 1) La persona. Los opcionales vacíos se envían como null.
      const texto = (v) => v.trim() || null;
      persona = await crearPersona({
        primerNombre: datos.primerNombre.trim(),
        segundoNombre: texto(datos.segundoNombre),
        primerApellido: datos.primerApellido.trim(),
        segundoApellido: texto(datos.segundoApellido),
        fechaNacimiento: datos.fechaNacimiento.trim(),
        ciudadDomicilio: datos.ciudadDomicilio.trim(),
      });
    } catch (e) {
      setErrorApi({ texto: e.message, detalles: e.detalles });
      setGuardando(false);
      return;
    }

    // 2) Teléfonos y perfiles. Si alguno falla, la persona ya existe: se informa sin repetirla.
    const fallos = [];
    for (const t of telefonos) {
      try {
        await crearTelefono({
          numeroTelefono: limpiarTelefono(t.numeroTelefono),
          tipoTelefono: t.tipoTelefono,
          usuarioId: persona.id,
        });
      } catch (e) {
        fallos.push(`Teléfono ${t.numeroTelefono}: ${e.message}`);
      }
    }
    for (const p of perfiles) {
      try {
        await crearPerfilSocial({ redSocialId: p.redSocialId, usuarioId: persona.id, urlPerfil: enlaceFinal(p) });
      } catch (e) {
        const nombreRed = redes.find((r) => r.id === p.redSocialId)?.nombre || 'Red social';
        fallos.push(`${nombreRed}: ${e.message}`);
      }
    }

    setGuardando(false);
    onCreada(persona, fallos);
  };

  return (
    <SafeAreaView style={styles.fondo} edges={['top', 'bottom']}>
      <View style={styles.barra}>
        <Text style={styles.tituloBarra}>Nueva persona</Text>
        <Pressable onPress={onCerrar} disabled={guardando} hitSlop={10} style={!guardando && web.cursor}>
          <Text style={[styles.cerrar, guardando && styles.inactivo]}>Cancelar</Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Message texto={errorApi?.texto} detalles={errorApi?.detalles} />

          <Text style={styles.seccion}>Datos personales</Text>
          <FormInput label="Primer nombre *" value={datos.primerNombre} onChangeText={cambiar('primerNombre')} error={errores.primerNombre} maxLength={MAX_TEXTO} />
          <FormInput label="Segundo nombre" value={datos.segundoNombre} onChangeText={cambiar('segundoNombre')} error={errores.segundoNombre} maxLength={MAX_TEXTO} />
          <FormInput label="Primer apellido *" value={datos.primerApellido} onChangeText={cambiar('primerApellido')} error={errores.primerApellido} maxLength={MAX_TEXTO} />
          <FormInput label="Segundo apellido" value={datos.segundoApellido} onChangeText={cambiar('segundoApellido')} error={errores.segundoApellido} maxLength={MAX_TEXTO} />
          <DateField
            label="Fecha de nacimiento *"
            value={datos.fechaNacimiento}
            onChange={cambiar('fechaNacimiento')}
            error={errores.fechaNacimiento}
          />
          <FormInput label="Ciudad de domicilio *" value={datos.ciudadDomicilio} onChangeText={cambiar('ciudadDomicilio')} error={errores.ciudadDomicilio} maxLength={MAX_TEXTO} />

          <Text style={styles.seccion}>Teléfonos</Text>
          {telefonos.map((t) => (
            <View key={t.clave} style={styles.bloque}>
              <FormInput
                label="Número"
                value={t.numeroTelefono}
                onChangeText={(v) => cambiarTelefono(t.clave, 'numeroTelefono', v)}
                error={errores[`tel-num-${t.clave}`]}
                placeholder="3001234567"
                keyboardType="phone-pad"
                maxLength={MAX_TELEFONO}
              />
              <Text style={styles.label}>Tipo</Text>
              <View style={styles.chips}>
                {TIPOS_TELEFONO.map((tipo) => (
                  <Chip key={tipo} texto={tipo} activo={t.tipoTelefono === tipo} onPress={() => cambiarTelefono(t.clave, 'tipoTelefono', tipo)} />
                ))}
              </View>
              {errores[`tel-tipo-${t.clave}`] ? <Text style={styles.error}>{errores[`tel-tipo-${t.clave}`]}</Text> : null}
              <Pressable onPress={() => setTelefonos((l) => l.filter((x) => x.clave !== t.clave))} style={styles.quitar}>
                <Text style={styles.quitarTexto}>Quitar teléfono</Text>
              </Pressable>
            </View>
          ))}
          <Button
            title="+ Agregar teléfono"
            variant="secundario"
            onPress={() => setTelefonos((l) => [...l, { clave: nuevaClave(), numeroTelefono: '', tipoTelefono: 'Celular' }])}
          />

          <Text style={styles.seccion}>Redes sociales</Text>
          {cargandoRedes ? (
            <ActivityIndicator color={colores.primario} style={styles.cargandoRedes} />
          ) : errorRedes ? (
            <View>
              <Text style={styles.error}>No se pudieron cargar las redes sociales: {errorRedes}</Text>
              <Button title="Reintentar" variant="secundario" onPress={cargarRedes} />
            </View>
          ) : redes.length === 0 ? (
            <Text style={styles.nota}>No hay redes sociales registradas en el catálogo.</Text>
          ) : (
            <>
              {perfiles.map((p) => (
                <View key={p.clave} style={styles.bloque}>
                  <Text style={styles.label}>Red social</Text>
                  <View style={styles.chips}>
                    {redes.map((r) => (
                      <Chip key={r.id} texto={r.nombre} activo={p.redSocialId === r.id} onPress={() => elegirRed(p, r.id)} />
                    ))}
                  </View>
                  {errores[`perfil-red-${p.clave}`] ? <Text style={styles.error}>{errores[`perfil-red-${p.clave}`]}</Text> : null}
                  {configDe(p) ? (
                    <FormInput
                      label="Usuario"
                      prefijo={configDe(p).prefijo}
                      value={p.entrada}
                      onChangeText={(v) => cambiarEntradaPerfil(p, v)}
                      error={errores[`perfil-url-${p.clave}`]}
                      placeholder="usuario"
                      autoCapitalize="none"
                      autoCorrect={false}
                      // Permite pegar el enlace completo; la app extrae el usuario.
                      maxLength={MAX_URL}
                    />
                  ) : (
                    <FormInput
                      label="Dirección del perfil"
                      value={p.entrada}
                      onChangeText={(v) => cambiarEntradaPerfil(p, v)}
                      error={errores[`perfil-url-${p.clave}`]}
                      placeholder="https://…"
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="url"
                      maxLength={MAX_URL}
                    />
                  )}
                  <Pressable onPress={() => setPerfiles((l) => l.filter((x) => x.clave !== p.clave))} style={styles.quitar}>
                    <Text style={styles.quitarTexto}>Quitar red social</Text>
                  </Pressable>
                </View>
              ))}
              {perfiles.length < redes.length ? (
                <Button
                  title="+ Agregar red social"
                  variant="secundario"
                  onPress={() => setPerfiles((l) => [...l, { clave: nuevaClave(), redSocialId: null, entrada: '' }])}
                />
              ) : null}
            </>
          )}

          <View style={styles.acciones}>
            <Button title="Guardar persona" onPress={guardar} loading={guardando} />
            <AvisoDemora activo={guardando} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default function PersonaFormModal({ visible, onCerrar, onCreada }) {
  const formulario = visible ? <FormularioPersona onCerrar={onCerrar} onCreada={onCreada} /> : null;

  // Web: cuadro centrado sobre un fondo oscuro, con el scroll dentro del cuadro.
  if (esWeb) {
    return (
      <Modal visible={visible} transparent animationType="fade" onRequestClose={onCerrar}>
        <View style={styles.veloWeb}>
          <View style={styles.cuadroWeb} accessibilityRole="dialog" aria-modal accessibilityLabel="Nueva persona">
            {formulario}
          </View>
        </View>
      </Modal>
    );
  }

  // Celular: pantalla completa, como siempre.
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onCerrar}>
      {formulario}
    </Modal>
  );
}

const styles = StyleSheet.create({
  // Solo se usan en web
  veloWeb: {
    flex: 1,
    backgroundColor: colores.velo,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  cuadroWeb: {
    width: '100%',
    maxWidth: medidas.anchoMaxModal,
    height: '100%',
    maxHeight: 860,
    backgroundColor: colores.fondo,
    borderRadius: 14,
    overflow: 'hidden',
    ...web.sombraModal,
  },
  fondo: { flex: 1, backgroundColor: colores.fondo },
  flex: { flex: 1 },
  barra: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colores.superficie,
    borderBottomWidth: 1,
    borderBottomColor: colores.borde,
  },
  tituloBarra: { fontSize: 18, fontWeight: '700', color: colores.texto },
  cerrar: { fontSize: 16, color: colores.primario, fontWeight: '600' },
  inactivo: { opacity: 0.4 },
  scroll: { padding: 16, paddingBottom: 40 },
  seccion: { ...tipografia.seccion, marginTop: 20, marginBottom: 10 },
  bloque: { ...tarjeta, padding: 14, marginBottom: 12 },
  label: { ...tipografia.label, marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colores.borde,
    backgroundColor: colores.superficie,
    marginRight: 8,
    marginBottom: 8,
    minHeight: medidas.tactilMin,
    justifyContent: 'center',
    ...web.cursor,
  },
  chipHover: { borderColor: colores.primario, backgroundColor: colores.primarioSuave },
  chipActivo: { backgroundColor: colores.primario, borderColor: colores.primario },
  chipTexto: { fontSize: 14, color: colores.texto },
  chipTextoActivo: { color: '#fff', fontWeight: '600' },
  error: { color: colores.error, fontSize: 13, marginBottom: 8 },
  nota: { color: colores.textoSuave, fontSize: 14, fontStyle: 'italic' },
  quitar: { alignSelf: 'flex-end', minHeight: medidas.tactilMin, justifyContent: 'center', paddingHorizontal: 4, ...web.cursor },
  quitarTexto: { color: colores.error, fontSize: 13, fontWeight: '600' },
  cargandoRedes: { marginVertical: 12 },
  acciones: { marginTop: 24 },
});
