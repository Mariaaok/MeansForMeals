import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import OffersScreen from "@/screens/OffersScreen";
import OfferDetailScreen from "@/screens/OfferDetailScreen";
import CreateOfferScreen from "@/screens/CreateOfferScreen";
import CaptureConfirmationScreen from "@/screens/CaptureConfirmationScreen";
import { HeaderTitle } from "@/components/HeaderTitle";
import { useTheme } from "@/hooks/useTheme";
import { getCommonScreenOptions } from "@/navigation/screenOptions";

export type OffersStackParamList = {
  OffersList: undefined;
  OfferDetail: { offerId: string };
  CreateOffer: undefined;
  CaptureConfirmation: { offerId: string };
};

const Stack = createNativeStackNavigator<OffersStackParamList>();

export default function OffersStackNavigator() {
  const { theme, isDark } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        ...getCommonScreenOptions({ theme, isDark }),
      }}
    >
      <Stack.Screen
        name="OffersList"
        component={OffersScreen}
        options={{
          headerTitle: () => <HeaderTitle title="Means for Meals" />,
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
      <Stack.Screen
        name="CreateOffer"
        component={CreateOfferScreen}
        options={{
          headerTitle: "Create Offer",
          presentation: "modal",
          ...getCommonScreenOptions({ theme, isDark, transparent: false }),
        }}
      />
      <Stack.Screen
        name="CaptureConfirmation"
        component={CaptureConfirmationScreen}
        options={{
          headerTitle: "Confirm Capture",
          ...getCommonScreenOptions({ theme, isDark, transparent: false }),
        }}
      />
    </Stack.Navigator>
  );
}
