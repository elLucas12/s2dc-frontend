import { Stack } from "expo-router";
import React from "react";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{
        headerShown: false,
      }} />
      <Stack.Screen name="registrar" options={{
        headerShown: false,
      }} />
      <Stack.Screen name="funcionario" options={{
        headerShown: false,
      }} />
      <Stack.Screen name="index" options={{
        headerShown: false,
      }} />
    </Stack>
  );
}
