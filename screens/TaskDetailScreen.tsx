import React from "react";
import { StyleSheet, View, Alert } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { StatusBadge } from "@/components/StatusBadge";
import { UserTypeBadge } from "@/components/UserTypeBadge";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { Spacing, BorderRadius, Colors, FoodTypeIcons } from "@/constants/theme";
import Spacer from "@/components/Spacer";
import { TaskStatus } from "@/types";
import { TasksStackParamList } from "@/navigation/TasksStackNavigator";

type TaskDetailScreenProps = {
  navigation: NativeStackNavigationProp<TasksStackParamList, "TaskDetail">;
  route: RouteProp<TasksStackParamList, "TaskDetail">;
};

export default function TaskDetailScreen({ navigation, route }: TaskDetailScreenProps) {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { tasks, assignTask, updateTaskStatus } = useData();
  const { taskId } = route.params;

  const task = tasks.find((t) => t.id === taskId);

  if (!task) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <ThemedText type="body">Task not found</ThemedText>
      </View>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleAcceptTask = async () => {
    try {
      await assignTask(task.id);
      Alert.alert("Success", "Task accepted! You can now start the pickup.");
    } catch (error) {
      Alert.alert("Error", "Could not accept task");
    }
  };

  const handleStartPickup = async () => {
    try {
      await updateTaskStatus(task.id, "in_progress");
      Alert.alert("Started", "Task is now in progress");
    } catch (error) {
      Alert.alert("Error", "Could not update task status");
    }
  };

  const handleCompleteTask = async () => {
    Alert.alert(
      "Complete Delivery",
      "Are you sure you have completed this delivery?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Complete",
          onPress: async () => {
            try {
              await updateTaskStatus(task.id, "completed");
              Alert.alert("Completed", "Thank you for helping reduce food waste!");
              navigation.goBack();
            } catch (error) {
              Alert.alert("Error", "Could not complete task");
            }
          },
        },
      ]
    );
  };

  const isAssignedToMe = task.assignedTo === user?.id;
  const isVolunteer = user?.userType === "volunteer";
  const foodTypeIcon = FoodTypeIcons[task.foodType] || "box";

  const getTaskStatusBadge = (status: TaskStatus) => {
    const statusMap: { [key in TaskStatus]: { color: string; label: string } } = {
      available: { color: Colors.light.statusAvailable, label: "Available" },
      assigned: { color: Colors.light.statusCaptured, label: "Assigned" },
      in_progress: { color: Colors.light.statusInTransit, label: "In Progress" },
      completed: { color: Colors.light.statusCompleted, label: "Completed" },
    };
    return statusMap[status];
  };

  const statusInfo = getTaskStatusBadge(task.status);

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <ScreenScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerRow}>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusInfo.color + "20" },
            ]}
          >
            <ThemedText
              type="small"
              style={{ color: statusInfo.color, fontWeight: "600" }}
            >
              {statusInfo.label}
            </ThemedText>
          </View>
        </View>

        <ThemedText type="h2" style={styles.title}>
          {task.offerTitle}
        </ThemedText>

        <View style={styles.infoRow}>
          <Feather name={foodTypeIcon as any} size={16} color={Colors.light.primary} />
          <ThemedText type="body" style={{ marginLeft: Spacing.sm }}>
            {task.quantity} {task.unit}
          </ThemedText>
        </View>

        <Spacer height={Spacing.xl} />

        <View style={[styles.routeCard, { backgroundColor: theme.backgroundDefault }]}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Route Details
          </ThemedText>

          <View style={styles.locationRow}>
            <View style={[styles.locationIcon, { backgroundColor: Colors.light.success + "20" }]}>
              <Feather name="arrow-up-circle" size={20} color={Colors.light.success} />
            </View>
            <View style={styles.locationContent}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Pickup
              </ThemedText>
              <ThemedText type="body">{task.pickupAddress}</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 2 }}>
                {formatDate(task.pickupTime)}
              </ThemedText>
            </View>
          </View>

          <View style={styles.routeLine} />

          <View style={styles.locationRow}>
            <View style={[styles.locationIcon, { backgroundColor: Colors.light.primary + "20" }]}>
              <Feather name="arrow-down-circle" size={20} color={Colors.light.primary} />
            </View>
            <View style={styles.locationContent}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Delivery
              </ThemedText>
              <ThemedText type="body">{task.deliveryAddress}</ThemedText>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.distanceRow}>
            <Feather name="navigation" size={16} color={theme.textSecondary} />
            <ThemedText type="body" style={{ marginLeft: Spacing.sm }}>
              {task.estimatedDistance}
            </ThemedText>
          </View>
        </View>

        <Spacer height={Spacing.xl} />

        <View style={[styles.contactsCard, { backgroundColor: theme.backgroundDefault }]}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Contacts
          </ThemedText>

          <View style={styles.contactRow}>
            <UserTypeBadge userType="company" size="small" />
            <View style={styles.contactContent}>
              <ThemedText type="body">{task.companyName}</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Company (Pickup)
              </ThemedText>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.contactRow}>
            <UserTypeBadge userType="organization" size="small" />
            <View style={styles.contactContent}>
              <ThemedText type="body">{task.organizationName}</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Organization (Delivery)
              </ThemedText>
            </View>
          </View>

          {task.assignedToName ? (
            <>
              <View style={styles.divider} />
              <View style={styles.contactRow}>
                <UserTypeBadge userType="volunteer" size="small" />
                <View style={styles.contactContent}>
                  <ThemedText type="body">{task.assignedToName}</ThemedText>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Volunteer (Assigned)
                  </ThemedText>
                </View>
              </View>
            </>
          ) : null}
        </View>
      </ScreenScrollView>

      <View style={[styles.footer, { backgroundColor: theme.backgroundRoot, borderTopColor: theme.border }]}>
        {task.status === "available" && isVolunteer ? (
          <Button onPress={handleAcceptTask}>Accept Task</Button>
        ) : task.status === "assigned" && isAssignedToMe ? (
          <Button onPress={handleStartPickup}>
            <Feather name="navigation" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
            Start Pickup
          </Button>
        ) : task.status === "in_progress" && isAssignedToMe ? (
          <Button onPress={handleCompleteTask}>
            <Feather name="check-circle" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
            Complete Delivery
          </Button>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing["4xl"],
  },
  headerRow: {
    flexDirection: "row",
    marginBottom: Spacing.md,
  },
  statusBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  title: {
    marginBottom: Spacing.sm,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
  },
  routeCard: {
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  locationIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  locationContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  routeLine: {
    width: 2,
    height: 30,
    backgroundColor: "#E0E0E0",
    marginLeft: 17,
    marginVertical: Spacing.xs,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(0,0,0,0.05)",
    marginVertical: Spacing.md,
  },
  distanceRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  contactsCard: {
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  contactContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  footer: {
    padding: Spacing.xl,
    borderTopWidth: 1,
  },
});
