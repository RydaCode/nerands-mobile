import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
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
import { calculateDistance } from '../../../../utils/getDistance';

const PAYMENT_METHODS = [
  {
    id: 'mobile_money',
    name: 'Mobile Money',
    icon: 'mobile',
  },
  {
    id: 'cash',
    name: 'Cash on Delivery',
    icon: 'money',
  },
  {
    id: 'card',
    name: 'Card',
    icon: 'credit-card',
  },
];

const FloatingLabelInput = ({
  label,
  value,
  onChangeText,
  keyboardType = 'default',
  editable = true,
  icon,
}) => {
  const [focused, setFocused] = useState(false);

  return (
    <View className="mb-4">
      <View
        className="relative flex-row items-center rounded-lg bg-white px-3"
        style={{
          borderColor: focused ? COLORS.primary : '#E5E7EB',
          height: 45,
          borderWidth: focused ? 2 : 1,
        }}
      >
        {icon && (
          <FontAwesome
            name={icon}
            size={18}
            color="#9CA3AF"
            style={{ marginRight: 10 }}
          />
        )}

        {(focused || value.length > 0) && (
          <Text
            className="absolute -top-3 left-2 z-10 bg-white px-1 text-sm"
            style={{
              color: focused ? COLORS.primary : '#9CA3AF',
              fontWeight: focused ? 600 : 400,
            }}
          >
            {label}
          </Text>
        )}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          editable={editable}
          keyboardType={keyboardType}
          placeholder={focused ? '' : label}
          placeholderTextColor="#9CA3AF"
          className="flex-1 p-0 text-sm text-neutral-800"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          selectionColor={COLORS.primary}
          cursorColor={COLORS.primary}
        />
      </View>
    </View>
  );
};

