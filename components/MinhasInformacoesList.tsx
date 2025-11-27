import { usuarioInfoTemplate } from "@/constants/default";
import useUsuarioInfo from "@/hooks/useUsuarioInfo";
import { Box, Button, Text, TextInput } from "@react-native-material/core";
import React, { useState } from "react";

export default function MinhasInformacoesList() {
  const { getUsuarioInfo, setUsuarioInfo, loading, error, data } = useUsuarioInfo();
  const [formData, setFormData] = useState(usuarioInfoTemplate);

  const lidarEntrada = (campo: any, entrada: any) => {
    setFormData({
      ...formData,
      [campo]: entrada
    });
  };

  const lidarSubmissao = async () => {
    await setUsuarioInfo(formData);
  };

  return (
    <Box style={{
      display: 'flex',
      flexDirection: 'column',
    }}>
      <Box style={{
        margin: 'auto',
        alignContent: 'center'
      }}>
        <Text variant="h2">
          Entrar no Sistema
        </Text>
        <Text variant="body2" style={{}}>
          Preencha o formulário para entrar no sistema S2DC
        </Text>
      </Box>
      <Box style={{
        margin: 'auto',
        alignContent: 'center',
      }}>
        <TextInput
          variant="standard"
          placeholder="Número de ID"
          // value={formData.id}
          onChangeText={(text) => lidarEntrada('id', text)}
          // keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput 
          variant="standard"
          placeholder="Senha"
          // value={formData.senha}
          onChangeText={(text) => lidarEntrada('senha', text)}
          secureTextEntry={true}
        />
        <Box>
          <Button variant="outlined" title={loading ? "Consultando dados..." : "Atualizar"} onPress={lidarSubmissao} disabled={loading} />
        </Box>
      </Box>
      {error && <Text style={{color: 'red'}}>{error}</Text>}
      {data && <Text>Resposta: {JSON.stringify(data)}</Text>}
    </Box>
  );
}