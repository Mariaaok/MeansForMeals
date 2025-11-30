import React, { useState, useCallback } from "react";
import { StyleSheet, View, Pressable, RefreshControl } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { ScreenFlatList } from "@/components/ScreenFlatList";
import { ThemedText } from "@/components/ThemedText";
import { OfferCard } from "@/components/OfferCard";
import { TaskCard } from "@/components/TaskCard";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { Spacing, Colors } from "@/constants/theme";
import { Offer, Task, OfferStatus, TaskStatus } from "@/types";
import { ActivityStackParamList } from "@/navigation/ActivityStackNavigator";

type MyActivityScreenProps = {
  navigation: NativeStackNavigationProp<ActivityStackParamList, "ActivityList">;
};

type StatusFilter = "active" | "completed" | "all";

export default function MyActivityScreen({ navigation }: MyActivityScreenProps) {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { getUserOffers, getUserTasks, refreshData } = useData();
  const [filter, setFilter] = useState<StatusFilter>("active");
  const [refreshing, setRefreshing] = useState(false);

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

  const userOffers = getUserOffers();
  const userTasks = getUserTasks();

  const isCompany = user?.userType === "company";
  const isVolunteer = user?.userType === "volunteer";

  const getTitle = () => {
    if (isCompany) return "My Donations";
    if (isVolunteer) return "My Tasks";
    return "My Captures";
  };

  const filteredItems = (): (Offer | Task)[] => {
    if (isVolunteer) {
      return userTasks.filter((task) => {
        if (filter === "active") return task.status !== "completed";
        if (filter === "completed") return task.status === "completed";
        return true;
      });
    }

    return userOffers.filter((offer) => {
      if (filter === "active") return offer.status !== "completed";
      if (filter === "completed") return offer.status === "completed";
      return true;
    });
  };

  const items = filteredItems();

  const renderItem = ({ item }: { item: Offer | Task }) => {
    if ("offerId" in item) {
      return (
        <TaskCard
          task={item}
          onPress={() => navigation.navigate("TaskDetail" as any, { taskId: item.id })}
        />
      );
    }
    return (
      <OfferCard
        offer={item}
        onPress={() => navigation.navigate("OfferDetail" as any, { offerId: item.id })}
      />
    );
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.filtersContainer}>
        {(["active", "completed", "all"] as StatusFilter[]).map((status) => (
          <Pressable
            key={status}
            onPress={() => setFilter(status)}
            style={[
              styles.filterChip,
              {
                backgroundColor:
                  filter === status ? Colors.light.primary : theme.backgroundDefault,
              },
            ]}
          >
            <ThemedText
              type="small"
              style={{
                color: filter === status ? "#FFFFFF" : theme.text,
                fontWeight: filter === status ? "600" : "400",
                textTransform: "capitalize",
              }}
            >
              {status}
            </ThemedText>
          </Pressable>
        ))}
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Feather
        name={isVolunteer ? "truck" : isCompany ? "gift" : "heart"}
        size={64}
        color={theme.textSecondary}
      />
      <ThemedText type="h3" style={styles.emptyTitle}>
        {isVolunteer
          ? "No tasks yet"
          : isCompany
          ? "No donations yet"
          : "No captures yet"}
      </ThemedText>
      <ThemedText type="body" style={[styles.emptyText, { color: theme.textSecondary }]}>
        {isVolunteer
          ? "Accept tasks from the Tasks tab to start helping"
          : isCompany
          ? "Create your first offer from the Offers tab"
          : "Capture offers from the Offers tab to get started"}
      </ThemedText>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <ScreenFlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={items.length === 0 ? styles.emptyList : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    marginBottom: Spacing.lg,
  },
  filtersContainer: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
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
