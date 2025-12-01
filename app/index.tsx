import FormularioLogin from "@/components/FormularioLogin";
import { Box, Button } from "@mui/material";
import { useRouter } from "expo-router";
import React from "react";
import { ScrollView, } from "react-native";

export default function Index() {
  const router = useRouter();

  const onPaginaRegistrar = async () => {
    router.push({
      pathname: '/registrar'
    });
  }

  return (
    <ScrollView>
      <Box sx={{
        margin: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}>
        <FormularioLogin />

        <Button 
          sx={{
            margin: 'auto',
            marginBottom: 4
          }}
          variant="outlined"
          type="button"
          onClick={onPaginaRegistrar}
          onTouchStart={onPaginaRegistrar}
        >
          Registrar-se
        </Button>
      </Box>
    </ScrollView>
  );
}
