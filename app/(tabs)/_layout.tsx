import AccountBoxIcon from "@mui/icons-material/AccountBox";
import FilePresentIcon from "@mui/icons-material/FilePresent";
import { Tabs } from "expo-router";
import React from "react";

export default function TabLayout() {
  return (
    <Tabs screenOptions={({route}) => ({
      tabBarActiveTintColor: 'blue',
      headerShown: false,
      tabBarPosition: 'top',
      tabBarIcon(props) {
        if (route.name === 'minhasinformacoes') {
          return (<AccountBoxIcon />);
        } else {
          return (<FilePresentIcon />);
        }
      },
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
