import MinhasInformacoesList from "@/components/MinhasInformacoesList";
import { Stack } from "expo-router";
import React from "react";
import { ScrollView } from "react-native";

export default function MinhasInformacoes() {
  return (
    <ScrollView>
      <Stack.Screen options={{
        headerShown: false,
        title: "Minhas Informações de Cadastro"
      }} />
      <MinhasInformacoesList />
    </ScrollView>
  );
}