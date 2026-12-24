import { COLORS, SIZES } from '@/constants/constants';
import { useResponsive } from '@/hook/useResponsive';
import { FontAwesome, FontAwesome6 } from '@expo/vector-icons';
import Entypo from '@expo/vector-icons/Entypo';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';

import { Carticons } from '../../constants/icons';
import { useNotificationModal } from './NotificationContext';

const HomeHeader = ({ location }) => {
  const router = useRouter();

  // Unified cart
  const cartItems = useSelector((state) => state.cart.cartItems);

  const unreadCount = useSelector((state) => state.notifications.notifications);

  const { openNotifications } = useNotificationModal();

  // Total quantity across food, general and local market carts
  const cartNum = cartItems.reduce(
    (sum, item) => sum + (Number(item.product_qty) || 0),
    0
  );

  const cartCount = cartNum > 9 ? '9+' : cartNum;

  const finalNotCount =
    (unreadCount?.length > 9 ? '9+' : unreadCount?.length) || 0;

  const { responsiveSize } = useResponsive();

  return (
    <View className="items-center w-full">
      <View className="w-full flex-row justify-between items-center">
        <View>
          <View className="flex-row items-center">
            <View style={{ width: 40, height: 30 }}>
              <Image
                className="h-full w-full"
                source={Carticons.navlogo}
                resizeMode="contain"
              />
            </View>

            <Text
              className="text-primary text-2xl"
              style={{
                fontFamily: 'maven-bold',
                fontWeight: SIZES.h2,
              }}
            >
              Nerands
            </Text>
          </View>
        </View>

        <View
          className="flex-row justify-between items-center mr-2"
          style={{ width: '34%' }}
        >
          {/* Search */}
          <TouchableOpacity
            style={{
              backgroundColor: COLORS.navBtnBgHome,
              height: responsiveSize(8, 30, 40),
              width: responsiveSize(8, 30, 40),
            }}
            className="rounded-full justify-center items-center"
          >
            <Ionicons name="search" size={20} color={COLORS.black} />
          </TouchableOpacity>

          {/* Notifications */}
          <TouchableOpacity
            onPress={openNotifications}
            style={{
              backgroundColor: COLORS.navBtnBgHome,
              height: responsiveSize(8, 30, 40),
              width: responsiveSize(8, 30, 40),
            }}
            className="rounded-full justify-center items-center relative"
          >
            <FontAwesome name="bell" size={17} color={COLORS.black} />

            {unreadCount?.length > 0 && (
              <View
                style={{
                  width: responsiveSize(8, 12, 23),
                  height: responsiveSize(8, 12, 23),
                }}
                className="absolute left-5 -top-[5px] bottom-0 border border-white justify-center items-center bg-red size-[21px] rounded-full"
              >
                <Text className="text-white text-sm">{finalNotCount}</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Cart */}
          <TouchableOpacity
            onPress={() => router.push('../../cart/')}
            style={{
              backgroundColor: COLORS.navBtnBgHome,
              height: responsiveSize(8, 30, 40),
              width: responsiveSize(8, 30, 40),
            }}
            className="rounded-full justify-center items-center relative"
          >
            <FontAwesome6 name="bag-shopping" size={17} color={COLORS.black} />

            {cartNum > 0 && (
              <View
                style={{
                  width: responsiveSize(8, 12, 23),
                  height: responsiveSize(8, 12, 23),
                }}
                className="absolute left-5 -top-[5px] bottom-0 border border-white justify-center items-center bg-red size-[21px] rounded-full"
              >
                <Text className="text-white text-sm">{cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Location */}
      <TouchableOpacity
        onPress={() =>
          router.push({
            pathname: '/(routes)/maps/user-map/',
            params: {
              location,
            },
          })
        }
        className="flex-row items-center justify-start pb-1 w-full"
      >
        <Ionicons name="location-sharp" size={14} color={COLORS.primary} />

        <Text
          numberOfLines={1}
          className="text-sm text-slate mr-[5px]"
          style={{ fontFamily: 'roboto-medium' }}
        >
          {location || 'Fetching location'}
        </Text>

        <Entypo name="chevron-down" size={18} color={COLORS.slate} />
      </TouchableOpacity>
    </View>
  );
};

export default HomeHeader;
