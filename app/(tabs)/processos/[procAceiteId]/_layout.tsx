import { Stack } from "expo-router";
import React from "react";

export default function ProcAceiteIdLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{
        headerShown: false,
      }} />
      <Stack.Screen name="[eventoId]" options={{
        headerShown: false,
      }} />
    </Stack>
  );
}
