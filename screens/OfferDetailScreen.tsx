import React from "react";
import { StyleSheet, View, Pressable, Alert } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { StatusBadge } from "@/components/StatusBadge";
import { UserTypeBadge } from "@/components/UserTypeBadge";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { Spacing, BorderRadius, Colors, FoodTypeIcons } from "@/constants/theme";
import { OffersStackParamList } from "@/navigation/OffersStackNavigator";

type OfferDetailScreenProps = {
  navigation: NativeStackNavigationProp<OffersStackParamList, "OfferDetail">;
  route: RouteProp<OffersStackParamList, "OfferDetail">;
};

export default function OfferDetailScreen({ navigation, route }: OfferDetailScreenProps) {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { offers, getOrCreateConversation } = useData();
  const { offerId } = route.params;

  const offer = offers.find((o) => o.id === offerId);

  if (!offer) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <ThemedText type="body">Offer not found</ThemedText>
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

  const handleCapture = () => {
    if (user?.userType === "organization") {
      navigation.navigate("CaptureConfirmation", { offerId: offer.id });
    }
  };

  const handleChat = async () => {
    if (!user) return;
    
    try {
      const conversation = await getOrCreateConversation(
        offer.companyId,
        offer.companyName,
        "company",
        offer.id
      );
      navigation.navigate("Conversation" as any, { conversationId: conversation.id });
    } catch (error) {
      Alert.alert("Error", "Could not start conversation");
    }
  };

  const foodTypeLabel = offer.foodType.replace("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const foodTypeIcon = FoodTypeIcons[offer.foodType] || "box";

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <ScreenScrollView contentContainerStyle={styles.scrollContent}>
        {offer.imageUri ? (
          <Image
            source={{ uri: offer.imageUri }}
            style={styles.heroImage}
            contentFit="cover"
          />
        ) : (
          <View style={[styles.placeholderImage, { backgroundColor: theme.backgroundDefault }]}>
            <Feather name={foodTypeIcon as any} size={64} color={theme.textSecondary} />
          </View>
        )}

        <View style={styles.content}>
          <View style={styles.headerRow}>
            <StatusBadge status={offer.status} />
            <View style={styles.foodTypeTag}>
              <Feather name={foodTypeIcon as any} size={14} color={Colors.light.primary} />
              <ThemedText type="small" style={{ color: Colors.light.primary, marginLeft: 4 }}>
                {foodTypeLabel}
              </ThemedText>
            </View>
          </View>

          <ThemedText type="h2" style={styles.title}>
            {offer.title}
          </ThemedText>

          <View style={styles.companyRow}>
            <UserTypeBadge userType="company" size="small" />
            <ThemedText type="body" style={styles.companyName}>
              {offer.companyName}
            </ThemedText>
          </View>

          <ThemedText type="body" style={[styles.description, { color: theme.textSecondary }]}>
            {offer.description}
          </ThemedText>

          <View style={[styles.detailsCard, { backgroundColor: theme.backgroundDefault }]}>
            <View style={styles.detailRow}>
              <Feather name="package" size={20} color={theme.textSecondary} />
              <View style={styles.detailContent}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Quantity
                </ThemedText>
                <ThemedText type="body">
                  {offer.quantity} {offer.unit}
                  {offer.isIndividualPortions ? " (Individual portions)" : ""}
                </ThemedText>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <Feather name="map-pin" size={20} color={theme.textSecondary} />
              <View style={styles.detailContent}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Pickup Location
                </ThemedText>
                <ThemedText type="body">{offer.pickupAddress}</ThemedText>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <Feather name="clock" size={20} color={theme.textSecondary} />
              <View style={styles.detailContent}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Pickup Time
                </ThemedText>
                <ThemedText type="body">{formatDate(offer.pickupTime)}</ThemedText>
              </View>
            </View>

            {offer.specialInstructions ? (
              <>
                <View style={styles.divider} />
                <View style={styles.detailRow}>
                  <Feather name="info" size={20} color={theme.textSecondary} />
                  <View style={styles.detailContent}>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>
                      Special Instructions
                    </ThemedText>
                    <ThemedText type="body">{offer.specialInstructions}</ThemedText>
                  </View>
                </View>
              </>
            ) : null}
          </View>
        </View>
      </ScreenScrollView>

      <View style={[styles.footer, { backgroundColor: theme.backgroundRoot, borderTopColor: theme.border }]}>
        {user?.userType === "organization" && offer.status === "available" ? (
          <View style={styles.footerButtons}>
            <Pressable
              onPress={handleChat}
              style={[styles.chatButton, { borderColor: Colors.light.primary }]}
            >
              <Feather name="message-circle" size={24} color={Colors.light.primary} />
            </Pressable>
            <Button onPress={handleCapture} style={styles.captureButton}>
              Capture Offer
            </Button>
          </View>
        ) : user?.id !== offer.companyId ? (
          <Button onPress={handleChat}>
            <Feather name="message-circle" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
            Contact {offer.companyName}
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
    paddingHorizontal: 0,
    paddingTop: 0,
  },
  heroImage: {
    width: "100%",
    height: 250,
  },
  placeholderImage: {
    width: "100%",
    height: 250,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    padding: Spacing.xl,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  foodTypeTag: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
    backgroundColor: Colors.light.primary + "15",
  },
  title: {
    marginBottom: Spacing.sm,
  },
  companyRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  companyName: {
    marginLeft: Spacing.sm,
    fontWeight: "500",
  },
  description: {
    marginBottom: Spacing.xl,
  },
  detailsCard: {
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  detailContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(0,0,0,0.05)",
    marginVertical: Spacing.md,
  },
  footer: {
    padding: Spacing.xl,
    borderTopWidth: 1,
  },
  footerButtons: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  chatButton: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  captureButton: {
    flex: 1,
  },
});
