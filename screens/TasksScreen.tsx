import React, { useState, useCallback } from "react";
import { StyleSheet, View, Pressable, RefreshControl } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { ScreenFlatList } from "@/components/ScreenFlatList";
import { ThemedText } from "@/components/ThemedText";
import { TaskCard } from "@/components/TaskCard";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { Spacing, Colors } from "@/constants/theme";
import { Task, TaskStatus } from "@/types";
import { TasksStackParamList } from "@/navigation/TasksStackNavigator";

type TasksScreenProps = {
  navigation: NativeStackNavigationProp<TasksStackParamList, "TasksList">;
};

type TaskFilter = "available" | "mine" | "completed";

export default function TasksScreen({ navigation }: TasksScreenProps) {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { tasks, getAvailableTasks, getUserTasks, refreshData } = useData();
  const [filter, setFilter] = useState<TaskFilter>("available");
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

  const getFilteredTasks = (): Task[] => {
    if (filter === "available") {
      return getAvailableTasks();
    }
    if (filter === "mine") {
      return tasks.filter(
        (t) =>
          t.assignedTo === user?.id ||
          t.organizationId === user?.id ||
          t.companyId === user?.id
      ).filter((t) => t.status !== "completed");
    }
    return tasks.filter((t) => t.status === "completed");
  };

  const filteredTasks = getFilteredTasks();

  const renderItem = ({ item }: { item: Task }) => (
    <TaskCard
      task={item}
      onPress={() => navigation.navigate("TaskDetail", { taskId: item.id })}
    />
  );

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.filtersContainer}>
        <Pressable
          onPress={() => setFilter("available")}
          style={[
            styles.filterChip,
            {
              backgroundColor:
                filter === "available" ? Colors.light.primary : theme.backgroundDefault,
            },
          ]}
        >
          <ThemedText
            type="small"
            style={{
              color: filter === "available" ? "#FFFFFF" : theme.text,
              fontWeight: filter === "available" ? "600" : "400",
            }}
          >
            Available
          </ThemedText>
        </Pressable>

        <Pressable
          onPress={() => setFilter("mine")}
          style={[
            styles.filterChip,
            {
              backgroundColor:
                filter === "mine" ? Colors.light.primary : theme.backgroundDefault,
            },
          ]}
        >
          <ThemedText
            type="small"
            style={{
              color: filter === "mine" ? "#FFFFFF" : theme.text,
              fontWeight: filter === "mine" ? "600" : "400",
            }}
          >
            Assigned to Me
          </ThemedText>
        </Pressable>

        <Pressable
          onPress={() => setFilter("completed")}
          style={[
            styles.filterChip,
            {
              backgroundColor:
                filter === "completed" ? Colors.light.primary : theme.backgroundDefault,
            },
          ]}
        >
          <ThemedText
            type="small"
            style={{
              color: filter === "completed" ? "#FFFFFF" : theme.text,
              fontWeight: filter === "completed" ? "600" : "400",
            }}
          >
            Completed
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Feather name="truck" size={64} color={theme.textSecondary} />
      <ThemedText type="h3" style={styles.emptyTitle}>
        {filter === "available"
          ? "No tasks available"
          : filter === "mine"
          ? "No tasks assigned"
          : "No completed tasks"}
      </ThemedText>
      <ThemedText type="body" style={[styles.emptyText, { color: theme.textSecondary }]}>
        {filter === "available"
          ? "New tasks will appear when organizations capture food donations"
          : filter === "mine"
          ? "Accept available tasks to start helping with deliveries"
          : "Completed tasks will appear here"}
      </ThemedText>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <ScreenFlatList
        data={filteredTasks}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={filteredTasks.length === 0 ? styles.emptyList : undefined}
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
    flexWrap: "wrap",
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
