import React, { useState, useMemo } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
  Image,
  Modal,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

// 🔹 Interfaces TypeScript
interface Veiculo {
  marca: string;
  modelo: string;
  ano: string;
  versao: string;
  imagem_url: string;
  scoreFinal: number;
  co: number;
  co2: number;
  nox: number;
  nmhc: number;
  rendimento_cidade: number;
  rendimento_estrada: number;
  consumo_energetico: number;
}

interface DadosComparacao {
  carro1: Veiculo;
  carro2: Veiculo;
}

// 🔹 Cores centralizadas
const Colors = {
  primary: "#dd5e5a",
  success: "#4CAF50",
  car1Background: "#cce5ff",
  car2Background: "#ccffcc",
  car1Bar: "#dd5e5a",
  car2Bar: "#4CAF50",
  car1Light: "#d0e6ff",
  car2Light: "#d6f5d6",
  text: "#333",
  textSecondary: "#555",
  background: "#f5f5f5",
};

// 🔹 Componente de imagem com fallback
const ImagemVeiculo = ({ url }: { url: string }) => {
  const [erro, setErro] = useState(false);

  const imagemUri = useMemo(() => {
    if (erro || !url || url.toLowerCase() === "imgs/nan" || url.toLowerCase() === "imagens/nan") {
      return "https://cdn-icons-png.flaticon.com/512/744/744465.png";
    }
    
    return url.startsWith("http") 
      ? url 
      : `http://10.0.2.2:8000${url.startsWith("/") ? "" : "/"}${url}`;
  }, [url, erro]);

  return (
    <Image
      source={{ uri: imagemUri }}
      style={styles.carImage}
      resizeMode="contain"
      onError={() => setErro(true)}
    />
  );
};

// 🔹 Componente de Barra de Comparação Reutilizável
const ComparisonBar = ({ 
  valor, 
  marca, 
  color, 
  maxValue,
  formatValue = (v: number) => v.toString()
}: { 
  valor: number; 
  marca: string; 
  color: "red" | "green"; 
  maxValue: number;
  formatValue?: (value: number) => string;
}) => {
  const widthPercentage = maxValue > 0 ? Math.min((valor / maxValue) * 100, 100) : 0;

  return (
    <View style={styles.barRow}>
      <Text style={styles.barLabel}>{marca}</Text>
      <View style={[styles.bar, color === "red" ? styles.redBar : styles.greenBar]}>
        <View
          style={[
            styles.fillBar,
            { width: `${widthPercentage}%` },
            { backgroundColor: color === "red" ? Colors.car1Bar : Colors.car2Bar },
          ]}
        />
      </View>
      <Text style={styles.barValue}>{formatValue(valor)}</Text>
    </View>
  );
};

