import React, { useCallback } from "react";
import { StyleSheet, View, Pressable, RefreshControl } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { ScreenFlatList } from "@/components/ScreenFlatList";
import { ThemedText } from "@/components/ThemedText";
import { UserTypeBadge } from "@/components/UserTypeBadge";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";
import { Conversation } from "@/types";
import { ChatStackParamList } from "@/navigation/ChatStackNavigator";

type ChatScreenProps = {
  navigation: NativeStackNavigationProp<ChatStackParamList, "ConversationsList">;
};

export default function ChatScreen({ navigation }: ChatScreenProps) {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { conversations, refreshData } = useData();
  const [refreshing, setRefreshing] = React.useState(false);

  useFocusEffect(
    useCallback(() => {
      refreshData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const userConversations = conversations.filter((c) =>
    c.participants.includes(user?.id || "")
  );

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else if (days === 1) {
      return "Yesterday";
    } else if (days < 7) {
      return date.toLocaleDateString("en-US", { weekday: "short" });
    }
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const getOtherParticipant = (conversation: Conversation) => {
    const otherId = conversation.participants.find((p) => p !== user?.id);
    return {
      id: otherId || "",
      name: otherId ? conversation.participantNames[otherId] : "Unknown",
      type: otherId ? conversation.participantTypes[otherId] : "company",
    };
  };

  const renderItem = ({ item }: { item: Conversation }) => {
    const other = getOtherParticipant(item);
    const unreadCount = user?.id ? item.unreadCount[user.id] || 0 : 0;

    return (
      <Pressable
        onPress={() => navigation.navigate("Conversation", { conversationId: item.id })}
        style={({ pressed }) => [
          styles.conversationItem,
          {
            backgroundColor: theme.backgroundDefault,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >
        <View style={styles.avatarContainer}>
          <UserTypeBadge userType={other.type as any} size="medium" showLabel={false} />
        </View>

        <View style={styles.conversationContent}>
          <View style={styles.conversationHeader}>
            <ThemedText type="body" style={styles.conversationName} numberOfLines={1}>
              {other.name}
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {formatTime(item.lastMessageTime)}
            </ThemedText>
          </View>
          <View style={styles.messagePreviewRow}>
            <ThemedText
              type="small"
              style={[styles.messagePreview, { color: theme.textSecondary }]}
              numberOfLines={1}
            >
              {item.lastMessage || "No messages yet"}
            </ThemedText>
            {unreadCount > 0 ? (
              <View style={[styles.unreadBadge, { backgroundColor: Colors.light.primary }]}>
                <ThemedText type="small" style={styles.unreadText}>
                  {unreadCount > 9 ? "9+" : unreadCount}
                </ThemedText>
              </View>
            ) : null}
          </View>
        </View>

        <Feather name="chevron-right" size={20} color={theme.textSecondary} />
      </Pressable>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Feather name="message-circle" size={64} color={theme.textSecondary} />
      <ThemedText type="h3" style={styles.emptyTitle}>
        No conversations yet
      </ThemedText>
      <ThemedText type="body" style={[styles.emptyText, { color: theme.textSecondary }]}>
        Start a conversation by contacting someone from an offer or task
      </ThemedText>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <ScreenFlatList
        data={userConversations}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={userConversations.length === 0 ? styles.emptyList : undefined}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  conversationItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  avatarContainer: {
    marginRight: Spacing.md,
  },
  conversationContent: {
    flex: 1,
  },
  conversationHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  conversationName: {
    fontWeight: "600",
    flex: 1,
    marginRight: Spacing.sm,
  },
  messagePreviewRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  messagePreview: {
    flex: 1,
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
    marginLeft: Spacing.sm,
  },
  unreadText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing["5xl"],
  },
  emptyTitle: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  emptyText: {
    textAlign: "center",
    paddingHorizontal: Spacing.xl,
  },
  emptyList: {
    flexGrow: 1,
  },
});
