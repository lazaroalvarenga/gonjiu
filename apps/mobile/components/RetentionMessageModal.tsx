import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Input, tokens, Avatar } from '@gonjiu/ui';
import { useSendRetentionMessage } from '../hooks/useSendRetentionMessage';
import { useNextClassOccurrence } from '../hooks/useNextClassOccurrence';
import { AbsentStudent } from '../hooks/useReports';

interface RetentionMessageModalProps {
  visible: boolean;
  onClose: () => void;
  students: AbsentStudent[];
  selectedStudentIds: string[];
  onSuccess?: () => void;
}

const DEFAULT_SUBJECT = 'Sua presença é muito importante para nós!';
const DEFAULT_MESSAGE = `Olá [Nome],

Notamos que você está há [X] sem participar de nossas aulas. 
Sua presença é muito importante para nós!

Temos aulas incríveis acontecendo e adoraríamos te ver de volta.

Esperamos te ver em breve!

Equipe`;

export function RetentionMessageModal({
  visible,
  onClose,
  students,
  selectedStudentIds,
  onSuccess,
}: RetentionMessageModalProps) {
  const { sendMessage, loading } = useSendRetentionMessage();
  const { nextClass } = useNextClassOccurrence();
  const [subject, setSubject] = useState(DEFAULT_SUBJECT);
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [includeNextClass, setIncludeNextClass] = useState(true);

  const selectedStudents = students.filter((s) =>
    selectedStudentIds.includes(s.id)
  );

  useEffect(() => {
    if (visible) {
      setSubject(DEFAULT_SUBJECT);
      setMessage(DEFAULT_MESSAGE);
      setIncludeNextClass(true);
    }
  }, [visible]);

  const handleSend = async () => {
    if (!subject.trim() || !message.trim()) {
      Alert.alert('Erro', 'Por favor, preencha o assunto e a mensagem.');
      return;
    }

    if (selectedStudentIds.length === 0) {
      Alert.alert('Erro', 'Selecione pelo menos um aluno.');
      return;
    }

    Alert.alert(
      'Confirmar envio',
      `Deseja enviar esta mensagem para ${selectedStudentIds.length} aluno${selectedStudentIds.length > 1 ? 's' : ''}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Enviar',
          onPress: async () => {
            const result = await sendMessage({
              studentIds: selectedStudentIds,
              subject: subject.trim(),
              message: message.trim(),
              includeNextClass: includeNextClass && !!nextClass,
            });

            if (result.success && result.data) {
              const { sent, failed } = result.data;
              if (sent > 0) {
                Alert.alert(
                  'Sucesso',
                  `${sent} mensagem${sent > 1 ? 'ns' : ''} enviada${sent > 1 ? 's' : ''} com sucesso${failed > 0 ? ` (${failed} falha${failed > 1 ? 's' : ''})` : ''}.`,
                  [
                    {
                      text: 'OK',
                      onPress: () => {
                        onClose();
                        onSuccess?.();
                      },
                    },
                  ]
                );
              } else {
                Alert.alert(
                  'Erro',
                  result.error || 'Não foi possível enviar as mensagens.'
                );
              }
            } else {
              Alert.alert(
                'Erro',
                result.error || 'Não foi possível enviar as mensagens.'
              );
            }
          },
        },
      ]
    );
  };

  const formatNextClassInfo = () => {
    if (!nextClass || !includeNextClass) return null;

    const classDate = new Date(nextClass.occurrence_date).toLocaleDateString(
      'pt-BR',
      {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }
    );

    return `${nextClass.classes?.name || 'Aula'} - ${classDate} às ${nextClass.start_time}`;
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.overlayTouchable}
          activeOpacity={1}
          onPress={onClose}
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.headerTitle}>Enviar mensagem</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Ionicons name="close" size={24} color={tokens.colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Recipients */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  Para ({selectedStudents.length})
                </Text>
                <View style={styles.recipientsList}>
                  {selectedStudents.map((student) => (
                    <View key={student.id} style={styles.recipientItem}>
                      <Avatar size="small" src={student.avatar_url} />
                      <View style={styles.recipientInfo}>
                        <Text style={styles.recipientName}>
                          {student.full_name}
                        </Text>
                        <Text style={styles.recipientEmail}>
                          {student.email}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>

              {/* Subject */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Assunto</Text>
                <Input
                  value={subject}
                  onChangeText={setSubject}
                  placeholder="Assunto do email"
                  style={styles.input}
                />
              </View>

              {/* Message */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Mensagem</Text>
                <Input
                  value={message}
                  onChangeText={setMessage}
                  placeholder="Sua mensagem..."
                  multiline
                  numberOfLines={8}
                  style={[styles.input, styles.textArea]}
                  textAlignVertical="top"
                />
                <Text style={styles.placeholderHint}>
                  Use [Nome] para o nome do aluno e [X] para os dias ausentes
                </Text>
              </View>

              {/* Next Class Option */}
              {nextClass && (
                <View style={styles.section}>
                  <TouchableOpacity
                    style={styles.checkboxRow}
                    onPress={() => setIncludeNextClass(!includeNextClass)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={includeNextClass ? 'checkbox' : 'square-outline'}
                      size={24}
                      color={
                        includeNextClass
                          ? tokens.colors.primary
                          : tokens.colors.textSecondary
                      }
                    />
                    <View style={styles.checkboxInfo}>
                      <Text style={styles.checkboxLabel}>
                        Incluir informação da próxima aula
                      </Text>
                      <Text style={styles.checkboxDescription}>
                        {formatNextClassInfo()}
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
              )}

              {/* Actions */}
              <View style={styles.actions}>
                <Button
                  title="Cancelar"
                  onPress={onClose}
                  kind="secondary"
                  style={styles.cancelButton}
                />
                <Button
                  title={loading ? 'Enviando...' : 'Enviar'}
                  onPress={handleSend}
                  loading={loading}
                  kind="primary"
                  style={styles.sendButton}
                />
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  overlayTouchable: {
    ...StyleSheet.absoluteFillObject,
  },
  keyboardView: {
    maxHeight: '90%',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.borderOpaque,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: tokens.colors.text,
  },
  closeButton: {
    padding: 4,
  },
  scrollView: {
    flexGrow: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.borderOpaque,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: tokens.colors.text,
    marginBottom: 12,
  },
  recipientsList: {
    gap: 12,
  },
  recipientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  recipientInfo: {
    flex: 1,
  },
  recipientName: {
    fontSize: 14,
    fontWeight: '500',
    color: tokens.colors.text,
  },
  recipientEmail: {
    fontSize: 12,
    color: tokens.colors.textSecondary,
    marginTop: 2,
  },
  input: {
    marginTop: 0,
  },
  textArea: {
    minHeight: 120,
    paddingTop: 12,
  },
  placeholderHint: {
    fontSize: 12,
    color: tokens.colors.textSecondary,
    marginTop: 8,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkboxInfo: {
    flex: 1,
  },
  checkboxLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: tokens.colors.text,
  },
  checkboxDescription: {
    fontSize: 12,
    color: tokens.colors.textSecondary,
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    paddingTop: 16,
  },
  cancelButton: {
    flex: 1,
  },
  sendButton: {
    flex: 1,
  },
});
