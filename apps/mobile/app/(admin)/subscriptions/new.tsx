import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Button, Header, LoadingBar, Card } from '@gonjiu/ui';
import { useAuth } from '../../../hooks/useAuth';
import { useStudents } from '../../../hooks/useStudents';
import { useAdminProducts } from '../../../hooks/useAdminProducts';
import { useCreateSubscription } from '../../../hooks/useCreateSubscription';
import { Profile, Product, Price } from '@gonjiu/types';
import { Ionicons } from '@expo/vector-icons';

interface ProductWithPrices extends Product {
  prices?: Price[];
}

export default function CreateSubscriptionScreen() {
  useAuth(); // Keep for auth context
  const router = useRouter();
  const { createSubscription, loading: creatingSubscription } =
    useCreateSubscription();
  const { students, loading: studentsLoading } = useStudents('student');
  const { products, loading: productsLoading } = useAdminProducts(true); // Only active products

  const [selectedStudent, setSelectedStudent] = useState<Profile | null>(null);
  const [selectedPrice, setSelectedPrice] = useState<Price | null>(null);
  const [selectedProduct, setSelectedProduct] =
    useState<ProductWithPrices | null>(null);
  const [startDate, setStartDate] = useState<string>('');

  const loading = creatingSubscription || studentsLoading || productsLoading;

  // Set default start date to today
  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    setStartDate(today.toISOString().split('T')[0]);
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(amount / 100);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const calculateEndDate = (start: string): string => {
    const startDate = new Date(start);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);
    return endDate.toISOString().split('T')[0];
  };

  const handlePriceSelect = (product: ProductWithPrices, price: Price) => {
    setSelectedProduct(product);
    setSelectedPrice(price);
  };

  const handleSubmit = async () => {
    if (!selectedStudent) {
      Alert.alert('Erro', 'Selecione um aluno');
      return;
    }

    if (!selectedPrice) {
      Alert.alert('Erro', 'Selecione um plano');
      return;
    }

    if (!startDate) {
      Alert.alert('Erro', 'Data de início é obrigatória');
      return;
    }

    const endDate = calculateEndDate(startDate);
    const startDateTime = new Date(startDate);
    startDateTime.setHours(0, 0, 0, 0);
    const endDateTime = new Date(endDate);
    endDateTime.setHours(23, 59, 59, 999);

    const result = await createSubscription({
      profile_id: selectedStudent.id,
      price_id: selectedPrice.id,
      status: 'active',
      current_period_start: startDateTime.toISOString(),
      current_period_end: endDateTime.toISOString(),
    });

    if (result.success && result.subscriptionId) {
      Alert.alert('Sucesso', 'Assinatura criada com sucesso!', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } else {
      Alert.alert(
        'Erro',
        result.error || 'Não foi possível criar a assinatura'
      );
    }
  };

  // Get active prices from all products
  const activePrices = products
    .flatMap((p) => (p.prices || []).filter((price: Price) => price.active))
    .map((price: Price) => {
      const product = products.find((p) =>
        p.prices?.some((p: Price) => p.id === price.id)
      );
      return { product, price };
    });

  return (
    <Screen style={styles.container}>
      <Header
        title="Nova Assinatura"
        left={
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>
        }
      />
      <LoadingBar visible={loading} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Student Selection */}
        <Card padding="medium" style={styles.formCard}>
          <Text style={styles.label}>Aluno *</Text>
          {selectedStudent ? (
            <View style={styles.selectedItem}>
              <View style={styles.selectedItemInfo}>
                <Text style={styles.selectedItemName}>
                  {selectedStudent.full_name}
                </Text>
                <Text style={styles.selectedItemEmail}>
                  {selectedStudent.email}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setSelectedStudent(null)}
                style={styles.removeButton}
              >
                <Ionicons name="close-circle" size={24} color="#EF4444" />
              </TouchableOpacity>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.horizontalScroll}
            >
              {students.map((student) => (
                <TouchableOpacity
                  key={student.id}
                  style={styles.studentCard}
                  onPress={() => setSelectedStudent(student)}
                >
                  <Text style={styles.studentName}>{student.full_name}</Text>
                  <Text style={styles.studentEmail}>{student.email}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </Card>

        {/* Price Selection */}
        <Card padding="medium" style={styles.formCard}>
          <Text style={styles.label}>Plano *</Text>
          {selectedPrice ? (
            <View style={styles.selectedItem}>
              <View style={styles.selectedItemInfo}>
                <Text style={styles.selectedItemName}>
                  {selectedProduct?.name}
                </Text>
                <Text style={styles.selectedItemPrice}>
                  {formatCurrency(selectedPrice.amount)}/mês
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  setSelectedPrice(null);
                  setSelectedProduct(null);
                }}
                style={styles.removeButton}
              >
                <Ionicons name="close-circle" size={24} color="#EF4444" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.pricesList}>
              {activePrices.length === 0 ? (
                <Text style={styles.emptyText}>
                  Nenhum plano ativo disponível. Crie um produto primeiro.
                </Text>
              ) : (
                activePrices.map(({ product, price }) => (
                  <TouchableOpacity
                    key={price.id}
                    style={styles.priceCard}
                    onPress={() => handlePriceSelect(product!, price)}
                  >
                    <View style={styles.priceCardContent}>
                      <Text style={styles.priceCardName}>{product?.name}</Text>
                      <Text style={styles.priceCardAmount}>
                        {formatCurrency(price.amount)}/mês
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color="#6B7280"
                    />
                  </TouchableOpacity>
                ))
              )}
            </View>
          )}
        </Card>

        {/* Start Date */}
        <Card padding="medium" style={styles.formCard}>
          <Text style={styles.label}>Data de início *</Text>
          <Text style={styles.hint}>
            A assinatura será válida por 1 mês a partir desta data
          </Text>
          <View style={styles.dateContainer}>
            <Text style={styles.dateText}>{formatDate(startDate)}</Text>
            <Text style={styles.endDateText}>
              Válida até {formatDate(calculateEndDate(startDate))}
            </Text>
          </View>
        </Card>

        {/* Submit Button */}
        <View style={styles.actionsContainer}>
          <Button
            title="Criar assinatura"
            onPress={handleSubmit}
            loading={loading}
            disabled={!selectedStudent || !selectedPrice}
            fullWidth
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  formCard: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  hint: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 12,
  },
  horizontalScroll: {
    marginHorizontal: -24,
    paddingHorizontal: 24,
  },
  studentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    minWidth: 200,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  studentEmail: {
    fontSize: 14,
    color: '#6B7280',
  },
  selectedItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  selectedItemInfo: {
    flex: 1,
  },
  selectedItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  selectedItemEmail: {
    fontSize: 14,
    color: '#6B7280',
  },
  selectedItemPrice: {
    fontSize: 18,
    fontWeight: '700',
    color: '#10B981',
    marginTop: 4,
  },
  removeButton: {
    marginLeft: 12,
  },
  pricesList: {
    gap: 12,
  },
  priceCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  priceCardContent: {
    flex: 1,
  },
  priceCardName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  priceCardAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#10B981',
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    padding: 24,
  },
  dateContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  dateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  endDateText: {
    fontSize: 14,
    color: '#6B7280',
  },
  actionsContainer: {
    gap: 12,
  },
});
