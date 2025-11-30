import React from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { StatusBadge } from "@/components/StatusBadge";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Colors, FoodTypeIcons } from "@/constants/theme";
import { Offer } from "@/types";

interface OfferCardProps {
  offer: Offer;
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

export function OfferCard({ offer, onPress }: OfferCardProps) {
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

  const foodTypeLabel = offer.foodType.replace("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const foodTypeIcon = FoodTypeIcons[offer.foodType] || "box";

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
      {offer.imageUri ? (
        <Image
          source={{ uri: offer.imageUri }}
          style={styles.image}
          contentFit="cover"
        />
      ) : (
        <View style={[styles.imagePlaceholder, { backgroundColor: theme.backgroundSecondary }]}>
          <Feather name={foodTypeIcon as any} size={32} color={theme.textSecondary} />
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <StatusBadge status={offer.status} />
          <View style={styles.foodTypeTag}>
            <Feather name={foodTypeIcon as any} size={12} color={Colors.light.primary} />
            <ThemedText type="small" style={styles.foodTypeText}>
              {foodTypeLabel}
            </ThemedText>
          </View>
        </View>

        <ThemedText type="h4" numberOfLines={2} style={styles.title}>
          {offer.title}
        </ThemedText>

        <ThemedText type="small" style={[styles.companyName, { color: theme.textSecondary }]}>
          {offer.companyName}
        </ThemedText>

        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Feather name="package" size={14} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4 }}>
              {offer.quantity} {offer.unit}
            </ThemedText>
          </View>
          <View style={styles.detailItem}>
            <Feather name="clock" size={14} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4 }}>
              {formatDate(offer.pickupTime)}
            </ThemedText>
          </View>
        </View>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
    marginBottom: Spacing.md,
  },
  image: {
    width: "100%",
    height: 160,
  },
  imagePlaceholder: {
    width: "100%",
    height: 160,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    padding: Spacing.md,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  foodTypeTag: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
    backgroundColor: Colors.light.primary + "15",
  },
  foodTypeText: {
    color: Colors.light.primary,
    marginLeft: 4,
    fontSize: 12,
  },
  title: {
    marginBottom: 4,
  },
  companyName: {
    marginBottom: Spacing.sm,
  },
  detailsRow: {
    flexDirection: "row",
    gap: Spacing.lg,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
  },
});
