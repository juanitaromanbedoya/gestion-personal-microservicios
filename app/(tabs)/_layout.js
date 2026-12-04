import { StyleSheet, Text } from 'react-native';
import { Tabs } from 'expo-router';
import { colores } from '../../src/components/theme';

function Icono({ simbolo, focused }) {
  return <Text style={[styles.icono, !focused && styles.iconoInactivo]}>{simbolo}</Text>;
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
        options={{ title: 'Personas', tabBarIcon: ({ focused }) => <Icono simbolo="👥" focused={focused} /> }}
      />
      <Tabs.Screen
        name="reporte"
        options={{ title: 'Reporte', tabBarIcon: ({ focused }) => <Icono simbolo="📄" focused={focused} /> }}
      />
      <Tabs.Screen
        name="perfil"
        options={{ title: 'Perfil', tabBarIcon: ({ focused }) => <Icono simbolo="👤" focused={focused} /> }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  icono: { fontSize: 20 },
  iconoInactivo: { opacity: 0.45 },
  titulo: { fontWeight: '700', color: colores.texto },
  header: { backgroundColor: colores.superficie },
});
