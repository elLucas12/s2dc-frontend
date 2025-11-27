import { Tabs } from "expo-router";
import React from "react";

export default function TabLayout() {
  return (
    <Tabs screenOptions={({route}) => ({
      tabBarActiveTintColor: 'blue',
      headerShown: false,
      tabBarPosition: 'top',
    })}>
      <Tabs.Screen
        name="minhasinformacoes"
        options={{title: "Minhas Informações"}}
      />
      <Tabs.Screen
        name="processos"
        options={{title: "Processos"}}
      />
    </Tabs>
  );
}
