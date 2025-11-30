import React from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Colors, FoodTypeIcons } from "@/constants/theme";
import { Task, TaskStatus } from "@/types";

interface TaskCardProps {
  task: Task;
  onPress?: () => void;
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.3,
  stiffness: 150,
  overshootClamping: true,
  energyThreshold: 0.001,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const getTaskStatusInfo = (status: TaskStatus) => {
  const statusMap: { [key in TaskStatus]: { color: string; label: string } } = {
    available: { color: Colors.light.statusAvailable, label: "Available" },
    assigned: { color: Colors.light.statusCaptured, label: "Assigned" },
    in_progress: { color: Colors.light.statusInTransit, label: "In Progress" },
    completed: { color: Colors.light.statusCompleted, label: "Completed" },
  };
  return statusMap[status];
};

export function TaskCard({ task, onPress }: TaskCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, springConfig);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, springConfig);
  };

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

  const statusInfo = getTaskStatusInfo(task.status);
  const foodTypeIcon = FoodTypeIcons[task.foodType] || "box";

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.card,
        { backgroundColor: theme.backgroundDefault },
        animatedStyle,
      ]}
    >
      <View style={styles.header}>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: statusInfo.color + "20" },
          ]}
        >
          <ThemedText
            type="small"
            style={{ color: statusInfo.color, fontWeight: "600", fontSize: 12 }}
          >
            {statusInfo.label}
          </ThemedText>
        </View>
        <View style={styles.distanceBadge}>
          <Feather name="navigation" size={12} color={theme.textSecondary} />
          <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4 }}>
            {task.estimatedDistance}
          </ThemedText>
        </View>
      </View>

      <ThemedText type="h4" numberOfLines={2} style={styles.title}>
        {task.offerTitle}
      </ThemedText>

      <View style={styles.infoRow}>
        <Feather name={foodTypeIcon as any} size={14} color={Colors.light.primary} />
        <ThemedText type="small" style={{ marginLeft: 4 }}>
          {task.quantity} {task.unit}
        </ThemedText>
      </View>

      <View style={styles.routeContainer}>
        <View style={styles.locationRow}>
          <View style={[styles.locationDot, { backgroundColor: Colors.light.success }]} />
          <ThemedText type="small" style={[styles.locationText, { color: theme.textSecondary }]} numberOfLines={1}>
            {task.pickupAddress}
          </ThemedText>
        </View>
        <View style={styles.routeLine} />
        <View style={styles.locationRow}>
          <View style={[styles.locationDot, { backgroundColor: Colors.light.primary }]} />
          <ThemedText type="small" style={[styles.locationText, { color: theme.textSecondary }]} numberOfLines={1}>
            {task.deliveryAddress}
          </ThemedText>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.footerItem}>
          <Feather name="clock" size={14} color={theme.textSecondary} />
          <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4 }}>
            {formatDate(task.pickupTime)}
          </ThemedText>
        </View>
        {task.assignedToName ? (
          <View style={styles.footerItem}>
            <Feather name="user" size={14} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4 }}>
              {task.assignedToName}
            </ThemedText>
          </View>
        ) : null}
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  distanceBadge: {
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    marginBottom: Spacing.sm,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  routeContainer: {
    marginBottom: Spacing.md,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  locationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.sm,
  },
  locationText: {
    flex: 1,
  },
  routeLine: {
    width: 1,
    height: 16,
    backgroundColor: "#E0E0E0",
    marginLeft: 3.5,
    marginVertical: 2,
  },
  footer: {
    flexDirection: "row",
    gap: Spacing.lg,
  },
  footerItem: {
    flexDirection: "row",
    alignItems: "center",
  },
});
