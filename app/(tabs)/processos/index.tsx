import ProcessosList from "@/components/ProcessosList";
import { Stack } from "expo-router";
import React from "react";
import { ScrollView } from "react-native";

export default function Processos() {
  return (
    <ScrollView>
      <Stack.Screen options={{
        headerShown: false,
        title: "Processos de Aceite"
      }} />
      <ProcessosList />
    </ScrollView>
  );
}