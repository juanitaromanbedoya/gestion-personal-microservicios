import { StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { colores } from '../../src/components/theme';

// Ícono relleno cuando la pestaña está activa y de contorno cuando no. El color lo da
// la barra según tabBarActiveTintColor / tabBarInactiveTintColor (colores del tema).
function icono(nombre) {
  return ({ focused, color, size }) => (
    <Ionicons name={focused ? nombre : `${nombre}-outline`} size={size} color={color} />
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colores.primario,
        tabBarInactiveTintColor: colores.textoSuave,
        headerTitleStyle: styles.titulo,
        headerStyle: styles.header,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Personas', tabBarIcon: icono('people') }}
      />
      <Tabs.Screen
        name="reporte"
        options={{ title: 'Reporte', tabBarIcon: icono('document-text') }}
      />
      <Tabs.Screen
        name="perfil"
        options={{ title: 'Perfil', tabBarIcon: icono('person-circle') }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  titulo: { fontWeight: '700', color: colores.texto },
  header: { backgroundColor: colores.superficie },
});
