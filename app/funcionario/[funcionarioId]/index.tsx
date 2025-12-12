import Funcionario from '@/components/Funcionario';
import { Stack, useGlobalSearchParams } from 'expo-router';
import React from 'react';
import { ScrollView } from 'react-native';

export default function FuncionarioId() {
  // const { funcionarioId } = useLocalSearchParams();
  const { funcionarioId } = useGlobalSearchParams();

  return (
    <ScrollView>
      <Stack.Screen options={{
        headerShown: false, 
        title: "Funcionário ID " + funcionarioId 
      }} />
      <Funcionario funcionarioId={Number(funcionarioId)} />
    </ScrollView>
  );
}
