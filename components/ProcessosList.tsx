import {
  Box,
  List,
  Typography
} from "@mui/material";
import React from "react";
import { StyleSheet } from "react-native";

export default function ProcessosList() {
  return(
    <Box sx={{
      margin: 'auto',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      paddingTop: 5
    }}>
      <Typography variant="h4">Lista de Processos</Typography>
      <Box component="div" sx={{
        margin: 'auto'
      }}>
        <List>
          
        </List>
      </Box>
    </Box>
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