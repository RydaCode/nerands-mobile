import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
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

import { COLORS } from '../../../../constants/constants';
import {
  setUseAccountDetails as saveUseAccountDetails,
  setSenderDetails,
} from '../../../../redux/store/slices/parcelSlice';

const FloatingLabelInput = ({
  label,
  value,
  onChangeText,
  keyboardType = 'default',
  editable = true,
}) => {
  const [focused, setFocused] = useState(false);

  return (
    <View className="mb-4">
      <View
        className="relative h-[52px] justify-center rounded-lg border bg-white px-3"
        style={{
          borderColor: focused ? COLORS.primary : '#E5E7EB',
        }}
      >
        {(focused || value.length > 0) && (
          <Text
            className="absolute -top-2 left-2 z-10 bg-white px-1 text-xs font-semibold"
            style={{ color: focused ? COLORS.primary : '#9CA3AF' }}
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

const SenderDetails = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();

  const { first_name, last_name, phone_num } = useSelector(
    (state) => state.auth
  );

  const sender = useSelector((state) => state.parcel.sender);

  const accountName = `${first_name || ''} ${last_name || ''}`.trim();
  const accountPhone = phone_num || '';

  const [useAccountDetails, setUseAccountDetails] = useState(
    sender.useAccountDetails
  );

  const [senderName, setSenderName] = useState(
    sender.useAccountDetails ? accountName : sender.name
  );

  const [senderPhone, setSenderPhone] = useState(
    sender.useAccountDetails ? accountPhone : sender.phone
  );

  const [error, setError] = useState('');

  const handleConfirm = () => {
    const name = useAccountDetails ? accountName : senderName.trim();
    const phone = useAccountDetails ? accountPhone : senderPhone.trim();

    if (!name || !phone) {
      setError('Please enter the sender name and phone number.');
      return;
    }

    dispatch(saveUseAccountDetails(useAccountDetails));

    console.log('setUseAccountDetails:', typeof setUseAccountDetails);
    console.log('setSenderDetails:', typeof setSenderDetails);

    dispatch(
      setSenderDetails({
        name,
        phone,
      })
    );

    router.back();
  };

  return (
    <SafeAreaView className="relative flex-1 bg-[#F8F9FB]">
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View className="px-2">
        <MainHeader
          header_name="Sender Details"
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
            Who is sending this parcel?
          </Text>

          <Text className="mt-1 text-xs leading-[18px] text-neutral-500">
            Provide the contact details of the person sending the parcel.
          </Text>

          <View className="mt-5 flex-row items-center justify-between">
            <View className="mr-3 flex-1">
              <Text className="text-sm font-semibold text-neutral-800">
                Use my account details
              </Text>

              <Text className="mt-1 text-xs leading-[18px] text-neutral-500">
                Use your registered name and phone number as the sender.
              </Text>
            </View>

            <Pressable
              onPress={() => {
                setUseAccountDetails((previous) => !previous);
                setError('');
              }}
              accessibilityRole="switch"
              accessibilityLabel="Use my account details"
              accessibilityState={{ checked: useAccountDetails }}
              className="h-7 w-12 justify-center rounded-full p-[3px]"
              style={{
                backgroundColor: useAccountDetails ? COLORS.primary : '#D1D5DB',
              }}
            >
              <View
                className="h-[22px] w-[22px] rounded-full bg-white"
                style={{
                  alignSelf: useAccountDetails ? 'flex-end' : 'flex-start',
                  elevation: 2,
                }}
              />
            </Pressable>
          </View>

          {useAccountDetails ? (
            <View className="mt-5">
              <FloatingLabelInput
                label="Sender Names"
                value={accountName}
                editable={false}
              />

              <FloatingLabelInput
                label="Phone Number"
                value={accountPhone}
                editable={false}
                keyboardType="phone-pad"
              />
            </View>
          ) : (
            <View className="mt-5">
              <FloatingLabelInput
                label="Sender Names"
                value={senderName}
                onChangeText={(value) => {
                  setSenderName(value);
                  setError('');
                }}
              />

              <FloatingLabelInput
                label="Phone Number"
                value={senderPhone}
                onChangeText={(value) => {
                  setSenderPhone(value);
                  setError('');
                }}
                keyboardType="phone-pad"
              />
            </View>
          )}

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
            Confirm Sender Details
          </Text>
          <Text className="ml-3 text-xl text-white">→</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

export default SenderDetails;
