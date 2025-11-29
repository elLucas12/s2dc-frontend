import { Box, Text } from "@react-native-material/core";
import React from "react";
import { ScrollView, StyleSheet } from "react-native";

export default function ProcessosList() {
  return(
    <ScrollView>
      <Text variant="h2">Lista de Processos</Text>
      <Box>
        
      </Box>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    margin: 'auto',
  },
  containerInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
  },
  switch: {
    marginLeft: 10,
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
  }
});