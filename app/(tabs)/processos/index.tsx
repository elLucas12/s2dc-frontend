import { Stack } from "expo-router";
import React from "react";
import { ScrollView, Text } from "react-native";

export default function Processos() {
  return (
    <ScrollView>
      <Stack.Screen options={{
        headerShown: false,
        title: "Processos de Aceite"
      }} />
      <Text>Processos de Aceite de Informações Clínicas</Text>
    </ScrollView>
  );
}