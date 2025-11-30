import React from "react";
import { StyleSheet, View, Pressable, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ScreenScrollView } from "@/components/ScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { UserTypeBadge } from "@/components/UserTypeBadge";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/AuthContext";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";
import Spacer from "@/components/Spacer";

export default function ProfileScreenNew() {
  const { theme } = useTheme();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Log Out",
          style: "destructive",
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  if (!user) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <ThemedText type="body">Please log in to view your profile</ThemedText>
      </View>
    );
  }

  const SettingsItem = ({
    icon,
    label,
    value,
    onPress,
    showChevron = true,
    destructive = false,
  }: {
    icon: keyof typeof Feather.glyphMap;
    label: string;
    value?: string;
    onPress?: () => void;
    showChevron?: boolean;
    destructive?: boolean;
  }) => (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.settingsItem,
        { opacity: pressed && onPress ? 0.7 : 1 },
      ]}
    >
      <View style={[styles.settingsIcon, { backgroundColor: destructive ? Colors.light.error + "15" : theme.backgroundSecondary }]}>
        <Feather
          name={icon}
          size={18}
          color={destructive ? Colors.light.error : theme.text}
        />
      </View>
      <View style={styles.settingsContent}>
        <ThemedText
          type="body"
          style={{ color: destructive ? Colors.light.error : theme.text }}
        >
          {label}
        </ThemedText>
        {value ? (
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {value}
          </ThemedText>
        ) : null}
      </View>
      {showChevron && onPress ? (
        <Feather name="chevron-right" size={20} color={theme.textSecondary} />
      ) : null}
    </Pressable>
  );

  return (
    <ScreenScrollView>
      <View style={[styles.profileCard, { backgroundColor: theme.backgroundDefault }]}>
        <View style={styles.profileHeader}>
          <View style={[styles.avatar, { backgroundColor: Colors.light.primary + "20" }]}>
            <ThemedText type="h2" style={{ color: Colors.light.primary }}>
              {user.name.charAt(0).toUpperCase()}
            </ThemedText>
          </View>
          <View style={styles.profileInfo}>
            <ThemedText type="h3">{user.name}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {user.organizationName || user.name}
            </ThemedText>
            <View style={styles.badgeRow}>
              <UserTypeBadge userType={user.userType} size="small" />
              {user.isVerified ? (
                <View style={[styles.verifiedBadge, { backgroundColor: Colors.light.success + "15" }]}>
                  <Feather name="check-circle" size={12} color={Colors.light.success} />
                  <ThemedText
                    type="small"
                    style={{ color: Colors.light.success, marginLeft: 4, fontSize: 12 }}
                  >
                    Verified
                  </ThemedText>
                </View>
              ) : null}
            </View>
          </View>
        </View>
      </View>

      <Spacer height={Spacing["2xl"]} />

      <ThemedText type="h4" style={styles.sectionTitle}>
        Account Information
      </ThemedText>

      <View style={[styles.settingsSection, { backgroundColor: theme.backgroundDefault }]}>
        <SettingsItem icon="mail" label="Email" value={user.email} showChevron={false} />
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <SettingsItem icon="phone" label="Phone" value={user.phone || "Not set"} showChevron={false} />
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <SettingsItem icon="map-pin" label="Address" value={user.address || "Not set"} showChevron={false} />
      </View>

      <Spacer height={Spacing["2xl"]} />

      <ThemedText type="h4" style={styles.sectionTitle}>
        Settings
      </ThemedText>

      <View style={[styles.settingsSection, { backgroundColor: theme.backgroundDefault }]}>
        <SettingsItem icon="bell" label="Notifications" onPress={() => {}} />
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <SettingsItem icon="shield" label="Privacy" onPress={() => {}} />
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <SettingsItem icon="help-circle" label="Help & Support" onPress={() => {}} />
      </View>

      <Spacer height={Spacing["2xl"]} />

      <View style={[styles.settingsSection, { backgroundColor: theme.backgroundDefault }]}>
        <SettingsItem
          icon="log-out"
          label="Log Out"
          onPress={handleLogout}
          showChevron={false}
          destructive
        />
      </View>

      <Spacer height={Spacing.lg} />

      <ThemedText
        type="small"
        style={[styles.versionText, { color: theme.textSecondary }]}
      >
        Means for Meals v1.0.0
      </ThemedText>

      <Spacer height={Spacing["2xl"]} />
    </ScreenScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  profileCard: {
    borderRadius: BorderRadius.sm,
    padding: Spacing.xl,
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  profileInfo: {
    flex: 1,
    marginLeft: Spacing.lg,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.sm,
    gap: Spacing.sm,
  },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
    marginLeft: Spacing.xs,
  },
  settingsSection: {
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
  },
  settingsItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
  },
  settingsIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.xs,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  settingsContent: {
    flex: 1,
  },
  divider: {
    height: 1,
    marginLeft: 60,
  },
  versionText: {
    textAlign: "center",
  },
});