const ComparisonScreen = () => {
  const { comparacao } = useLocalSearchParams();
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState<"pollutants" | "consumption">("pollutants");
  const [showInfoModal, setShowInfoModal] = useState(false);

  // 🔹 Parse seguro dos dados
  const dados: DadosComparacao | null = useMemo(() => {
    try {
      return comparacao ? JSON.parse(comparacao as string) : null;
    } catch (error) {
      console.error('Erro ao parsear dados de comparação:', error);
      Alert.alert("Erro", "Não foi possível carregar os dados de comparação.");
      return null;
    }
  }, [comparacao]);

  if (!dados) {
    return (
      <View style={styles.container}>
        <Text style={{ textAlign: "center", marginTop: 50 }}>
          Nenhum dado de comparação disponível.
        </Text>
      </View>
    );
  }

  const { carro1, carro2 } = dados;

  // 🔹 Calcular valores máximos para escalas dinâmicas
  const calcularMaxValue = (valores: number[]) => {
    const max = Math.max(...valores);
    return max === 0 ? 1 : max * 1.1; // Adiciona 10% de margem
  };

  const renderComparisonBars = () => {
    switch (activeTab) {
      case "pollutants":
        const poluentes = [
          { 
            nome: "CO (Monóxido de Carbono)", 
            valor1: carro1.co, 
            valor2: carro2.co,
            unidade: "g/km"
          },
          { 
            nome: "CO₂ (Dióxido de Carbono)", 
            valor1: carro1.co2, 
            valor2: carro2.co2,
            unidade: "g/km"
          },
          { 
            nome: "NOx (Óxidos de Nitrogênio)", 
            valor1: carro1.nox, 
            valor2: carro2.nox,
            unidade: "g/km"
          },
          { 
            nome: "NMHC (Hidrocarbonetos)", 
            valor1: carro1.nmhc, 
            valor2: carro2.nmhc,
            unidade: "g/km"
          },
        ];

        return poluentes.map((p) => {
          const maxValue = calcularMaxValue([p.valor1, p.valor2]);
          
          return (
            <View key={p.nome} style={styles.pollutantGroup}>
              <Text style={styles.pollutantTitle}>{p.nome}</Text>
              <Text style={styles.pollutantSubtitle}>{p.unidade}</Text>
              
              <ComparisonBar 
                valor={p.valor1} 
                marca={carro1.marca} 
                color="red" 
                maxValue={maxValue}
              />
              <ComparisonBar 
                valor={p.valor2} 
                marca={carro2.marca} 
                color="green" 
                maxValue={maxValue}
              />
            </View>
          );
        });

      case "consumption":
        const consumo = [
          { 
            nome: "Rendimento na Cidade", 
            valor1: carro1.rendimento_cidade, 
            valor2: carro2.rendimento_cidade,
            unidade: "km/l"
          },
          { 
            nome: "Rendimento na Estrada", 
            valor1: carro1.rendimento_estrada, 
            valor2: carro2.rendimento_estrada,
            unidade: "km/l"
          },
          { 
            nome: "Consumo Energético", 
            valor1: carro1.consumo_energetico, 
            valor2: carro2.consumo_energetico,
            unidade: "MJ/km"
          },
        ];

        return consumo.map((c) => {
          const maxValue = calcularMaxValue([c.valor1, c.valor2]);
          
          return (
            <View key={c.nome} style={styles.pollutantGroup}>
              <Text style={styles.pollutantTitle}>{c.nome}</Text>
              <Text style={styles.pollutantSubtitle}>{c.unidade}</Text>
              
              <ComparisonBar 
                valor={c.valor1} 
                marca={carro1.marca} 
                color="red" 
                maxValue={maxValue}
              />
              <ComparisonBar 
                valor={c.valor2} 
                marca={carro2.marca} 
                color="green" 
                maxValue={maxValue}
              />
            </View>
          );
        });

      default:
        return null;
    }
  };

  // 🔹 Modal de Informações
  const InfoModal = () => (
    <Modal
      visible={showInfoModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowInfoModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Como interpretar a comparação</Text>
            <TouchableOpacity 
              onPress={() => setShowInfoModal(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={Colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody}>
            <View style={styles.infoSection}>
              <Text style={styles.infoTitle}>Cores e Símbolos</Text>
              
              <View style={styles.legendItem}>
                <View style={[styles.colorIndicator, { backgroundColor: Colors.car1Bar }]} />
                <Text style={styles.legendText}>
                  <Text style={styles.bold}>Vermelho:</Text> Representa o {carro1.marca}
                </Text>
              </View>
              
              <View style={styles.legendItem}>
                <View style={[styles.colorIndicator, { backgroundColor: Colors.car2Bar }]} />
                <Text style={styles.legendText}>
                  <Text style={styles.bold}>Verde:</Text> Representa o {carro2.marca}
                </Text>
              </View>
            </View>

            <View style={styles.infoSection}>
              <Text style={styles.infoTitle}>Escala das Barras</Text>
              <Text style={styles.infoText}>
                As barras usam escala dinâmica baseada nos valores comparados. 
                A barra mais longa representa o valor mais alto naquela métrica.
              </Text>
            </View>

            <View style={styles.infoSection}>
              <Text style={styles.infoTitle}>Poluentes</Text>
              <Text style={styles.infoText}>
                <Text style={styles.bold}>CO:</Text> Monóxido de Carbono - gás tóxico{'\n'}
                <Text style={styles.bold}>CO₂:</Text> Dióxido de Carbono - gás efeito estufa{'\n'}
                <Text style={styles.bold}>NOx:</Text> Óxidos de Nitrogênio - causam chuva ácida{'\n'}
                <Text style={styles.bold}>NMHC:</Text> Hidrocarbonetos - poluentes atmosféricos
              </Text>
              <Text style={styles.note}>
                Nota: Valores menores são melhores para poluentes
              </Text>
            </View>

            <View style={styles.infoSection}>
              <Text style={styles.infoTitle}>Consumo</Text>
              <Text style={styles.infoText}>
                <Text style={styles.bold}>Rendimento:</Text> Maior valor = mais econômico{'\n'}
                <Text style={styles.bold}>Consumo Energético:</Text> Menor valor = mais eficiente
              </Text>
              <Text style={styles.note}>
                Nota: Para rendimento, valores maiores são melhores
              </Text>
            </View>

            <View style={styles.infoSection}>
              <Text style={styles.infoTitle}>Score Final</Text>
              <Text style={styles.infoText}>
                Índice de sustentabilidade que considera todos os fatores ambientais 
                e de eficiência. Quanto maior a pontuação, mais sustentável o veículo.
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header com botão de informação */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Comparação de Carros</Text>
          <TouchableOpacity 
            onPress={() => setShowInfoModal(true)}
            style={styles.infoButton}
          >
            <Ionicons name="information-circle-outline" size={24} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Imagens dos carros com fallback */}
        <View style={styles.imageRow}>
          <ImagemVeiculo url={carro1.imagem_url} />
          <Text style={styles.vs}>VS</Text>
          <ImagemVeiculo url={carro2.imagem_url} />
        </View>

        {/* Informações principais */}
        <View style={styles.vehicleRow}>
          <View style={styles.vehicleInfo}>
            <Text style={styles.vehicleName}>{carro1.marca} {carro1.modelo}</Text>
            <Text style={styles.vehicleDetails}>{carro1.ano} - {carro1.versao}</Text>
          </View>
          <View style={styles.vehicleInfo}>
            <Text style={styles.vehicleName}>{carro2.marca} {carro2.modelo}</Text>
            <Text style={styles.vehicleDetails}>{carro2.ano} - {carro2.versao}</Text>
          </View>
        </View>

        {/* Score Final */}
        <Text style={styles.sectionTitle}>Score Final (Índice de Sustentabilidade)</Text>
        <View style={styles.sustainabilityContainer}>
          <View style={styles.sustainabilityItem}>
            <View style={[styles.circle, styles.redCircle]}>
              <Text style={styles.circleText}>{carro1.scoreFinal}</Text>
            </View>
            <Text style={styles.brandName}>{carro1.marca}</Text>
          </View>
          <View style={styles.sustainabilityItem}>
            <View style={[styles.circle, styles.greenCircle]}>
              <Text style={styles.circleText}>{carro2.scoreFinal}</Text>
            </View>
            <Text style={styles.brandName}>{carro2.marca}</Text>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === "pollutants" && styles.activeTab]}
            onPress={() => setActiveTab("pollutants")}
          >
            <Text style={[styles.tabText, activeTab === "pollutants" && styles.activeTabText]}>
              Poluentes
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === "consumption" && styles.activeTab]}
            onPress={() => setActiveTab("consumption")}
          >
            <Text style={[styles.tabText, activeTab === "consumption" && styles.activeTabText]}>
              Consumo
            </Text>
          </TouchableOpacity>
        </View>

        {/* Comparação dinâmica */}
        {renderComparisonBars()}
      </ScrollView>

      {/* Modal de Informações */}
      <InfoModal />
    </SafeAreaView>
  );
};

