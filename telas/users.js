import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  SafeAreaView,
  Modal,
  TextInput,
  Alert
} from "react-native";
import React, { useState, useCallback } from 'react';
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import axios from "axios";

const API_URL = `http://192.168.15.16:8000/api/usuario`;

const COLOR_PRIMARY = "#10A19A";
const COLOR_SECONDARY = "#3686B7";
const COLOR_DANGER = "#D32F2F";

export default function HomeScreen() {

  const [usuarios, setUsuarios] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Estados para edição
  const [isEditing, setIsEditing] = useState(false);
  const [nomeEdit, setNomeEdit] = useState('');
  const [emailEdit, setEmailEdit] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigation = useNavigation();

  const fetchUsuarios = () => {
    setLoading(true);
    setError(null);
    axios.get(API_URL)
      .then((response) => {
        setUsuarios(response.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erro na requisição Axios:", err);
        setError('Não foi possível carregar os Usuários.');
        setLoading(false);
      });
  };

  useFocusEffect(
    useCallback(() => {
      fetchUsuarios();
    }, [])
  );


  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setNomeEdit(user.nome);
    setEmailEdit(user.email);
    setIsEditing(false);
    setModalVisible(true);
  };


  const handleUpdate = () => {
    if (!nomeEdit.trim() || !emailEdit.trim()) {
      Alert.alert("Erro", "Preencha todos os campos.");
      return;
    }

    axios.put(`http://192.168.15.16:8000/api/atualizar-usuario/${selectedUser.id}`, {
    nome: nomeEdit,
    email: emailEdit
    })
      
      .then(() => {
        setModalVisible(false);
        fetchUsuarios();
      })

      //depois de editar os usuarios, ele busca denovo para atualizar eles.
      .catch((err) => {
        console.error("Erro ao atualizar usuário:", err);
        Alert.alert("Erro", "Não foi possível atualizar o usuário.");
      });
  };

  // Excluir Usuário (DELETE)
  const handleDelete = () => {
    Alert.alert(
      "Confirmar Exclusão",
      `Deseja realmente excluir ${selectedUser?.nome}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => {
            axios.delete(`${API_URL}/${selectedUser.id}`)
              .then(() => {
                setModalVisible(false);
                fetchUsuarios();
              })
              .catch((err) => {
                console.error("Erro ao excluir usuário:", err);
                Alert.alert("Erro", "Não foi possível excluir o usuário.");
              });
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLOR_SECONDARY} />
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>

      <FlatList
        data={usuarios}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}

        ListHeaderComponent={
          <View style={styles.topBar}>
            <Text style={styles.appName}>Usuários</Text>
          </View>
        }

        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() => handleSelectUser(item)}
          >
            <Text style={styles.rowTitle}>{item.nome}</Text>
            <Text style={styles.rowSubtitle}>{item.email}</Text>
          </TouchableOpacity>
        )}

        ListEmptyComponent={
          <Text style={styles.emptyText}>Nenhum usuário cadastrado.</Text>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("CadastroUsuario")}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>

            <View style={styles.modalHandle} />

            {isEditing ? (
              // VISÃO DE EDIÇÃO
              <View>
                <Text style={styles.modalTitle}>Editar Usuário</Text>

                <Text style={styles.modalLabel}>Nome</Text>
                <TextInput
                  style={styles.input}
                  value={nomeEdit}
                  onChangeText={setNomeEdit}
                />

                <Text style={styles.modalLabel}>Email</Text>
                <TextInput
                  style={styles.input}
                  value={emailEdit}
                  onChangeText={setEmailEdit}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    style={[styles.button, styles.cancelButton]}
                    onPress={() => setIsEditing(false)}
                  >
                    <Text style={styles.cancelButtonText}>Cancelar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.button, styles.saveButton]}
                    onPress={handleUpdate}
                  >
                    <Text style={styles.buttonText}>Salvar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              // VISÃO DE DETALHES
              <View>
                <Text style={styles.modalTitle}>{selectedUser?.nome}</Text>

                <Text style={styles.modalLabel}>Email</Text>
                <Text style={styles.modalText}>{selectedUser?.email}</Text>

                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    style={[styles.button, styles.editButton]}
                    onPress={() => setIsEditing(true)}
                  >
                    <Text style={styles.buttonText}>Editar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.button, styles.deleteButton]}
                    onPress={handleDelete}
                  >
                    <Text style={styles.buttonText}>Excluir</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.closeButtonText}>Fechar</Text>
                </TouchableOpacity>
              </View>
            )}

          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F7F7"
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100
  },
  topBar: {
    paddingTop: 20,
    paddingBottom: 15,
    borderBottomWidth: 2,
    borderBottomColor: COLOR_SECONDARY,
    marginBottom: 15
  },
  appName: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLOR_SECONDARY
  },
  row: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333"
  },
  rowSubtitle: {
    fontSize: 13,
    color: COLOR_SECONDARY,
    marginTop: 3
  },
  emptyText: {
    textAlign: "center",
    marginTop: 40,
    color: "#999"
  },
  fab: {
    position: "absolute",
    right: 24,
    bottom: 30,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: COLOR_PRIMARY,
    justifyContent: "center",
    alignItems: "center",
    elevation: 5
  },
  fabIcon: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "bold",
    marginTop: -2
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end"
  },
  modalSheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 35
  },
  modalHandle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#ddd",
    alignSelf: "center",
    marginBottom: 15
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLOR_SECONDARY,
    marginBottom: 8
  },
  modalLabel: {
    fontSize: 12,
    color: "#999",
    marginTop: 10
  },
  modalText: {
    fontSize: 15,
    color: "#333",
    marginTop: 2
  },
  input: {
    backgroundColor: "#F2F7F7",
    borderRadius: 8,
    padding: 10,
    marginTop: 5,
    fontSize: 15,
    borderWidth: 1,
    borderColor: "#E0E0E0"
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    gap: 10
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: "center"
  },
  editButton: {
    backgroundColor: COLOR_SECONDARY
  },
  deleteButton: {
    backgroundColor: COLOR_DANGER
  },
  saveButton: {
    backgroundColor: COLOR_PRIMARY
  },
  cancelButton: {
    backgroundColor: "#E0E0E0"
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14
  },
  cancelButtonText: {
    color: "#333",
    fontWeight: "bold",
    fontSize: 14
  },
  closeButton: {
    backgroundColor: "#EEE",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 12
  },
  closeButtonText: {
    color: "#555",
    fontWeight: "bold",
    fontSize: 14
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: COLOR_SECONDARY
  },
  errorText: {
    color: COLOR_DANGER,
    fontSize: 16,
    textAlign: "center"
  }
});