import React, { useState } from "react";
import { StyleSheet, View, TextInput, Pressable, ActivityIndicator } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { AuthScreenScrollView } from "@/components/AuthScreenScrollView";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/AuthContext";
import { Spacing, BorderRadius, Typography, Colors, UserTypeColors } from "@/constants/theme";
import Spacer from "@/components/Spacer";
import { UserType } from "@/types";
import { AuthStackParamList } from "@/navigation/AuthNavigator";

type RegisterScreenProps = {
  navigation: NativeStackNavigationProp<AuthStackParamList, "Register">;
};

const USER_TYPES: { type: UserType; label: string; icon: keyof typeof Feather.glyphMap; description: string }[] = [
  { type: "company", label: "Company", icon: "briefcase", description: "Register food donations" },
  { type: "organization", label: "Organization", icon: "heart", description: "Capture donations" },
  { type: "volunteer", label: "Volunteer", icon: "users", description: "Help with deliveries" },
];

export default function RegisterScreen({ navigation }: RegisterScreenProps) {
  const { theme, isDark } = useTheme();
  const { register } = useAuth();
  const [step, setStep] = useState(1);
  const [userType, setUserType] = useState<UserType | null>(null);
  const [name, setName] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleNext = () => {
    if (step === 1 && !userType) {
      setError("Please select your account type");
      return;
    }
    setError("");
    setStep(step + 1);
  };

  const handleBack = () => {
    setError("");
    if (step > 1) {
      setStep(step - 1);
    } else {
      navigation.goBack();
    }
  };

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError("Please fill in all required fields");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setIsLoading(true);
    setError("");

    const result = await register({
      email: email.trim(),
      password,
      name: name.trim(),
      userType: userType!,
      organizationName: organizationName.trim() || name.trim(),
      phone: phone.trim(),
      address: address.trim(),
    });

    if (!result.success) {
      setError(result.error || "Registration failed");
    }

    setIsLoading(false);
  };

  const inputStyle = [
    styles.input,
    {
      backgroundColor: theme.backgroundDefault,
      color: theme.text,
    },
  ];

  const renderStep1 = () => (
    <>
      <ThemedText type="h2" style={styles.stepTitle}>
        Choose your account type
      </ThemedText>
      <ThemedText type="body" style={[styles.stepSubtitle, { color: theme.textSecondary }]}>
        Select how you want to participate in reducing food waste
      </ThemedText>

      <Spacer height={Spacing["2xl"]} />

      {USER_TYPES.map((item) => (
        <Pressable
          key={item.type}
          onPress={() => setUserType(item.type)}
          style={({ pressed }) => [
            styles.userTypeCard,
            {
              backgroundColor: theme.backgroundDefault,
              borderColor: userType === item.type ? UserTypeColors[item.type] : theme.border,
              borderWidth: userType === item.type ? 2 : 1,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <View style={[styles.userTypeIcon, { backgroundColor: UserTypeColors[item.type] + "20" }]}>
            <Feather name={item.icon} size={24} color={UserTypeColors[item.type]} />
          </View>
          <View style={styles.userTypeContent}>
            <ThemedText type="h4">{item.label}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {item.description}
            </ThemedText>
          </View>
          {userType === item.type ? (
            <Feather name="check-circle" size={24} color={UserTypeColors[item.type]} />
          ) : null}
        </Pressable>
      ))}
    </>
  );

  const renderStep2 = () => (
    <>
      <ThemedText type="h2" style={styles.stepTitle}>
        Create your account
      </ThemedText>
      <ThemedText type="body" style={[styles.stepSubtitle, { color: theme.textSecondary }]}>
        Enter your details to get started
      </ThemedText>

      <Spacer height={Spacing["2xl"]} />

      <View style={styles.fieldContainer}>
        <ThemedText type="small" style={styles.label}>
          Full Name *
        </ThemedText>
        <TextInput
          style={inputStyle}
          value={name}
          onChangeText={setName}
          placeholder="Your full name"
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="words"
          returnKeyType="next"
          editable={!isLoading}
        />
      </View>

      <Spacer height={Spacing.lg} />

      <View style={styles.fieldContainer}>
        <ThemedText type="small" style={styles.label}>
          {userType === "volunteer" ? "Display Name" : "Organization Name"} {userType !== "volunteer" ? "*" : ""}
        </ThemedText>
        <TextInput
          style={inputStyle}
          value={organizationName}
          onChangeText={setOrganizationName}
          placeholder={userType === "volunteer" ? "Optional display name" : "Your organization name"}
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="words"
          returnKeyType="next"
          editable={!isLoading}
        />
      </View>

      <Spacer height={Spacing.lg} />

      <View style={styles.fieldContainer}>
        <ThemedText type="small" style={styles.label}>
          Email *
        </ThemedText>
        <TextInput
          style={inputStyle}
          value={email}
          onChangeText={setEmail}
          placeholder="your.email@example.com"
          placeholderTextColor={theme.textSecondary}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="next"
          editable={!isLoading}
        />
      </View>

      <Spacer height={Spacing.lg} />

      <View style={styles.fieldContainer}>
        <ThemedText type="small" style={styles.label}>
          Password *
        </ThemedText>
        <TextInput
          style={inputStyle}
          value={password}
          onChangeText={setPassword}
          placeholder="At least 6 characters"
          placeholderTextColor={theme.textSecondary}
          secureTextEntry
          autoCapitalize="none"
          returnKeyType="next"
          editable={!isLoading}
        />
      </View>

      <Spacer height={Spacing.lg} />

      <View style={styles.fieldContainer}>
        <ThemedText type="small" style={styles.label}>
          Phone Number
        </ThemedText>
        <TextInput
          style={inputStyle}
          value={phone}
          onChangeText={setPhone}
          placeholder="Your phone number"
          placeholderTextColor={theme.textSecondary}
          keyboardType="phone-pad"
          returnKeyType="next"
          editable={!isLoading}
        />
      </View>

      <Spacer height={Spacing.lg} />

      <View style={styles.fieldContainer}>
        <ThemedText type="small" style={styles.label}>
          Address
        </ThemedText>
        <TextInput
          style={inputStyle}
          value={address}
          onChangeText={setAddress}
          placeholder="Your address"
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="words"
          returnKeyType="done"
          editable={!isLoading}
        />
      </View>
    </>
  );

  return (
    <AuthScreenScrollView>
      <Pressable onPress={handleBack} style={styles.backButton}>
        <Feather name="arrow-left" size={24} color={theme.text} />
      </Pressable>

      <Spacer height={Spacing.lg} />

      {error ? (
        <View style={[styles.errorContainer, { backgroundColor: Colors.light.error + "20" }]}>
          <ThemedText style={[styles.errorText, { color: Colors.light.error }]}>
            {error}
          </ThemedText>
        </View>
      ) : null}

      {step === 1 ? renderStep1() : renderStep2()}

      <Spacer height={Spacing["2xl"]} />

      <Button
        onPress={step === 1 ? handleNext : handleRegister}
        disabled={isLoading || (step === 1 && !userType)}
      >
        {isLoading ? (
          <ActivityIndicator color={theme.buttonText} />
        ) : step === 1 ? (
          "Continue"
        ) : (
          "Create Account"
        )}
      </Button>

      <Spacer height={Spacing["2xl"]} />

      {step === 1 ? (
        <View style={styles.loginContainer}>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            Already have an account?{" "}
          </ThemedText>
          <Pressable onPress={() => navigation.navigate("Login")}>
            <ThemedText type="link" style={styles.linkText}>
              Sign In
            </ThemedText>
          </Pressable>
        </View>
      ) : null}
    </AuthScreenScrollView>
  );
}

const styles = StyleSheet.create({
  backButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  stepTitle: {
    marginBottom: Spacing.sm,
  },
  stepSubtitle: {
    marginBottom: Spacing.md,
  },
  userTypeCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.md,
  },
  userTypeIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xs,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.lg,
  },
  userTypeContent: {
    flex: 1,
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
  errorContainer: {
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.lg,
  },
  errorText: {
    textAlign: "center",
    fontWeight: "500",
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  linkText: {
    fontWeight: "600",
  },
});
