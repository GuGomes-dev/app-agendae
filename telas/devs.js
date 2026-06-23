import { View, Text, StyleSheet, Image, ScrollView } from "react-native";

const COLOR_PRIMARY = "#10A19A";
const COLOR_SECONDARY = "#3686B7";

export default function DevScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      <View style={styles.topBar}>
        <Text style={styles.appName}>Equipe</Text>
      </View>

      <View style={styles.card}>
        <Image source={require("../assets/leonni.png")} style={styles.image} />
        <View style={styles.cardText}>
          <Text style={styles.name}>Leooni</Text>
          <Text style={styles.role}>Desenvolvedor</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Image source={require("../assets/henzo.png")} style={styles.image} />
        <View style={styles.cardText}>
          <Text style={styles.name}>Henzo</Text>
          <Text style={styles.role}>Desenvolvedor</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Image source={require("../assets/gustavo.png")} style={styles.image} />
        <View style={styles.cardText}>
          <Text style={styles.name}>Gustavo</Text>
          <Text style={styles.role}>Desenvolvedor</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Image source={require("../assets/matheus.png")} style={styles.image} />
        <View style={styles.cardText}>
          <Text style={styles.name}>Matheus</Text>
          <Text style={styles.role}>Desenvolvedor</Text>
        </View>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#F2F7F7"
  },

  content: {
    padding: 20,
    paddingBottom: 40
  },

  topBar: {
    paddingTop: 10,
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

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2
  },

  image: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginRight: 16
  },

  cardText: {
    flex: 1
  },

  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333"
  },

  role: {
    fontSize: 13,
    color: COLOR_PRIMARY,
    marginTop: 3
  }

});