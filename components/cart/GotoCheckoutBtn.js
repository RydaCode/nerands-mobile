import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, SIZES } from '../../constants/constants';

const GotoCheckoutBtn = ({
  router,
  title,
  order_qty,
  order_total,
  disable,
  loading,
}) => {
  return (
    <View
      className="absolute bottom-3 left-0 right-0 items-center"
      style={{ zIndex: 999 }}
    >
      <TouchableOpacity
        onPress={() => router.push('../preparing-order')}
        disabled={disable || loading}
        activeOpacity={0.85}
        className="w-full flex-row items-center justify-between bg-primary px-3 py-2"
        style={{
          borderRadius: SIZES.radius,
          elevation: 5,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.2,
          shadowRadius: 5,
          opacity: disable ? 0.6 : 1,
        }}
      >
        {/* Item quantity */}
        <View
          className="bg-white items-center justify-center"
          style={{
            width: 38,
            height: 38,
            borderRadius: SIZES.round,
          }}
        >
          <Text
            className="text-primary"
            style={{ fontSize: 14, fontWeight: 'bold' }}
          >
            {order_qty}
          </Text>
        </View>

        {/* Checkout label */}
        <View className="flex-1 items-center justify-center">
          {loading ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : (
            <Text
              className="text-white text-lg"
              style={{ fontFamily: 'outfit-medium' }}
            >
              {title}
            </Text>
          )}
        </View>

        {/* Order total */}
        <View
          className="bg-white px-3 py-2 items-center justify-center"
          style={{ borderRadius: SIZES.radius }}
        >
          <Text
            className="text-primary"
            style={{ fontSize: 13, fontWeight: 'bold' }}
          >
            K{order_total}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default GotoCheckoutBtn;
