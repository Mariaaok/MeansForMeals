import React, { useState } from "react";
import { StyleSheet, View, TextInput, Pressable, Switch, Alert, ActivityIndicator, Platform } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { Image } from "expo-image";
import { ScreenKeyboardAwareScrollView } from "@/components/ScreenKeyboardAwareScrollView";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { Spacing, BorderRadius, Typography, Colors, FoodTypeIcons } from "@/constants/theme";
import Spacer from "@/components/Spacer";
import { FoodType } from "@/types";
import { OffersStackParamList } from "@/navigation/OffersStackNavigator";

type CreateOfferScreenProps = {
  navigation: NativeStackNavigationProp<OffersStackParamList, "CreateOffer">;
};

const FOOD_TYPES: { type: FoodType; label: string }[] = [
  { type: "prepared-meals", label: "Prepared Meals" },
  { type: "fresh-produce", label: "Fresh Produce" },
  { type: "packaged-goods", label: "Packaged Goods" },
  { type: "bakery", label: "Bakery" },
  { type: "dairy", label: "Dairy" },
  { type: "frozen", label: "Frozen" },
  { type: "other", label: "Other" },
];

export default function CreateOfferScreen({ navigation }: CreateOfferScreenProps) {
  const { theme, isDark } = useTheme();
  const { user } = useAuth();
  const { createOffer } = useData();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [foodType, setFoodType] = useState<FoodType>("prepared-meals");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("portions");
  const [isIndividualPortions, setIsIndividualPortions] = useState(false);
  const [pickupAddress, setPickupAddress] = useState(user?.address || "");
  const [pickupTime, setPickupTime] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showFoodTypePicker, setShowFoodTypePicker] = useState(false);

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const manipulated = await ImageManipulator.manipulateAsync(
          result.assets[0].uri,
          [{ resize: { width: 800 } }],
          { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
        );
        setImageUri(manipulated.uri);
      }
    } catch (error) {
      Alert.alert("Error", "Could not select image");
    }
  };

  const handleTakePhoto = async () => {
    if (Platform.OS === "web") {
      Alert.alert("Camera not available", "Run in Expo Go to use this feature");
      return;
    }

    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permission Required", "Camera permission is needed to take photos");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const manipulated = await ImageManipulator.manipulateAsync(
          result.assets[0].uri,
          [{ resize: { width: 800 } }],
          { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
        );
        setImageUri(manipulated.uri);
      }
    } catch (error) {
      Alert.alert("Error", "Could not take photo");
    }
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert("Required", "Please enter a title");
      return;
    }
    if (!description.trim()) {
      Alert.alert("Required", "Please enter a description");
      return;
    }
    if (!quantity.trim() || isNaN(Number(quantity))) {
      Alert.alert("Required", "Please enter a valid quantity");
      return;
    }
    if (!pickupAddress.trim()) {
      Alert.alert("Required", "Please enter a pickup address");
      return;
    }
    if (!pickupTime.trim()) {
      Alert.alert("Required", "Please enter a pickup time");
      return;
    }

    setIsLoading(true);

    try {
      await createOffer({
        title: title.trim(),
        description: description.trim(),
        foodType,
        quantity: Number(quantity),
        unit: unit.trim(),
        isIndividualPortions,
        pickupAddress: pickupAddress.trim(),
        pickupTime: new Date(pickupTime).toISOString(),
        specialInstructions: specialInstructions.trim(),
        imageUri,
      });

      Alert.alert("Success", "Your offer has been posted!", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert("Error", "Could not create offer. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle = [
    styles.input,
    {
      backgroundColor: theme.backgroundDefault,
      color: theme.text,
    },
  ];

  const selectedFoodType = FOOD_TYPES.find((f) => f.type === foodType);

  return (
    <ScreenKeyboardAwareScrollView>
      <Pressable
        onPress={imageUri ? undefined : handlePickImage}
        style={[
          styles.imageContainer,
          { backgroundColor: theme.backgroundDefault },
        ]}
      >
        {imageUri ? (
          <>
            <Image source={{ uri: imageUri }} style={styles.image} contentFit="cover" />
            <Pressable
              onPress={() => setImageUri(null)}
              style={[styles.removeImageButton, { backgroundColor: Colors.light.error }]}
            >
              <Feather name="x" size={16} color="#FFFFFF" />
            </Pressable>
          </>
        ) : (
          <View style={styles.imagePlaceholder}>
            <Feather name="camera" size={32} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>
              Add a photo
            </ThemedText>
          </View>
        )}
      </Pressable>

      {!imageUri ? (
        <View style={styles.imageButtons}>
          <Pressable
            onPress={handleTakePhoto}
            style={[styles.imageButton, { backgroundColor: theme.backgroundDefault }]}
          >
            <Feather name="camera" size={20} color={theme.text} />
            <ThemedText type="small" style={{ marginLeft: Spacing.sm }}>
              Take Photo
            </ThemedText>
          </Pressable>
          <Pressable
            onPress={handlePickImage}
            style={[styles.imageButton, { backgroundColor: theme.backgroundDefault }]}
          >
            <Feather name="image" size={20} color={theme.text} />
            <ThemedText type="small" style={{ marginLeft: Spacing.sm }}>
              Choose Photo
            </ThemedText>
          </Pressable>
        </View>
      ) : null}

      <Spacer height={Spacing.xl} />

      <View style={styles.fieldContainer}>
        <ThemedText type="small" style={styles.label}>
          Title *
        </ThemedText>
        <TextInput
          style={inputStyle}
          value={title}
          onChangeText={setTitle}
          placeholder="e.g., Fresh sandwiches from lunch service"
          placeholderTextColor={theme.textSecondary}
          editable={!isLoading}
        />
      </View>

      <Spacer height={Spacing.lg} />

      <View style={styles.fieldContainer}>
        <ThemedText type="small" style={styles.label}>
          Description *
        </ThemedText>
        <TextInput
          style={[inputStyle, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="Describe the food, ingredients, and any allergen information"
          placeholderTextColor={theme.textSecondary}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          editable={!isLoading}
        />
      </View>

      <Spacer height={Spacing.lg} />

      <View style={styles.fieldContainer}>
        <ThemedText type="small" style={styles.label}>
          Food Type *
        </ThemedText>
        <Pressable
          onPress={() => setShowFoodTypePicker(!showFoodTypePicker)}
          style={[inputStyle, styles.pickerButton]}
        >
          <View style={styles.pickerContent}>
            <Feather
              name={FoodTypeIcons[foodType] as any}
              size={20}
              color={Colors.light.primary}
            />
            <ThemedText type="body" style={{ marginLeft: Spacing.sm }}>
              {selectedFoodType?.label}
            </ThemedText>
          </View>
          <Feather
            name={showFoodTypePicker ? "chevron-up" : "chevron-down"}
            size={20}
            color={theme.textSecondary}
          />
        </Pressable>
        {showFoodTypePicker ? (
          <View style={[styles.pickerOptions, { backgroundColor: theme.backgroundDefault }]}>
            {FOOD_TYPES.map((item) => (
              <Pressable
                key={item.type}
                onPress={() => {
                  setFoodType(item.type);
                  setShowFoodTypePicker(false);
                }}
                style={[
                  styles.pickerOption,
                  foodType === item.type && { backgroundColor: Colors.light.primary + "15" },
                ]}
              >
                <Feather
                  name={FoodTypeIcons[item.type] as any}
                  size={18}
                  color={foodType === item.type ? Colors.light.primary : theme.textSecondary}
                />
                <ThemedText
                  type="body"
                  style={{
                    marginLeft: Spacing.sm,
                    color: foodType === item.type ? Colors.light.primary : theme.text,
                  }}
                >
                  {item.label}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>

      <Spacer height={Spacing.lg} />

      <View style={styles.row}>
        <View style={[styles.fieldContainer, { flex: 1 }]}>
          <ThemedText type="small" style={styles.label}>
            Quantity *
          </ThemedText>
          <TextInput
            style={inputStyle}
            value={quantity}
            onChangeText={setQuantity}
            placeholder="10"
            placeholderTextColor={theme.textSecondary}
            keyboardType="numeric"
            editable={!isLoading}
          />
        </View>
        <View style={[styles.fieldContainer, { flex: 1, marginLeft: Spacing.md }]}>
          <ThemedText type="small" style={styles.label}>
            Unit
          </ThemedText>
          <TextInput
            style={inputStyle}
            value={unit}
            onChangeText={setUnit}
            placeholder="portions"
            placeholderTextColor={theme.textSecondary}
            editable={!isLoading}
          />
        </View>
      </View>

      <Spacer height={Spacing.lg} />

      <View style={[styles.switchRow, { backgroundColor: theme.backgroundDefault }]}>
        <View style={styles.switchContent}>
          <ThemedText type="body">Individual Portions</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            Can be distributed as separate servings
          </ThemedText>
        </View>
        <Switch
          value={isIndividualPortions}
          onValueChange={setIsIndividualPortions}
          trackColor={{ false: theme.border, true: Colors.light.primary + "60" }}
          thumbColor={isIndividualPortions ? Colors.light.primary : "#f4f3f4"}
        />
      </View>

      <Spacer height={Spacing.lg} />

      <View style={styles.fieldContainer}>
        <ThemedText type="small" style={styles.label}>
          Pickup Address *
        </ThemedText>
        <TextInput
          style={inputStyle}
          value={pickupAddress}
          onChangeText={setPickupAddress}
          placeholder="123 Main Street, City"
          placeholderTextColor={theme.textSecondary}
          editable={!isLoading}
        />
      </View>

      <Spacer height={Spacing.lg} />

      <View style={styles.fieldContainer}>
        <ThemedText type="small" style={styles.label}>
          Pickup Time * (YYYY-MM-DD HH:MM)
        </ThemedText>
        <TextInput
          style={inputStyle}
          value={pickupTime}
          onChangeText={setPickupTime}
          placeholder="2025-12-01 14:00"
          placeholderTextColor={theme.textSecondary}
          editable={!isLoading}
        />
      </View>

      <Spacer height={Spacing.lg} />

      <View style={styles.fieldContainer}>
        <ThemedText type="small" style={styles.label}>
          Special Instructions
        </ThemedText>
        <TextInput
          style={[inputStyle, styles.textArea]}
          value={specialInstructions}
          onChangeText={setSpecialInstructions}
          placeholder="Any special handling or pickup instructions"
          placeholderTextColor={theme.textSecondary}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          editable={!isLoading}
        />
      </View>

      <Spacer height={Spacing["2xl"]} />

      <Button onPress={handleSubmit} disabled={isLoading}>
        {isLoading ? <ActivityIndicator color="#FFFFFF" /> : "Post Offer"}
      </Button>

      <Spacer height={Spacing["2xl"]} />
    </ScreenKeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  imageContainer: {
    width: "100%",
    height: 200,
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imagePlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  removeImageButton: {
    position: "absolute",
    top: Spacing.sm,
    right: Spacing.sm,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  imageButtons: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  imageButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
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
    height: 100,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
  },
  pickerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pickerContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  pickerOptions: {
    marginTop: Spacing.sm,
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
  },
  pickerOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  row: {
    flexDirection: "row",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
  },
  switchContent: {
    flex: 1,
    marginRight: Spacing.md,
  },
});
