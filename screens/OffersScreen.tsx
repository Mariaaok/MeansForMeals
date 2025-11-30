import React, { useState, useCallback } from "react";
import { StyleSheet, View, TextInput, Pressable, RefreshControl } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { ScreenFlatList } from "@/components/ScreenFlatList";
import { ThemedText } from "@/components/ThemedText";
import { OfferCard } from "@/components/OfferCard";
import { FloatingActionButton } from "@/components/FloatingActionButton";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";
import { Offer, FoodType } from "@/types";
import { OffersStackParamList } from "@/navigation/OffersStackNavigator";

type OffersScreenProps = {
  navigation: NativeStackNavigationProp<OffersStackParamList, "OffersList">;
};

const FOOD_TYPE_FILTERS: { type: FoodType | "all"; label: string }[] = [
  { type: "all", label: "All" },
  { type: "prepared-meals", label: "Meals" },
  { type: "fresh-produce", label: "Produce" },
  { type: "packaged-goods", label: "Packaged" },
  { type: "bakery", label: "Bakery" },
];

export default function OffersScreen({ navigation }: OffersScreenProps) {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { getAvailableOffers, refreshData, isLoading } = useData();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<FoodType | "all">("all");
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refreshData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const offers = getAvailableOffers();

  const filteredOffers = offers.filter((offer) => {
    const matchesSearch =
      offer.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      offer.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      offer.companyName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = selectedFilter === "all" || offer.foodType === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  const renderItem = ({ item }: { item: Offer }) => (
    <OfferCard
      offer={item}
      onPress={() => navigation.navigate("OfferDetail", { offerId: item.id })}
    />
  );

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={[styles.searchContainer, { backgroundColor: theme.backgroundDefault }]}>
        <Feather name="search" size={20} color={theme.textSecondary} />
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Search offers..."
          placeholderTextColor={theme.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery ? (
          <Pressable onPress={() => setSearchQuery("")}>
            <Feather name="x" size={20} color={theme.textSecondary} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.filtersContainer}>
        {FOOD_TYPE_FILTERS.map((filter) => (
          <Pressable
            key={filter.type}
            onPress={() => setSelectedFilter(filter.type)}
            style={[
              styles.filterChip,
              {
                backgroundColor:
                  selectedFilter === filter.type
                    ? Colors.light.primary
                    : theme.backgroundDefault,
              },
            ]}
          >
            <ThemedText
              type="small"
              style={{
                color: selectedFilter === filter.type ? "#FFFFFF" : theme.text,
                fontWeight: selectedFilter === filter.type ? "600" : "400",
              }}
            >
              {filter.label}
            </ThemedText>
          </Pressable>
        ))}
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Feather name="package" size={64} color={theme.textSecondary} />
      <ThemedText type="h3" style={styles.emptyTitle}>
        No offers available
      </ThemedText>
      <ThemedText type="body" style={[styles.emptyText, { color: theme.textSecondary }]}>
        {searchQuery || selectedFilter !== "all"
          ? "Try adjusting your filters"
          : "Check back later for new food donations"}
      </ThemedText>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <ScreenFlatList
        data={filteredOffers}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={filteredOffers.length === 0 ? styles.emptyList : undefined}
      />
      {user?.userType === "company" ? (
        <FloatingActionButton
          icon="plus"
          onPress={() => navigation.navigate("CreateOffer")}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    marginBottom: Spacing.lg,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    height: 44,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.md,
  },
  searchInput: {
    flex: 1,
    marginLeft: Spacing.sm,
    fontSize: 16,
  },
  filtersContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing["5xl"],
  },
  emptyTitle: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  emptyText: {
    textAlign: "center",
  },
  emptyList: {
    flexGrow: 1,
  },
});