const OrderSummary = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const pickupLocation = useSelector((state) => state.location.pickupLocation);

  const destination = useSelector((state) => state.location.destination);

  const sender = useSelector((state) => state.parcel.sender);
  const recipient = useSelector((state) => state.parcel.recipient);
  const packageDetails = useSelector((state) => state.parcel.package);

  const [paymentMethod, setPaymentMethod] = useState('mobile_money');
  const [paymentPhone, setPaymentPhone] = useState(sender.phone || '');
  const [promoCode, setPromoCode] = useState('');
  const [showCardModal, setShowCardModal] = useState(false);

  useEffect(() => {
    setPaymentPhone(sender.phone || '');
  }, [sender.phone]);

  const handlePaymentSelection = (method) => {
    if (method === 'card') {
      setShowCardModal(true);
      return;
    }

    setPaymentMethod(method);
  };

  const handleApplyPromo = () => {
    if (!promoCode.trim()) {
      Alert.alert('Promo code', 'Please enter a promo code.');
      return;
    }

    Alert.alert(
      'Promo code',
      'Promo code validation will be connected to the pricing service.'
    );
  };

  const pickupPoint = {
    latitude: Number(pickupLocation?.latitude),
    longitude: Number(pickupLocation?.longitude),
  };

  const destinationPoint = {
    latitude: Number(destination?.latitude),
    longitude: Number(destination?.longitude),
  };

  const distance = calculateDistance(pickupPoint, destinationPoint);

  return (
    <SafeAreaView className="relative flex-1 bg-[#F8F9FB]">
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View className="px-2">
        <MainHeader
          header_name="Order Summary"
          fontFamily="maven-medium"
          textStyles="text-2xl tracking-[-0.2px]"
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: 12,
          paddingHorizontal: 7,
          paddingBottom: 110,
        }}
      >
        {/* Progress */}
        <View className="mb-5 flex-row items-center justify-between rounded-2xl border-b border-gray-100 bg-white px-3 py-3">
          <Text className="text-[13px] text-neutral-500">
            Review your parcel delivery
          </Text>

          <View className="rounded-lg bg-[#FCEBE9] px-2.5 py-[7px]">
            <Text
              className="text-[10px] font-extrabold"
              style={{ color: COLORS.primary }}
            >
              STEP 3 OF 3
            </Text>
          </View>
        </View>

        {/* Locations */}
        <View className="mb-4 rounded-[14px] border border-gray-100 bg-white p-4">
          <Text className="mb-4 text-base font-bold text-neutral-800">
            Delivery route
          </Text>

          <View className="flex-row">
            <View className="mr-3 items-center">
              <FontAwesome name="circle" size={12} color="#16A34A" />

              <View className="my-1 h-9 border-l border-dashed border-gray-300" />

              <FontAwesome name="map-marker" size={17} color={COLORS.primary} />
            </View>

            <View className="flex-1">
              <View className="mb-5">
                <Text className="text-xs text-neutral-500">
                  PICKUP LOCATION
                </Text>

                <Text className="mt-1 text-sm font-semibold text-neutral-800">
                  {pickupLocation?.address || 'Pickup location unavailable'}
                </Text>
              </View>

              <View>
                <Text className="text-xs text-neutral-500">DESTINATION</Text>

                <Text className="mt-1 text-sm font-semibold text-neutral-800">
                  {destination?.address || 'No destination selected'}
                </Text>
              </View>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => router.back()}
            className="mt-4 flex-row items-center justify-center border-t border-gray-100 pt-3"
          >
            <FontAwesome name="pencil" size={13} color={COLORS.primary} />
            <Text
              className="ml-2 text-xs font-semibold"
              style={{ color: COLORS.primary }}
            >
              Edit delivery details
            </Text>
          </TouchableOpacity>
        </View>

        {/* Parcel information */}
        <View className="mb-4 rounded-[14px] border border-gray-100 bg-white p-4">
          <Text className="mb-3 text-base font-bold text-neutral-800">
            Parcel information
          </Text>

          <SummaryRow label="Sender" value={sender.name || 'Not provided'} />
          <SummaryRow
            label="Recipient"
            value={recipient.name || 'Not provided'}
          />
          <SummaryRow
            label="Package"
            value={packageDetails.category || 'Not specified'}
          />
          <SummaryRow
            label="Package size"
            value={packageDetails.size || 'Not specified'}
            last
          />
        </View>

        {/* Price calculation */}
        <View className="mb-4 rounded-[14px] border border-gray-100 bg-white p-4">
          <Text className="mb-4 text-base font-bold text-neutral-800">
            Price details
          </Text>

          <View className="mb-3 flex-row items-center justify-between">
            <Text className="text-sm text-neutral-500">Delivery distance</Text>
            <Text className="text-sm font-semibold text-neutral-700">
              {distance || 'Calculating...'}
            </Text>
          </View>

          <View className="mb-4 border-t border-gray-100 pt-4">
            {/* <Text className="mb-3 text-sm font-semibold text-neutral-700">
              Have a promo code?
            </Text> */}

            <View className="flex-row items-start">
              <View className="mr-2 flex-1">
                <FloatingLabelInput
                  label="Enter promo code"
                  value={promoCode}
                  onChangeText={setPromoCode}
                />
              </View>

              <TouchableOpacity
                onPress={handleApplyPromo}
                className="py-4 items-center justify-center rounded-lg px-5"
                style={{ backgroundColor: COLORS.primary }}
              >
                <Text className="text-sm font-bold text-white">Apply</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View className="flex-row items-center justify-between border-t border-gray-100 pt-4">
            <Text className="text-sm font-bold text-neutral-800">
              Total amount
            </Text>

            <Text
              className="text-base font-extrabold"
              style={{ color: COLORS.primary }}
            >
              Calculating...
            </Text>
          </View>
        </View>

        {/* Payment methods */}
        <View className="mb-4 rounded-[14px] border border-gray-100 bg-white py-4">
          <View className="px-4">
            <Text className="text-base font-bold text-neutral-800">
              Payment method
            </Text>

            <Text className="mt-1 text-xs text-neutral-500">
              Select how you would like to pay.
            </Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingTop: 15,
              paddingBottom: 5,
              gap: 10,
            }}
          >
            {PAYMENT_METHODS.map((method) => {
              const selected = paymentMethod === method.id;

              return (
                <TouchableOpacity
                  key={method.id}
                  activeOpacity={0.7}
                  onPress={() => handlePaymentSelection(method.id)}
                  className="w-[125px] rounded-xl border p-3"
                  style={{
                    borderColor: selected ? COLORS.primary : '#E5E7EB',
                    backgroundColor: selected ? '#FFF5F3' : '#FFFFFF',
                  }}
                >
                  <View className="mb-3 flex-row items-center justify-between">
                    <FontAwesome
                      name={method.icon}
                      size={20}
                      color={selected ? COLORS.primary : '#6B7280'}
                    />

                    <FontAwesome
                      name={selected ? 'check-circle' : 'circle-o'}
                      size={16}
                      color={selected ? COLORS.primary : '#D1D5DB'}
                    />
                  </View>

                  <Text
                    className="text-xs font-semibold"
                    style={{
                      color: selected ? COLORS.primary : '#374151',
                    }}
                  >
                    {method.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {paymentMethod === 'mobile_money' && (
            <View className="mx-4 mt-4">
              <FloatingLabelInput
                label="Mobile Money number"
                value={paymentPhone}
                onChangeText={setPaymentPhone}
                keyboardType="phone-pad"
                icon="mobile"
              />
            </View>
          )}
        </View>
      </ScrollView>

      {/* Find transporter button */}
      <View
        className="absolute left-0 right-0 px-2"
        style={{
          bottom: insets.bottom + 8,
          backgroundColor: '#F8F9FB',
        }}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() =>
            Alert.alert(
              'Order submission',
              'Transporter search will be connected when the order submission flow is ready.'
            )
          }
          className="flex-row items-center justify-center rounded-lg py-4"
          style={{
            backgroundColor: COLORS.primary,
            elevation: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 8,
          }}
        >
          <Text className="text-sm font-bold text-white">Find Transporter</Text>

          <FontAwesome
            name="arrow-right"
            size={14}
            color="#FFFFFF"
            style={{ marginLeft: 12 }}
          />
        </TouchableOpacity>
      </View>

      {/* Card unavailable modal */}
      <Modal
        visible={showCardModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCardModal(false)}
      >
        <View className="flex-1 items-center justify-center bg-black/50 px-7">
          <View className="w-full rounded-2xl bg-white p-5">
            <View className="mb-4 h-12 w-12 items-center justify-center rounded-full bg-[#FCEBE9]">
              <FontAwesome
                name="credit-card"
                size={21}
                color={COLORS.primary}
              />
            </View>

            <Text className="text-lg font-bold text-neutral-800">
              Card payments unavailable
            </Text>

            <Text className="mt-2 text-sm leading-5 text-neutral-500">
              Card payments are currently unavailable. Please select Mobile
              Money or Cash on Delivery.
            </Text>

            <TouchableOpacity
              onPress={() => setShowCardModal(false)}
              className="mt-5 items-center rounded-lg py-3"
              style={{ backgroundColor: COLORS.primary }}
            >
              <Text className="text-sm font-bold text-white">
                Choose another method
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const SummaryRow = ({ label, value, last }) => (
  <View
    className={`flex-row items-center justify-between py-2 ${
      last ? '' : 'border-b border-gray-50'
    }`}
  >
    <Text className="text-sm text-neutral-500">{label}</Text>
    <Text className="ml-3 flex-1 text-right text-sm font-semibold text-neutral-800">
      {value}
    </Text>
  </View>
);

export default OrderSummary;
