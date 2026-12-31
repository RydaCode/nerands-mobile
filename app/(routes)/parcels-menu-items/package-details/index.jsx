import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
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
  setCategoryDescription as saveCategoryDescription,
  setPackageCategory,
  setPackageSize,
} from '../../../../redux/store/slices/parcelSlice';

const CATEGORIES = ['Documents', 'Food', 'Clothing', 'Electronics', 'Other'];

const SIZES = [
  {
    label: 'Small (Less than 1 kg)',
    description: 'Small items that fit in a bag',
  },
  {
    label: 'Medium (1 kg to less than 5 kg)',
    description: 'Regular parcels and packages',
  },
  {
    label: 'Large (5 kg to 25 kg)',
    description: 'Larger parcels, including 25 kg bags of mealie meal',
  },
  {
    label: 'Extra Large (Over 25 kg)',
    description: 'Heavy or oversized packages requiring special handling',
  },
];

const FloatingLabelInput = ({
  label,
  value,
  onChangeText,
  multiline = false,
  inputHeight = 52,
  autoFocus = false,
}) => {
  const [focused, setFocused] = useState(false);
  const animation = useRef(new Animated.Value(value ? 1 : 0)).current;
  const isFloating = focused || value.length > 0;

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
          height: inputHeight,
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
          multiline={multiline}
          autoFocus={autoFocus}
          textAlignVertical={multiline ? 'top' : 'center'}
          style={{
            paddingTop: multiline ? 18 : 0,
            paddingBottom: 8,
          }}
          className="flex-1 p-0 text-sm text-neutral-800"
          value={value}
          onChangeText={onChangeText}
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

const FloatingLabelDropdown = ({ label, value, options, onSelect }) => {
  const [open, setOpen] = useState(false);
  const animation = useRef(new Animated.Value(value ? 1 : 0)).current;
  const isFloating = open || value.length > 0;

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
    <View className="mb-4" style={{ zIndex: open ? 20 : 1 }}>
      <Pressable
        onPress={() => setOpen((previous) => !previous)}
        accessibilityRole="button"
        accessibilityLabel={`${label}${value ? `, selected ${value}` : ''}`}
        accessibilityState={{ expanded: open }}
        className="relative h-[52px] flex-row items-center justify-between rounded-lg border bg-white px-3"
        style={{ borderColor: open ? COLORS.primary : '#E5E7EB' }}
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

        <Text
          className="flex-1 text-sm"
          style={{ color: value ? '#262626' : 'transparent' }}
        >
          {value || label}
        </Text>

        <FontAwesome
          name={open ? 'angle-up' : 'angle-down'}
          size={20}
          color="#6B7280"
        />
      </Pressable>

      {open && (
        <View
          className="mt-1 overflow-hidden rounded-lg border border-gray-200 bg-white"
          style={{ elevation: 4 }}
        >
          {options.map((option, index) => {
            const selected = value === option;

            return (
              <Pressable
                key={option}
                onPress={() => {
                  onSelect(option);
                  setOpen(false);
                }}
                className={`flex-row items-center justify-between px-4 py-3 ${
                  index < options.length - 1 ? 'border-b border-gray-100' : ''
                }`}
                style={{
                  backgroundColor: selected ? '#FFF9F8' : '#FFFFFF',
                }}
              >
                <Text
                  className="text-sm"
                  style={{
                    color: selected ? COLORS.primary : '#404040',
                    fontWeight: selected ? '700' : '500',
                  }}
                >
                  {option}
                </Text>

                {selected && (
                  <Text
                    className="text-sm font-bold"
                    style={{ color: COLORS.primary }}
                  >
                    ✓
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
};

const PackageDetails = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();

  const savedPackage = useSelector((state) => state.parcel.package);

  const [category, setCategory] = useState(savedPackage.category || '');
  const [categoryDescription, setCategoryDescription] = useState(
    savedPackage.categoryDescription || ''
  );
  const [size, setSize] = useState(savedPackage.size || '');
  const [error, setError] = useState('');

  const handleCategoryChange = (value) => {
    setCategory(value);

    if (value !== 'Other') {
      setCategoryDescription('');
    }

    setError('');
  };

  const handleConfirm = () => {
    if (!category) {
      setError('Please select a package category.');
      return;
    }

    if (category === 'Other' && !categoryDescription.trim()) {
      setError('Please describe your package.');
      return;
    }

    if (!size) {
      setError('Please select the package size.');
      return;
    }

    dispatch(setPackageCategory(category));

    dispatch(
      saveCategoryDescription(
        category === 'Other' ? categoryDescription.trim() : ''
      )
    );

    dispatch(setPackageSize(size));

    router.back();
  };

  return (
    <SafeAreaView className="relative flex-1 bg-[#F8F9FB]">
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View className="px-2">
        <MainHeader
          header_name="Package Details"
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
          paddingBottom: 130,
        }}
        className="flex-1"
      >
        <View className="mb-4 rounded-[14px] border border-gray-100 bg-white p-4">
          <Text className="text-base font-bold text-neutral-800">
            Tell us about your package
          </Text>

          <Text className="mt-1 text-xs leading-[18px] text-neutral-500">
            Select the category and size of the parcel you want to send.
          </Text>

          <View className="mt-5">
            <FloatingLabelDropdown
              label="Package category"
              value={category}
              options={CATEGORIES}
              onSelect={handleCategoryChange}
            />

            {category === 'Other' && (
              <FloatingLabelInput
                label="Describe your package"
                value={categoryDescription}
                onChangeText={(value) => {
                  setCategoryDescription(value);
                  setError('');
                }}
                multiline
                inputHeight={70}
              />
            )}

            <FloatingLabelDropdown
              label="Package size"
              value={size}
              options={SIZES.map((item) => item.label)}
              onSelect={(value) => {
                setSize(value);
                setError('');
              }}
            />
          </View>

          {!!error && (
            <Text style={{ color: 'red' }} className="mb-2 text-xs font-medium">
              {error}
            </Text>
          )}
        </View>

        <View className="mb-4 rounded-[14px] border border-gray-100 bg-white p-4">
          <Text className="mb-3 text-sm font-bold text-neutral-800">
            Package size guide
          </Text>

          {SIZES.map((item, index) => (
            <View
              key={item.label}
              className={`py-3 ${
                index < SIZES.length - 1 ? 'border-b border-gray-100' : ''
              }`}
            >
              <Text className="text-sm font-semibold text-neutral-800">
                {item.label}
              </Text>

              <Text className="mt-1 text-xs leading-[18px] text-neutral-500">
                {item.description}
              </Text>
            </View>
          ))}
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
            Confirm Package Details
          </Text>

          <Text className="ml-3 text-xl text-white">→</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

export default PackageDetails;
