import {
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MainHeader from '../../../components/MainHeader';
// import CartData from '../../../components/cart/CartData'
// import OrderBtn from '../../../components/cart/OrderBtn'
import { useRouter } from 'expo-router';
// import { SIZES } from '../../../constants/constants'
// import { clearCart } from '../../../redux/slices/CartSlice';
import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
// import useSend from '../../../hook/useSend'
import { Ionicons } from '@expo/vector-icons';
import CartTabs from './CartTabs';
import FoodCartTab from './FoodCartTab';
import LocalMarketCartTab from './LocalMarketCartTab';
import OtherProductsTab from './OtherProductsTab';

const Index = () => {
  const {
    latitude,
    longitude,
    displayCurrentLocation,
    locationServicesEnabled,
  } = useSelector((state) => state.location);
  const router = useRouter();

  // Get the window dimensions for responsiveness
  const { width, height } = useWindowDimensions();
  const cartItems = useSelector((state) => state.cart.cartItems);
  const othersCartItems = useSelector(
    (state) => state.otherscart.othersCartItems
  );
  const localMarketCartItems = useSelector(
    (state) => state.localmarketcart.localMarketCartItems
  );
  const [activeTab, setActiveTab] = useState('food');

  const totalOtherCartItems = useMemo(() => {
    return othersCartItems.reduce(
      (sum, item) => sum + (item.product_qty || 0),
      0
    );
  }, [othersCartItems]);

  const totalFoodCartItems = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + (item.product_qty || 0), 0);
  }, [cartItems]);

  const totalLocalMarketCartItems = useMemo(() => {
    return localMarketCartItems.reduce(
      (sum, item) => sum + (item.product_qty || 0),
      0
    );
  }, [localMarketCartItems]);

  useEffect(() => {
    if (tabs.length === 0) {
      setActiveTab(null);
      return;
    }

    const activeTabExists = tabs.some((tab) => tab.id === activeTab);

    if (!activeTabExists) {
      setActiveTab(tabs[0].id);
    }
  }, [tabs, activeTab]);

  const tabs = useMemo(() => {
    return [
      {
        id: 'food',
        title: 'Food Cart',
        count: totalFoodCartItems,
      },
      {
        id: 'general',
        title: 'General Cart',
        count: totalOtherCartItems,
      },
      {
        id: 'local',
        title: 'Local Market Cart',
        count: totalLocalMarketCartItems,
      },
    ].filter((tab) => tab.count > 0);
  }, [totalFoodCartItems, totalOtherCartItems, totalLocalMarketCartItems]);

  const DisplayTabContent = useMemo(() => {
    if (!activeTab) return null;

    switch (activeTab) {
      case 'food':
        return <FoodCartTab category="Food Cart" />;

      case 'local':
        return <LocalMarketCartTab category="Local Market Cart" />;

      case 'general':
        return <OtherProductsTab category="General Cart" />;

      default:
        return null;
    }
  }, [activeTab]);

  return (
    <SafeAreaView className="flex-1 bg-white px-2">
      <View className="w-full mb-4">
        <MainHeader
          fontFamily="ubuntu-medium"
          textStyles="text-2xl"
          header_name="Cart"
        />
      </View>

      {tabs.length > 0 ? (
        <>
          <View className="mb-2">
            <CartTabs
              tabs={tabs}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
            />
          </View>

          {DisplayTabContent}
        </>
      ) : (
        <View className="flex-1 items-center justify-center">
          <Ionicons name="cart-outline" size={65} color="#E52F20" />

          <Text className="text-gray-500 text-lg font-medium">
            Your cart is empty
          </Text>

          <Text className="text-gray-400 text-sm mt-2 text-center">
            Add some items to your cart and they will appear here.
          </Text>

          <View className="w-full justify-center items-center">
            <TouchableOpacity
              className="bg-primary mt-4 justify-center items-center elevation-sm border border-white rounded py-3"
              style={{ width: '70%' }}
              onPress={() => router.push('../(tabs)/')}
            >
              <Text
                className="text-lg text-white"
                style={{ fontFamily: 'roboto-medium' }}
              >
                Go shopping
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

export default Index;
