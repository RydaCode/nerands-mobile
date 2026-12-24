import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import MainHeader from '../../../components/MainHeader';
import CartTabs from './CartTabs';
import FoodCartTab from './FoodCartTab';
import LocalMarketCartTab from './LocalMarketCartTab';
import OtherProductsTab from './OtherProductsTab';

const Index = () => {
  const router = useRouter();

  const { width, height } = useWindowDimensions();

  // Read all products from the unified cart.
  const cartItems = useSelector((state) => state.cart.cartItems);

  // Separate items by category.
  const foodCartItems = useMemo(
    () => cartItems.filter((item) => item.cart_type === 'food'),
    [cartItems]
  );

  const othersCartItems = useMemo(
    () => cartItems.filter((item) => item.cart_type === 'general'),
    [cartItems]
  );

  const localMarketCartItems = useMemo(
    () => cartItems.filter((item) => item.cart_type === 'local_market'),
    [cartItems]
  );

  const [activeTab, setActiveTab] = useState('food');

  // Calculate quantities.
  const totalOtherCartItems = useMemo(
    () =>
      othersCartItems.reduce((sum, item) => sum + (item.product_qty || 0), 0),
    [othersCartItems]
  );

  const totalFoodCartItems = useMemo(
    () => foodCartItems.reduce((sum, item) => sum + (item.product_qty || 0), 0),
    [foodCartItems]
  );

  const totalLocalMarketCartItems = useMemo(
    () =>
      localMarketCartItems.reduce(
        (sum, item) => sum + (item.product_qty || 0),
        0
      ),
    [localMarketCartItems]
  );

  // Only show categories that contain products.
  const tabs = useMemo(
    () =>
      [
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
      ].filter((tab) => tab.count > 0),
    [totalFoodCartItems, totalOtherCartItems, totalLocalMarketCartItems]
  );

  // Keep the active tab valid when cart contents change.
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
