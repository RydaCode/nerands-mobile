import { useResponsive } from '@/hook/useResponsive';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSelector } from 'react-redux';
import { Carticons } from '../../constants/icons';

const category_items = [
  {
    category_id: '1',
    category_image: Carticons.stores,
    category_text: 'Stores',
    link: '../(routes)/stores-menu-items/',
  },
  {
    category_id: '2',
    category_image: Carticons.groceries,
    category_text: 'Custom Order',
    link: '../(routes)/custom-order-menu-items/',
  },
  {
    category_id: '3',
    category_image: Carticons.veg,
    category_text: 'Local Market',
    link: '../(routes)/local-market/',
  },
  {
    category_id: '4',
    category_image: Carticons.parcels,
    category_text: 'Parcels',
    link: '../(routes)/parcels-menu-items/',
  },
  {
    category_id: '5',
    category_image: Carticons.rea_estate,
    category_text: 'Real Estate',
    link: '../(routes)/real-estate/',
  },
  {
    category_id: '6',
    category_image: Carticons.hotels,
    category_text: 'Hotels & Lodges',
    link: '../(routes)/hotels-menu-items/',
  },
  {
    category_id: '7',
    category_image: Carticons.buses,
    category_text: 'Buses',
    link: '../(routes)/buses/',
  },
];

const Categories = () => {
  const { user_id, first_name } = useSelector((state) => state.auth);
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const getTimeOfDay = () => {
    const hour = new Date().getHours();

    if (hour < 12) return 'morning';
    if (hour < 18) return 'afternoon';
    return 'evening';
  };

  const [timeOfDay, setTimeOfDay] = useState(getTimeOfDay());

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeOfDay(getTimeOfDay());
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  const getPersonalizedGreeting = () => {
    const name = first_name || 'Guest';

    switch (timeOfDay) {
      case 'morning':
        return {
          text: `Good morning, ${name}`,
          sub: 'What are you looking for today?',
        };

      case 'afternoon':
        return {
          text: `Good afternoon, ${name}`,
          sub: 'Ready to discover something great nearby?',
        };

      case 'evening':
      default:
        return {
          text: `Good evening, ${name}`,
          sub: "Browse, order, and relax—we'll handle the rest.",
        };
    }
  };

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  const { text, sub } = getPersonalizedGreeting();

  const { isLandscape, isTablet, categoryImageSize } = useResponsive();

  return (
    <View>
      <View className="mt-6">
        <Animated.View className="rounded mb-8">
          <Animated.Text
            style={{ opacity: fadeAnim, fontFamily: 'roboto-medium' }}
            className="text-base text-green1 mb-1"
          >
            {text}
          </Animated.Text>
          <Animated.Text
            style={{ opacity: fadeAnim, fontFamily: 'roboto-medium' }}
            className="text-sm text-slate"
          >
            {sub}
          </Animated.Text>
        </Animated.View>

        <Text className="text-2xl" style={{ fontFamily: 'roboto-medium' }}>
          Explore
        </Text>
        <FlatList
          data={category_items}
          keyExtractor={(item) => item.category_id}
          renderItem={({ item }) => (
            <TouchableOpacity
              className="items-center mt-2 mr-4"
              activeOpacity={0.85}
              onPress={() => router.push(item.link)}
            >
              <View
                style={[
                  categoryImageSize,
                  {
                    borderRadius: 5,
                    shadowColor: '#E52F20',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.16,
                    shadowRadius: 2,
                    elevation: 5,
                  },
                ]}
              >
                <LinearGradient
                  colors={['red', 'purple', 'red']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    flex: 1,
                    padding: 1,
                    borderRadius: 5,
                  }}
                >
                  <View
                    style={{
                      flex: 1,
                      backgroundColor: '#FFFFFF',
                      borderRadius: 5,
                      padding: 1,
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <Image
                      source={item.category_image}
                      resizeMode="contain"
                      className="h-full w-full"
                    />
                  </View>
                </LinearGradient>
              </View>

              <Text
                style={{
                  fontFamily: 'roboto-medium',
                  color: '#263238',
                  marginTop: 7,
                  fontSize: isTablet ? 16 : 13,
                  textAlign: 'center',
                }}
              >
                {item.category_text}
              </Text>
            </TouchableOpacity>
          )}
          horizontal
          showsHorizontalScrollIndicator={false}
        />
      </View>
    </View>
  );
};

export default Categories;
