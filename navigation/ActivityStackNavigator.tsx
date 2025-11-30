import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MyActivityScreen from "@/screens/MyActivityScreen";
import OfferDetailScreen from "@/screens/OfferDetailScreen";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/AuthContext";
import { getCommonScreenOptions } from "@/navigation/screenOptions";

export type ActivityStackParamList = {
  ActivityList: undefined;
  OfferDetail: { offerId: string };
};

const Stack = createNativeStackNavigator<ActivityStackParamList>();

export default function ActivityStackNavigator() {
  const { theme, isDark } = useTheme();
  const { user } = useAuth();

  const getTitle = () => {
    if (user?.userType === "company") return "My Donations";
    if (user?.userType === "volunteer") return "My Tasks";
    return "My Captures";
  };

  return (
    <Stack.Navigator
      screenOptions={{
        ...getCommonScreenOptions({ theme, isDark }),
      }}
    >
      <Stack.Screen
        name="ActivityList"
        component={MyActivityScreen}
        options={{
          headerTitle: getTitle(),
        }}
      />
      <Stack.Screen
        name="OfferDetail"
        component={OfferDetailScreen}
        options={{
          headerTitle: "Offer Details",
          ...getCommonScreenOptions({ theme, isDark, transparent: false }),
        }}
      />
    </Stack.Navigator>
  );
}
