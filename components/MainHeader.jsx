import { COLORS } from '@/constants/constants';
import { useResponsive } from '@/hook/useResponsive';
import { FontAwesome, FontAwesome6, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import { useNotificationModal } from './home/NotificationContext';

const MainHeader = ({ header_name, otherStyles, textStyles, fontFamily }) => {
  const router = useRouter();

  // Unified cart
  const cartItems = useSelector((state) => state.cart.cartItems);

  const unreadCount = useSelector((state) => state.notifications.notifications);

  const { openNotifications } = useNotificationModal();

  // Total quantity across all cart categories
  const cartNum = cartItems.reduce(
    (sum, item) => sum + (Number(item.product_qty) || 0),
    0
  );

  const cartCount = cartNum > 9 ? '9+' : cartNum;

  const finalNotCount =
    (unreadCount?.length > 9 ? '9+' : unreadCount?.length) || 0;

  const { responsiveSize } = useResponsive();

  return (
    <View
      className={`flex-row pt-1 justify-between items-center w-full mb-1 ${otherStyles}`}
    >
      {/* Back button */}
      <View>
        <TouchableOpacity
          className="rounded-full bg-primary justify-center items-center"
          onPress={() => router.back()}
          style={{
            height: responsiveSize(8, 33, 43),
            width: responsiveSize(8, 33, 43),
          }}
        >
          <FontAwesome
            name="angle-left"
            size={19}
            style={{ color: COLORS.white }}
          />
        </TouchableOpacity>
      </View>

      {/* Header title */}
      <View className="w-[47%] ml-1 items-center justify-center">
        <Text
          numberOfLines={1}
          style={{ fontFamily: `${fontFamily}` }}
          className={`${textStyles}`}
        >
          {header_name}
        </Text>
      </View>

      {/* Header actions */}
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
                top: -8,
                width: responsiveSize(8, 12, 23),
                height: responsiveSize(8, 12, 23),
              }}
              className="absolute left-5 bottom-0 justify-center items-center bg-red border border-white rounded-full"
            >
              <Text className="text-white text-sm">{finalNotCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Shopping cart */}
        <TouchableOpacity
          onPress={() => router.push('../cart/')}
          style={{
            backgroundColor: COLORS.navBtnBgHome,
            width: responsiveSize(8, 30, 40),
            height: responsiveSize(8, 30, 40),
          }}
          className="rounded-full justify-center items-center relative"
        >
          <FontAwesome6 name="bag-shopping" size={15} color={COLORS.black} />

          {cartNum > 0 && (
            <View
              style={{
                top: -8,
                width: responsiveSize(8, 12, 23),
                height: responsiveSize(8, 12, 23),
              }}
              className="absolute left-5 bottom-0 justify-center items-center bg-red border border-white rounded-full"
            >
              <Text className="text-white text-sm">{cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default MainHeader;
