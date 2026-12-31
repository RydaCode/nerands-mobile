import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import MainHeader from '../../../../components/MainHeader';
import { COLORS } from '../../../../constants/constants';

const OrderDetails = () => {
  const insets = useSafeAreaInsets();

  const router = useRouter();
  const destination = useSelector((state) => state.location.destination);

  const sender = useSelector((state) => state.parcel.sender);
  const recipient = useSelector((state) => state.parcel.recipient);
  const packageDetails = useSelector((state) => state.parcel.package);

  return (
    <SafeAreaView className="flex-1 bg-[#F8F9FB] relative">
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View className="px-2">
        <MainHeader
          header_name="Parcel Details"
          fontFamily="maven-medium"
          textStyles="text-2xl tracking-[-0.2px]"
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: 12,
          paddingHorizontal: 7,
          paddingBottom: 80,
        }}
        keyboardShouldPersistTaps="handled"
        className="flex-1"
      >
        {/* Header */}
        <View className="flex-row items-center justify-between border-b border-gray-100 bg-white px-3 mb-6 rounded-2xl py-2">
          <View>
            <Text className="mt-1 text-[13px] text-neutral-500">
              Tell us about your delivery
            </Text>
          </View>

          <View className="rounded-lg bg-[#FCEBE9] px-2.5 py-[7px]">
            <Text
              className="text-[10px] font-extrabold"
              style={{ color: COLORS.primary }}
            >
              STEP 2 OF 3
            </Text>
          </View>
        </View>

        {/* Drop-off details */}
        <View className="mb-4 rounded-[14px] border border-gray-100 bg-white p-4">
          <View className="mb-5 flex-row items-center">
            <View className="mr-3 h-[34px] w-[34px] items-center justify-center rounded-[10px] bg-[#FCEBE9]">
              <Text
                className="text-[15px] font-extrabold"
                style={{ color: COLORS.primary }}
              >
                1
              </Text>
            </View>
            <View>
              <Text className="text-base font-bold text-neutral-800">
                Drop-off details
              </Text>
              {!destination?.address && (
                <Text className="mt-[3px] text-xs text-neutral-500">
                  Where should we deliver the parcel?
                </Text>
              )}
            </View>
          </View>

          <TouchableOpacity
            className="flex-row items-center justify-between rounded-[11px] bg-[#F8F9FB] p-[13px]"
            onPress={() => router.back()}
          >
            <View className="flex-1 flex-row items-center">
              <FontAwesome name="map-marker" size={18} color="#E52F20" />

              <Text
                numberOfLines={2}
                ellipsizeMode="tail"
                className="ml-2 flex-1 text-sm text-slate"
              >
                {destination?.address || 'No destination selected'}
              </Text>
            </View>

            <View className="ml-3 shrink-0">
              <FontAwesome name="pencil" size={17} color={COLORS.primary} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Sender details */}
        <View className="mb-4 rounded-[14px] border border-gray-100 bg-white p-4">
          <View className="mb-5 flex-row items-center">
            <View className="mr-3 h-[34px] w-[34px] items-center justify-center rounded-[10px] bg-[#FCEBE9]">
              <Text
                className="text-[15px] font-extrabold"
                style={{ color: COLORS.primary }}
              >
                2
              </Text>
            </View>
            <View>
              <Text className="text-base font-bold text-neutral-800">
                Sender details
              </Text>
              {!sender.name && !sender.phone && (
                <Text className="mt-[3px] text-xs text-neutral-500">
                  Who is sending this parcel?
                </Text>
              )}
            </View>
          </View>

          <TouchableOpacity
            onPress={() => router.push('/parcels-menu-items/sender-details')}
            activeOpacity={0.7}
            className="rounded-lg bg-[#F8F9FB] p-3"
          >
            <View className="flex-row items-center justify-between">
              <View className="mr-3 flex-1">
                <Text className="text-sm font-semibold text-neutral-800">
                  {sender.name || 'Add sender details'}
                </Text>

                <Text className="mt-1 text-xs leading-[18px] text-neutral-500">
                  {sender.phone || 'Enter the sender name and phone number.'}
                </Text>
              </View>

              <View className="flex-row items-center">
                <FontAwesome name="pencil" size={17} color={COLORS.primary} />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Package details */}
        <View className="mb-4 rounded-[14px] border border-gray-100 bg-white p-4">
          <View className="mb-5 flex-row items-center">
            <View className="mr-3 h-[34px] w-[34px] items-center justify-center rounded-[10px] bg-[#FCEBE9]">
              <Text
                className="text-[15px] font-extrabold"
                style={{ color: COLORS.primary }}
              >
                3
              </Text>
            </View>
            <View>
              <Text className="text-base font-bold text-neutral-800">
                Package details
              </Text>
              {!packageDetails.category && !packageDetails.size && (
                <Text className="mt-[3px] text-xs text-neutral-500">
                  What are you sending?
                </Text>
              )}
            </View>
          </View>

          <TouchableOpacity
            onPress={() => router.push('/parcels-menu-items/package-details')}
            activeOpacity={0.7}
            className="rounded-lg bg-[#F8F9FB] p-3"
          >
            <View className="flex-row items-center justify-between">
              <View className="mr-3 flex-1">
                <Text className="text-sm font-semibold text-neutral-800">
                  {packageDetails.category || 'Add package details'}
                </Text>

                <Text className="mt-1 text-xs leading-[18px] text-neutral-500">
                  {packageDetails.category === 'Other'
                    ? packageDetails.categoryDescription ||
                      'Describe your package'
                    : packageDetails.size || 'Select package size'}
                </Text>

                {packageDetails.category === 'Other' && packageDetails.size ? (
                  <Text className="mt-1 text-xs text-neutral-500">
                    {packageDetails.size}
                  </Text>
                ) : null}
              </View>

              <FontAwesome name="pencil" size={17} color={COLORS.primary} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Drop-off details */}
        <View className="rounded-[14px] border border-gray-100 bg-white p-4">
          <View className="mb-5 flex-row items-center">
            <View className="mr-3 h-[34px] w-[34px] items-center justify-center rounded-[10px] bg-[#FCEBE9]">
              <Text
                className="text-[15px] font-extrabold"
                style={{ color: COLORS.primary }}
              >
                4
              </Text>
            </View>
            <View>
              <Text className="text-base font-bold text-neutral-800">
                Recipient&apos;s Details
              </Text>
              {!recipient.name && !recipient.phone && (
                <Text className="mt-[3px] text-xs text-neutral-500">
                  Who should receive the parcel?
                </Text>
              )}
            </View>
          </View>

          <TouchableOpacity
            onPress={() => router.push('/parcels-menu-items/recipient-details')}
            activeOpacity={0.7}
            className="rounded-lg bg-[#F8F9FB] p-3"
          >
            <View className="flex-row items-center justify-between">
              <View className="mr-3 flex-1">
                <Text className="text-sm font-semibold text-neutral-800">
                  {recipient.name || 'Add recipient details'}
                </Text>

                <Text className="mt-1 text-xs leading-[18px] text-neutral-500">
                  {recipient.phone || 'Enter recipient name and phone number.'}
                </Text>
              </View>

              <FontAwesome name="pencil" size={17} color={COLORS.primary} />
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Floating bottom action */}
      <View
        className="absolute left-0 right-0 px-2 pt-2"
        style={{
          bottom: insets.bottom + 8,
          backgroundColor: 'transparent',
        }}
      >
        <TouchableOpacity
          className="flex-row items-center justify-center rounded-lg py-3"
          style={{
            backgroundColor: COLORS.primary,
            elevation: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 8,
          }}
          onPress={() => router.push('./order-summary')}
        >
          <Text className="text-sm font-bold text-white">
            Continue to delivery options
          </Text>
          <Text className="ml-3 text-xl text-white">→</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default OrderDetails;
