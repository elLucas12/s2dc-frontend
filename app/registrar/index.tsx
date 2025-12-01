import FormularioRegistrar from "@/components/FormularioRegistrar";
import { Box, Button } from "@mui/material";
import { Stack, useRouter } from "expo-router";
import React from "react";
import { ScrollView } from "react-native";

export default function Registrar() {
  const router = useRouter();

  const onPaginaLogin = async () => {
    router.push({
      pathname: '/'
    });
  }

  return (
    <ScrollView>
      <Box sx={{
        margin: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        <Stack.Screen options={{
          headerShown: false,
          title: "Registrar-se"
        }} />
        <FormularioRegistrar />

        <Button 
          sx={{
            margin: 'auto',
            marginBottom: 4
          }}
          variant="outlined"
          type="button"
          onClick={onPaginaLogin}
          onTouchStart={onPaginaLogin}
        >
          Página de Login
        </Button>

      </Box>
    </ScrollView>
  );
}