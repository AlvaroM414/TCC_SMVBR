
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { router } from "expo-router";

export default function AlterarSenha() {
  const [senhaAtual, setSenhaAtual] = useState<string>("");
  const [novaSenha, setNovaSenha] = useState<string>("");
  const [confirmarNovaSenha, setConfirmarNovaSenha] = useState<string>("");

  const handleAlterarSenha = () => {
    if (!senhaAtual || !novaSenha || !confirmarNovaSenha) {
      Alert.alert("Erro", "Preencha todos os campos.");
      return;
    }

    if (novaSenha !== confirmarNovaSenha) {
      Alert.alert("Erro", "A nova senha e a confirmação não coincidem.");
      return;
    }
    if (novaSenha.length < 6) { // Exemplo de validação
      Alert.alert("Erro", "A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }

    // TODO: Implementar a lógica de API para alterar a senha
    console.log("Alterando senha...");

    Alert.alert("Sucesso", "Senha alterada com sucesso!", [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView style={styles.container}>
        <Text style={styles.headerTitle}>Alterar Senha</Text>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Credenciais</Text>
          <View style={styles.itemInput}>
            <TextInput
              style={styles.input}
              placeholder="Senha atual"
              value={senhaAtual}
              onChangeText={setSenhaAtual}
              secureTextEntry
              placeholderTextColor="#A0A0A0"
            />
          </View>
          <View style={styles.separator} />
          <View style={styles.itemInput}>
            <TextInput
              style={styles.input}
              placeholder="Nova senha"
              value={novaSenha}
              onChangeText={setNovaSenha}
              secureTextEntry
              placeholderTextColor="#A0A0A0"
            />
          </View>
          <View style={styles.separator} />
          <View style={styles.itemInput}>
            <TextInput
              style={styles.input}
              placeholder="Confirmar nova senha"
              value={confirmarNovaSenha}
              onChangeText={setConfirmarNovaSenha}
              secureTextEntry
              placeholderTextColor="#A0A0A0"
            />
          </View>
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleAlterarSenha}>
          <Text style={styles.saveButtonText}>Salvar nova senha</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F0F2F5",
    paddingTop: 20,
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: "bold",
    color: "#1E1E1E",
    marginVertical: 20,
    marginHorizontal: 20,
  },
  section: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    marginHorizontal: 15,
    marginBottom: 20,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: "600",
    color: "#666666",
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 5,
  },
  itemInput: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  input: {
    height: 40,
    fontSize: 17,
    color: "#1E1E1E",
    padding: 0, // Remover padding padrão do TextInput
  },
  separator: {
    height: 1,
    backgroundColor: "#EEEEEE",
    marginLeft: 20,
  },
  saveButton: {
    backgroundColor: "#007AFF", // Azul vibrante para ação principal
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginHorizontal: 15,
    marginTop: 30,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
});