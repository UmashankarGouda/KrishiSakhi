
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { commonStyles, colors, typography, spacing } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { getChatHistory, addChatMessage, ChatMessage } from '@/utils/storage';
import { generateResponse, speakText, mockVoiceRecognition } from '@/utils/chatbot';

export default function ChatbotScreen() {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    loadChatHistory();
    // Add welcome message if no history
    addWelcomeMessage();
  }, []);

  const loadChatHistory = async () => {
    try {
      const chatHistory = await getChatHistory();
      setMessages(chatHistory);
      console.log('Chat history loaded:', chatHistory.length, 'messages');
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  const addWelcomeMessage = async () => {
    try {
      const chatHistory = await getChatHistory();
      if (chatHistory.length === 0) {
        const welcomeMessage: ChatMessage = {
          id: Date.now().toString(),
          text: "Hello! I'm your farming assistant. Ask me about weather, soil, irrigation, pests, or any farming-related questions.",
          isUser: false,
          timestamp: new Date().toISOString(),
        };
        await addChatMessage(welcomeMessage);
        setMessages([welcomeMessage]);
      }
    } catch (error) {
      console.error('Error adding welcome message:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isUser: true,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    await addChatMessage(userMessage);
    
    const currentInput = inputText.trim();
    setInputText('');
    setIsLoading(true);

    try {
      // Generate response
      const response = generateResponse(currentInput);
      
      // Simulate processing delay
      setTimeout(async () => {
        const botMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          text: response.text,
          isUser: false,
          timestamp: new Date().toISOString(),
        };

        setMessages(prev => [...prev, botMessage]);
        await addChatMessage(botMessage);
        
        // Speak the response
        await speakText(response.text);
        
        setIsLoading(false);
      }, 1500);

    } catch (error) {
      console.error('Error generating response:', error);
      setIsLoading(false);
      Alert.alert(t('common.error'), 'Failed to generate response');
    }
  };

  const handleVoiceInput = async () => {
    if (isListening) return;

    setIsListening(true);
    console.log('Starting voice input...');

    try {
      const voiceInput = await mockVoiceRecognition();
      setInputText(voiceInput);
      setIsListening(false);
      
      // Auto-send the voice input
      setTimeout(() => {
        handleSendMessage();
      }, 500);

    } catch (error) {
      console.error('Error with voice input:', error);
      setIsListening(false);
      Alert.alert(t('common.error'), 'Voice input failed');
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View style={commonStyles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{t('chatbot.title')}</Text>
      </View>

      {/* Messages */}
      <ScrollView
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((message) => (
          <View
            key={message.id}
            style={[
              styles.messageContainer,
              message.isUser ? styles.userMessage : styles.botMessage,
            ]}
          >
            <View
              style={[
                styles.messageBubble,
                message.isUser ? styles.userBubble : styles.botBubble,
              ]}
            >
              <Text
                style={[
                  styles.messageText,
                  message.isUser ? styles.userText : styles.botText,
                ]}
              >
                {message.text}
              </Text>
              <Text
                style={[
                  styles.messageTime,
                  message.isUser ? styles.userTime : styles.botTime,
                ]}
              >
                {formatTime(message.timestamp)}
              </Text>
            </View>
          </View>
        ))}

        {isLoading && (
          <View style={[styles.messageContainer, styles.botMessage]}>
            <View style={[styles.messageBubble, styles.botBubble]}>
              <Text style={[styles.messageText, styles.botText]}>
                {t('chatbot.processing')}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Input Area */}
      <View style={styles.inputContainer}>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.textInput}
            placeholder={t('chatbot.placeholder')}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
            editable={!isLoading && !isListening}
          />
          
          <TouchableOpacity
            style={[styles.voiceButton, isListening && styles.listeningButton]}
            onPress={handleVoiceInput}
            disabled={isLoading}
          >
            <IconSymbol
              name="mic"
              size={20}
              color={isListening ? '#FFFFFF' : colors.primary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.sendButton, (!inputText.trim() || isLoading) && styles.disabledButton]}
            onPress={handleSendMessage}
            disabled={!inputText.trim() || isLoading || isListening}
          >
            <IconSymbol name="send" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {isListening && (
          <Text style={styles.listeningText}>{t('chatbot.listening')}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  title: {
    ...typography.h2,
    textAlign: 'center',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: spacing.lg,
  },
  messageContainer: {
    marginBottom: spacing.md,
  },
  userMessage: {
    alignItems: 'flex-end',
  },
  botMessage: {
    alignItems: 'flex-start',
  },
  messageBubble: {
    maxWidth: '80%',
    borderRadius: 16,
    padding: spacing.md,
  },
  userBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  botBubble: {
    backgroundColor: colors.surface,
    borderBottomLeftRadius: 4,
  },
  messageText: {
    ...typography.body,
    lineHeight: 20,
  },
  userText: {
    color: '#FFFFFF',
  },
  botText: {
    color: colors.text,
  },
  messageTime: {
    ...typography.caption,
    fontSize: 11,
    marginTop: spacing.xs,
  },
  userTime: {
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'right',
  },
  botTime: {
    color: colors.textSecondary,
  },
  inputContainer: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
    maxHeight: 100,
    fontSize: 16,
    backgroundColor: colors.background,
  },
  voiceButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  listeningButton: {
    backgroundColor: colors.error,
    borderColor: colors.error,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    backgroundColor: colors.textSecondary,
  },
  listeningText: {
    ...typography.caption,
    color: colors.error,
    textAlign: 'center',
    marginTop: spacing.sm,
    fontWeight: '600',
  },
});
