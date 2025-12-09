import { Stack } from "expo-router";
import React from "react";

export default function ProcessosLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{
        headerShown: false,
      }} />
      <Stack.Screen name='[procAceiteId]' options={{ headerShown: false }} />
    </Stack>
  );
}
