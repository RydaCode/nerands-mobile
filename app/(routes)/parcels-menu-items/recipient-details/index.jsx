import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

import MainHeader from '../../../../components/MainHeader';

import { FontAwesome } from '@expo/vector-icons';
import { COLORS } from '../../../../constants/constants';
import { setRecipientDetails } from '../../../../redux/store/slices/parcelSlice';

const FloatingLabelInput = ({
  label,
  value,
  onChangeText,
  keyboardType = 'default',
}) => {
  const [focused, setFocused] = useState(false);
  const animation = useRef(new Animated.Value(value ? 1 : 0)).current;
  const isFloating = focused || (value?.length ?? 0) > 0;

  useEffect(() => {
    Animated.timing(animation, {
      toValue: isFloating ? 1 : 0,
      duration: 160,
      useNativeDriver: false,
    }).start();
  }, [animation, isFloating]);

  const labelTop = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [15, -8],
  });

  const labelColor = animation.interpolate({
    inputRange: [0, 1],
    outputRange: ['#9CA3AF', COLORS.primary],
  });

  return (
    <View className="mb-4">
      <View
        className="relative justify-center rounded-lg border bg-white px-3"
        style={{
          height: 52,
          borderColor: focused ? COLORS.primary : '#E5E7EB',
        }}
      >
        <Animated.Text
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 9,
            top: labelTop,
            zIndex: 1,
            paddingHorizontal: 4,
            backgroundColor: 'white',
            color: labelColor,
            fontSize: 12,
            fontWeight: '600',
          }}
        >
          {label}
        </Animated.Text>

        <TextInput
          className="flex-1 p-0 text-sm text-neutral-800"
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          selectionColor={COLORS.primary}
          cursorColor={COLORS.primary}
          accessibilityLabel={label}
        />
      </View>
    </View>
  );
};

const RecipientDetails = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();

  const recipient = useSelector((state) => state.parcel.recipient);
  const sender = useSelector((state) => state.parcel.sender);
  const [showPhoneWarning, setShowPhoneWarning] = useState(false);

  //   const normalizePhone = (phone) => phone.replace(/\s+/g, '');

  //   const samePhone = normalizePhone(phone) === normalizePhone(sender.phone);

  const [recipientName, setRecipientName] = useState(recipient.name || '');
  const [recipientPhone, setRecipientPhone] = useState(recipient.phone || '');
  const [error, setError] = useState('');

  const handleConfirm = () => {
    const name = recipientName.trim();
    const phone = recipientPhone.trim();

    if (!name || !phone) {
      setError('Please enter the recipient name and phone number.');
      return;
    }

    const normalizePhone = (number) => number.replace(/\D/g, '');

    const samePhone = normalizePhone(phone) === normalizePhone(sender.phone);

    if (samePhone && sender.phone) {
      setShowPhoneWarning(true);
      return;
    }

    saveRecipient();
  };

  const saveRecipient = () => {
    dispatch(
      setRecipientDetails({
        name: recipientName.trim(),
        phone: recipientPhone.trim(),
      })
    );

    setShowPhoneWarning(false);
    router.back();
  };

  return (
    <SafeAreaView className="relative flex-1 bg-[#F8F9FB]">
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View className="px-2">
        <MainHeader
          header_name="Recipient Details"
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
          paddingBottom: 120,
        }}
        className="flex-1"
      >
        <View className="mb-4 rounded-[14px] border border-gray-100 bg-white p-4">
          <Text className="text-base font-bold text-neutral-800">
            Who will receive this parcel?
          </Text>

          <Text className="mt-1 text-xs leading-[18px] text-neutral-500">
            Provide the name and contact details of the person receiving the
            parcel.
          </Text>

          <View className="mt-5">
            <FloatingLabelInput
              label="Recipient's Names"
              value={recipientName}
              onChangeText={(value) => {
                setRecipientName(value);
                setError('');
              }}
            />

            <FloatingLabelInput
              label="Recipient's Phone Number"
              value={recipientPhone}
              onChangeText={(value) => {
                setRecipientPhone(value);
                setError('');
              }}
              keyboardType="phone-pad"
            />
          </View>

          {!!error && (
            <Text className="mb-2 text-xs font-medium text-red-600">
              {error}
            </Text>
          )}
        </View>
      </ScrollView>

      <View
        className="absolute left-0 right-0 px-2 pt-2"
        style={{
          bottom: insets.bottom + 8,
          backgroundColor: 'transparent',
        }}
      >
        <Pressable
          onPress={handleConfirm}
          className="flex-row items-center justify-center rounded-lg py-3"
          style={{
            backgroundColor: COLORS.primary,
            elevation: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 8,
          }}
        >
          <Text className="text-sm font-bold text-white">
            Confirm Recipient Details
          </Text>

          <Text className="ml-3 text-xl text-white">→</Text>
        </Pressable>
      </View>

      <Modal
        visible={showPhoneWarning}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setShowPhoneWarning(false)}
      >
        <View className="flex-1 items-center justify-center bg-black/50 px-6">
          <View className="w-full rounded-2xl bg-white p-5">
            {/* Warning icon */}
            <View className="mb-4 h-12 w-12 items-center justify-center rounded-full bg-red-50">
              <FontAwesome
                name="exclamation-triangle"
                size={21}
                color={COLORS.primary}
              />
            </View>

            {/* Heading */}
            <Text className="text-lg font-bold text-neutral-800">
              Same Phone Number
            </Text>

            {/* Message */}
            <Text className="mt-2 text-sm leading-6 text-neutral-500">
              You&apos;re using the same phone number for the sender and
              recipient. Please confirm that this is intentional.
            </Text>

            {/* Actions */}
            <View className="mt-6 flex-row gap-3">
              <Pressable
                onPress={() => setShowPhoneWarning(false)}
                className="flex-1 items-center justify-center rounded-lg border border-gray-200 py-3"
              >
                <Text className="text-sm font-semibold text-neutral-700">
                  Go Back
                </Text>
              </Pressable>

              <Pressable
                onPress={saveRecipient}
                className="flex-1 items-center justify-center rounded-lg py-3"
                style={{ backgroundColor: COLORS.primary }}
              >
                <Text className="text-sm font-bold text-white">Continue</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default RecipientDetails;
