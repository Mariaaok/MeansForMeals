import React, { useState } from "react";
import { StyleSheet, View, TextInput, Alert, ActivityIndicator } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { ScreenKeyboardAwareScrollView } from "@/components/ScreenKeyboardAwareScrollView";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { StatusBadge } from "@/components/StatusBadge";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { Spacing, BorderRadius, Typography, Colors, FoodTypeIcons } from "@/constants/theme";
import Spacer from "@/components/Spacer";
import { OffersStackParamList } from "@/navigation/OffersStackNavigator";

type CaptureConfirmationScreenProps = {
  navigation: NativeStackNavigationProp<OffersStackParamList, "CaptureConfirmation">;
  route: RouteProp<OffersStackParamList, "CaptureConfirmation">;
};

export default function CaptureConfirmationScreen({ navigation, route }: CaptureConfirmationScreenProps) {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { offers, captureOffer } = useData();
  const { offerId } = route.params;

  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || "");
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);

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

  const handleConfirm = async () => {
    if (!deliveryAddress.trim()) {
      Alert.alert("Required", "Please enter a delivery address");
      return;
    }

    setIsLoading(true);

    try {
      await captureOffer(offerId, deliveryAddress.trim());

      Alert.alert(
        "Success",
        "You have successfully captured this offer! A task has been created for volunteers to help with delivery.",
        [
          {
            text: "OK",
            onPress: () => navigation.navigate("OffersList"),
          },
        ]
      );
    } catch (error) {
      Alert.alert("Error", "Could not capture offer. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  const foodTypeIcon = FoodTypeIcons[offer.foodType] || "box";

  const inputStyle = [
    styles.input,
    {
      backgroundColor: theme.backgroundDefault,
      color: theme.text,
    },
  ];

  return (
    <ScreenKeyboardAwareScrollView>
      <ThemedText type="h3" style={styles.sectionTitle}>
        Offer Summary
      </ThemedText>

      <View style={[styles.offerCard, { backgroundColor: theme.backgroundDefault }]}>
        <View style={styles.offerHeader}>
          {offer.imageUri ? (
            <Image source={{ uri: offer.imageUri }} style={styles.offerImage} contentFit="cover" />
          ) : (
            <View style={[styles.offerImagePlaceholder, { backgroundColor: theme.backgroundSecondary }]}>
              <Feather name={foodTypeIcon as any} size={24} color={theme.textSecondary} />
            </View>
          )}
          <View style={styles.offerInfo}>
            <ThemedText type="h4" numberOfLines={2}>
              {offer.title}
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {offer.companyName}
            </ThemedText>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.offerDetails}>
          <View style={styles.detailItem}>
            <Feather name="package" size={16} color={theme.textSecondary} />
            <ThemedText type="small" style={{ marginLeft: Spacing.sm, color: theme.textSecondary }}>
              {offer.quantity} {offer.unit}
            </ThemedText>
          </View>
          <View style={styles.detailItem}>
            <Feather name="clock" size={16} color={theme.textSecondary} />
            <ThemedText type="small" style={{ marginLeft: Spacing.sm, color: theme.textSecondary }}>
              {formatDate(offer.pickupTime)}
            </ThemedText>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailItem}>
          <Feather name="map-pin" size={16} color={theme.textSecondary} />
          <ThemedText type="small" style={{ marginLeft: Spacing.sm, color: theme.textSecondary, flex: 1 }}>
            Pickup: {offer.pickupAddress}
          </ThemedText>
        </View>
      </View>

      <Spacer height={Spacing["2xl"]} />

      <ThemedText type="h3" style={styles.sectionTitle}>
        Delivery Information
      </ThemedText>

      <View style={styles.fieldContainer}>
        <ThemedText type="small" style={styles.label}>
          Delivery Address *
        </ThemedText>
        <TextInput
          style={inputStyle}
          value={deliveryAddress}
          onChangeText={setDeliveryAddress}
          placeholder="Where should the food be delivered?"
          placeholderTextColor={theme.textSecondary}
          editable={!isLoading}
        />
      </View>

      <Spacer height={Spacing.lg} />

      <View style={styles.fieldContainer}>
        <ThemedText type="small" style={styles.label}>
          Notes / Special Requests
        </ThemedText>
        <TextInput
          style={[inputStyle, styles.textArea]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Any special instructions for pickup or delivery"
          placeholderTextColor={theme.textSecondary}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          editable={!isLoading}
        />
      </View>

      <Spacer height={Spacing.lg} />

      <View style={[styles.infoCard, { backgroundColor: Colors.light.info + "15" }]}>
        <Feather name="info" size={20} color={Colors.light.info} />
        <ThemedText type="small" style={[styles.infoText, { color: Colors.light.info }]}>
          Once you confirm, a task will be created for volunteers to help pick up and deliver this donation.
        </ThemedText>
      </View>

      <Spacer height={Spacing["2xl"]} />

      <Button onPress={handleConfirm} disabled={isLoading}>
        {isLoading ? <ActivityIndicator color="#FFFFFF" /> : "Confirm Capture"}
      </Button>

      <Spacer height={Spacing.md} />

      <Button
        onPress={handleCancel}
        disabled={isLoading}
        style={[styles.cancelButton, { borderColor: theme.border }]}
      >
        <ThemedText type="body" style={{ fontWeight: "600" }}>
          Cancel
        </ThemedText>
      </Button>

      <Spacer height={Spacing["2xl"]} />
    </ScreenKeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
  },
  offerCard: {
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
  },
  offerHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  offerImage: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.xs,
  },
  offerImagePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.xs,
    justifyContent: "center",
    alignItems: "center",
  },
  offerInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(0,0,0,0.05)",
    marginVertical: Spacing.md,
  },
  offerDetails: {
    flexDirection: "row",
    gap: Spacing.xl,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  fieldContainer: {
    width: "100%",
  },
  label: {
    marginBottom: Spacing.sm,
    fontWeight: "600",
  },
  input: {
    height: Spacing.inputHeight,
    borderWidth: 0,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    fontSize: Typography.body.fontSize,
  },
  textArea: {
    height: 80,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  infoText: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  cancelButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
  },
});
