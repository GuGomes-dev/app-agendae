import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  SafeAreaView,
  Modal
} from "react-native";
import React, { useState, useCallback } from 'react';
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import axios from "axios";

const API_URL = `http://192.168.15.105:8000/api/projeto`;

const COLOR_PRIMARY = "#10A19A";
const COLOR_SECONDARY = "#3686B7";

export default function HomeScreen() {

  const [projetos, setProjetos] = useState([]);
  const [selectedProjeto, setSelectedProjeto] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigation = useNavigation();

  useFocusEffect(
    useCallback(() => {
      axios.get(API_URL)
        .then((response) => {
          setProjetos(response.data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Erro na requisição Axios:", err);
          setError('Não foi possível carregar os contatos.');
          setLoading(false);
        });
    }, [])
  );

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
        data={projetos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}

        ListHeaderComponent={
          <View style={styles.topBar}>
            <Text style={styles.appName}>Planejamentos</Text>
          </View>
        }

        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() => {
              setSelectedProjeto(item);
              setModalVisible(true);
            }}
          >
            <Text style={styles.rowTitle}>{item.nome}</Text>
            <Text style={styles.rowSubtitle}>{item.descricao}</Text>
          </TouchableOpacity>
        )}

        ListEmptyComponent={
          <Text style={styles.emptyText}>Nenhum projeto cadastrado.</Text>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("CadastroProjeto")}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>

            <View style={styles.modalHandle} />

            <Text style={styles.modalTitle}>{selectedProjeto?.nome}</Text>

            <Text style={styles.modalLabel}>Descrição</Text>
            <Text style={styles.modalText}>{selectedProjeto?.descricao}</Text>

            <Text style={styles.modalLabel}>Usuário</Text>
            <Text style={styles.modalText}>{selectedProjeto?.usuario_nome}</Text>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Fechar</Text>
            </TouchableOpacity>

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

  closeButton: {
    backgroundColor: COLOR_PRIMARY,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 25
  },

  closeButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15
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
    color: "#D32F2F",
    fontSize: 16,
    textAlign: "center"
  },

});