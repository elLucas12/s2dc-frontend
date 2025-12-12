import { Stack } from "expo-router";
import React from "react";

export default function FuncionarioLayout() {
  return (
    <Stack>
      <Stack.Screen name='index' options={{
        headerShown: false,
      }}/>
      <Stack.Screen name='[funcionarioId]' options={{ headerShown: false }} />
    </Stack>
  );
}