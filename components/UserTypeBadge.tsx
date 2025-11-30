import React from "react";
import { StyleSheet, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { UserTypeColors, BorderRadius, Spacing } from "@/constants/theme";
import { UserType } from "@/types";

interface UserTypeBadgeProps {
  userType: UserType;
  size?: "small" | "medium" | "large";
  showLabel?: boolean;
}

const getUserTypeInfo = (userType: UserType) => {
  const typeMap: { [key in UserType]: { icon: keyof typeof Feather.glyphMap; label: string } } = {
    company: { icon: "briefcase", label: "Company" },
    organization: { icon: "heart", label: "Organization" },
    volunteer: { icon: "users", label: "Volunteer" },
  };
  return typeMap[userType];
};

export function UserTypeBadge({ userType, size = "small", showLabel = true }: UserTypeBadgeProps) {
  const typeInfo = getUserTypeInfo(userType);
  const color = UserTypeColors[userType];

  const getSize = () => {
    switch (size) {
      case "small":
        return { icon: 14, badge: 24, fontSize: 12 };
      case "medium":
        return { icon: 18, badge: 32, fontSize: 14 };
      case "large":
        return { icon: 24, badge: 44, fontSize: 16 };
    }
  };

  const sizeConfig = getSize();

  if (!showLabel) {
    return (
      <View
        style={[
          styles.iconOnly,
          {
            backgroundColor: color + "20",
            width: sizeConfig.badge,
            height: sizeConfig.badge,
            borderRadius: sizeConfig.badge / 2,
          },
        ]}
      >
        <Feather name={typeInfo.icon} size={sizeConfig.icon} color={color} />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: color + "20" },
      ]}
    >
      <Feather name={typeInfo.icon} size={sizeConfig.icon} color={color} />
      <ThemedText
        type="small"
        style={[
          styles.text,
          { color, fontSize: sizeConfig.fontSize, marginLeft: Spacing.xs },
        ]}
      >
        {typeInfo.label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  iconOnly: {
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    fontWeight: "600",
  },
});
