import ProcessosList from "@/components/ProcessosList";
import { Box } from "@react-native-material/core";
import { Stack } from "expo-router";
import React from "react";

export default function Processos() {
  return (
    <Box>
      <Stack.Screen options={{
        headerShown: false,
        title: "Processos de Aceite"
      }} />
      <ProcessosList />
    </Box>
  );
}