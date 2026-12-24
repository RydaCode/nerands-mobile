import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';

const CartBtn = () => {
  const router = useRouter();
  const cartItems = useSelector((state) => state.cart.cartItems);
  // Total quantity across food, general and local market carts
  const cartNum = cartItems.reduce(
    (sum, item) => sum + (Number(item.product_qty) || 0),
    0
  );

  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  const cartCount = cartNum > 9 ? '9+' : cartNum;

  if (cartCount < 1) {
    return null;
  }
  return (
    <TouchableOpacity
      className="absolute elevation-sm border border-lavender bg-lavender justify-center items-center rounded-full"
      style={{
        height: 50,
        width: 50,
        right: 8,
        bottom: !isAuthenticated ? 180 : 120,
      }}
      onPress={() => router.push('../../cart/')}
    >
      <View className="relative bg-primary rounded-full h-full border border-lavender p-2 w-full flex-row justify-center items-center elevation-sm">
        <MaterialIcons name="shopping-cart" size={17} color="white" />
        <Text className="text-white">{cartCount}</Text>
      </View>
    </TouchableOpacity>
  );
};

export default CartBtn;
