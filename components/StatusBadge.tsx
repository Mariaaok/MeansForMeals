import React from "react";
import { StyleSheet, View } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { Colors, BorderRadius, Spacing } from "@/constants/theme";
import { OfferStatus } from "@/types";

interface StatusBadgeProps {
  status: OfferStatus;
}

const getStatusInfo = (status: OfferStatus) => {
  const statusMap: { [key in OfferStatus]: { color: string; label: string } } = {
    available: { color: Colors.light.statusAvailable, label: "Available" },
    captured: { color: Colors.light.statusCaptured, label: "Captured" },
    in_transit: { color: Colors.light.statusInTransit, label: "In Transit" },
    delivered: { color: Colors.light.statusDelivered, label: "Delivered" },
    completed: { color: Colors.light.statusCompleted, label: "Completed" },
  };
  return statusMap[status];
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const statusInfo = getStatusInfo(status);

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: statusInfo.color + "20" },
      ]}
    >
      <ThemedText
        type="small"
        style={[styles.text, { color: statusInfo.color }]}
      >
        {statusInfo.label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
  },
});
