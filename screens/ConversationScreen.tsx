import React, { useState, useRef, useEffect } from "react";
import { StyleSheet, View, TextInput, Pressable, FlatList, Platform } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";
import { Message } from "@/types";
import { ChatStackParamList } from "@/navigation/ChatStackNavigator";

type ConversationScreenProps = {
  navigation: NativeStackNavigationProp<ChatStackParamList, "Conversation">;
  route: RouteProp<ChatStackParamList, "Conversation">;
};

export default function ConversationScreen({ navigation, route }: ConversationScreenProps) {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { conversations, getConversationMessages, sendMessage, markMessagesAsRead } = useData();
  const insets = useSafeAreaInsets();
  const { conversationId } = route.params;
  const [messageText, setMessageText] = useState("");
  const flatListRef = useRef<FlatList>(null);

  const conversation = conversations.find((c) => c.id === conversationId);
  const messages = getConversationMessages(conversationId);

  const otherId = conversation?.participants.find((p) => p !== user?.id) || "";

  useEffect(() => {
    if (conversation) {
      const otherName = conversation.participantNames[otherId];
      navigation.setOptions({ title: otherName });
      markMessagesAsRead(conversationId);
    }
  }, [conversation, otherId]);

  const handleSend = async () => {
    if (!messageText.trim() || !conversation) return;

    try {
      await sendMessage(conversationId, otherId, messageText.trim());
      setMessageText("");
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderMessage = ({ item, index }: { item: Message; index: number }) => {
    const isMe = item.senderId === user?.id;
    const showDate =
      index === 0 ||
      new Date(messages[index - 1].timestamp).toDateString() !==
        new Date(item.timestamp).toDateString();

    return (
      <>
        {showDate ? (
          <View style={styles.dateSeparator}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {new Date(item.timestamp).toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </ThemedText>
          </View>
        ) : null}
        <View
          style={[
            styles.messageContainer,
            isMe ? styles.myMessageContainer : styles.theirMessageContainer,
          ]}
        >
          <View
            style={[
              styles.messageBubble,
              isMe
                ? [styles.myMessage, { backgroundColor: Colors.light.primary }]
                : [styles.theirMessage, { backgroundColor: theme.backgroundDefault }],
            ]}
          >
            <ThemedText
              type="body"
              style={{ color: isMe ? "#FFFFFF" : theme.text }}
            >
              {item.content}
            </ThemedText>
            <ThemedText
              type="small"
              style={[
                styles.messageTime,
                { color: isMe ? "rgba(255,255,255,0.7)" : theme.textSecondary },
              ]}
            >
              {formatTime(item.timestamp)}
            </ThemedText>
          </View>
        </View>
      </>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Feather name="message-circle" size={48} color={theme.textSecondary} />
      <ThemedText type="body" style={[styles.emptyText, { color: theme.textSecondary }]}>
        No messages yet. Start the conversation!
      </ThemedText>
    </View>
  );

  if (!conversation) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <ThemedText type="body">Conversation not found</ThemedText>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.messagesList,
          messages.length === 0 && styles.emptyList,
        ]}
        ListEmptyComponent={renderEmpty}
        onContentSizeChange={() => {
          if (messages.length > 0) {
            flatListRef.current?.scrollToEnd({ animated: false });
          }
        }}
      />

      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: theme.backgroundRoot,
            paddingBottom: Platform.OS === "ios" ? insets.bottom : Spacing.md,
            borderTopColor: theme.border,
          },
        ]}
      >
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.backgroundDefault,
              color: theme.text,
            },
          ]}
          value={messageText}
          onChangeText={setMessageText}
          placeholder="Type a message..."
          placeholderTextColor={theme.textSecondary}
          multiline
          maxLength={1000}
        />
        <Pressable
          onPress={handleSend}
          disabled={!messageText.trim()}
          style={({ pressed }) => [
            styles.sendButton,
            {
              backgroundColor: messageText.trim()
                ? Colors.light.primary
                : theme.backgroundDefault,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Feather
            name="send"
            size={20}
            color={messageText.trim() ? "#FFFFFF" : theme.textSecondary}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  messagesList: {
    padding: Spacing.lg,
    flexGrow: 1,
  },
  emptyList: {
    justifyContent: "center",
    alignItems: "center",
  },
  dateSeparator: {
    alignItems: "center",
    marginVertical: Spacing.lg,
  },
  messageContainer: {
    marginBottom: Spacing.sm,
  },
  myMessageContainer: {
    alignItems: "flex-end",
  },
  theirMessageContainer: {
    alignItems: "flex-start",
  },
  messageBubble: {
    maxWidth: "80%",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  myMessage: {
    borderBottomRightRadius: 4,
  },
  theirMessage: {
    borderBottomLeftRadius: 4,
  },
  messageTime: {
    marginTop: 4,
    fontSize: 11,
    alignSelf: "flex-end",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    marginTop: Spacing.md,
    textAlign: "center",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    padding: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 100,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    fontSize: 16,
    marginRight: Spacing.sm,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
});