export default ComparisonScreen;

// 🔹 Estilos Atualizados
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingHorizontal: 16 },
  
  // Header com botão de info
  header: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    marginTop: 10 
  },
  headerTitle: { 
    fontSize: 18, 
    fontWeight: "bold", 
    color: Colors.text 
  },
  infoButton: {
    padding: 8,
  },

  // Layout de imagens
  imageRow: { 
    flexDirection: "row", 
    justifyContent: "space-around", 
    alignItems: "center", 
    marginTop: 20 
  },
  carImage: { 
    width: 120, 
    height: 120, 
    resizeMode: "contain" 
  },
  vs: { 
    fontSize: 20, 
    fontWeight: "bold", 
    color: Colors.text 
  },

  // Informações dos veículos
  vehicleRow: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    marginVertical: 15 
  },
  vehicleInfo: { 
    width: width * 0.42, 
    alignItems: "center" 
  },
  vehicleName: { 
    fontSize: 16, 
    fontWeight: "bold", 
    color: Colors.text,
    textAlign: "center"
  },
  vehicleDetails: { 
    fontSize: 14, 
    color: Colors.textSecondary,
    textAlign: "center"
  },

  // Score de sustentabilidade
  sectionTitle: { 
    fontWeight: "bold", 
    fontSize: 16, 
    marginTop: 10, 
    textAlign: "center",
    color: Colors.text
  },
  sustainabilityContainer: { 
    flexDirection: "row", 
    justifyContent: "space-around", 
    marginVertical: 15 
  },
  sustainabilityItem: { 
    alignItems: "center" 
  },
  circle: { 
    width: 80, 
    height: 80, 
    borderRadius: 40, 
    justifyContent: "center", 
    alignItems: "center", 
    marginBottom: 6 
  },
  redCircle: { 
    backgroundColor: Colors.car1Background 
  },
  greenCircle: { 
    backgroundColor: Colors.car2Background 
  },
  circleText: { 
    fontSize: 20, 
    fontWeight: "bold",
    color: Colors.text
  },
  brandName: { 
    fontSize: 14, 
    color: Colors.text 
  },

  // Tabs
  tabs: { 
    flexDirection: "row", 
    justifyContent: "center", 
    marginBottom: 10,
    backgroundColor: "white",
    borderRadius: 8,
    padding: 4,
    marginHorizontal: 16
  },
  tab: { 
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 6,
  },
  activeTab: { 
    backgroundColor: Colors.primary 
  },
  tabText: { 
    color: Colors.textSecondary, 
    fontWeight: "600" 
  },
  activeTabText: { 
    color: "white" 
  },

  // Gráficos de comparação
  pollutantGroup: { 
    marginVertical: 16,
    backgroundColor: "white",
    padding: 16,
    borderRadius: 8,
    marginHorizontal: 16
  },
  pollutantTitle: { 
    fontWeight: "bold", 
    marginBottom: 4, 
    fontSize: 16,
    color: Colors.text
  },
  pollutantSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 12,
    fontStyle: "italic"
  },
  barRow: { 
    flexDirection: "row", 
    alignItems: "center", 
    marginBottom: 8 
  },
  barLabel: { 
    width: 80, 
    fontSize: 12,
    fontWeight: "600",
    color: Colors.text
  },
  bar: { 
    flex: 1, 
    height: 12, 
    borderRadius: 6, 
    backgroundColor: "#eee", 
    marginHorizontal: 10, 
    overflow: "hidden" 
  },
  fillBar: { 
    height: "100%", 
    borderRadius: 6 
  },
  redBar: { 
    backgroundColor: Colors.car1Light 
  },
  greenBar: { 
    backgroundColor: Colors.car2Light 
  },
  barValue: { 
    width: 50, 
    textAlign: "right",
    fontSize: 12,
    fontWeight: "600",
    color: Colors.text
  },

  // Modal de informações
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "white",
    borderRadius: 16,
    margin: 20,
    maxHeight: "80%",
    width: "90%",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.text,
    flex: 1,
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  infoSection: {
    marginBottom: 24,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: Colors.text,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
  note: {
    fontSize: 12,
    color: Colors.primary,
    fontStyle: "italic",
    marginTop: 8,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  colorIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 8,
  },
  legendText: {
    fontSize: 14,
    color: Colors.text,
  },
  bold: {
    fontWeight: "bold",
  },
});