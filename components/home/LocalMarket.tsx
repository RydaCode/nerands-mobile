import { COLORS } from '@/constants/constants';
import { useResponsive } from '@/hook/useResponsive';
import type { RootState } from '@/redux/store/store';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSelector } from 'react-redux';
import useApi from '../../hook/useApi';
import { IMAGE_URI, STORES_IMAGE_URI } from '../../RequestMethods';
import {
  formatText,
  getAvatarColor,
  getFirstLetter,
} from '../../utils/getInitials';
import DistanceSelectionModal from './DistanceSelectionModal';

type LocalMarketProps = {
  refreshKey: number;
};

type LocalMarketProduct = {
  product_id: string;
  business_product_id: string;
  product_name: string;
  business_product_description: string | null;
  product_price: number;
  final_price: number;
  store_name: string;
  store_id: string;
  store_category: string;
  latitude: number;
  longitude: number;
  [key: string]: any;
};

const LocalMarket = ({ refreshKey }: LocalMarketProps) => {
  const router = useRouter();
  const [isApplyingDistance, setIsApplyingDistance] = useState(false);
  const [radiusKm, setRadiusKm] = useState(5);

  const [selectedRadius, setSelectedRadius] = useState(5);

  const [showDistanceModal, setShowDistanceModal] = useState(false);

  const openDistanceModal = () => {
    setSelectedRadius(radiusKm);
    setShowDistanceModal(true);
  };

  const closeDistanceModal = () => {
    setShowDistanceModal(false);
  };

  const applyDistance = () => {
    if (selectedRadius === radiusKm) {
      setShowDistanceModal(false);
      return;
    }

    setRadiusKm(selectedRadius);
    setShowDistanceModal(false);
    setIsApplyingDistance(true);
  };

  const { user_id } = useSelector((state: RootState) => state.auth);
  const { latitude, longitude } = useSelector(
    (state: RootState) => state.location
  );
  // This endpoint can be used to fetched and filter stores by category, open_close
  // const { data, isLoading, error, get, del } = useApi(`/stores/toprated?cat_name=food&limit=10&open_close=true`);
  // const { data, isLa, isLoading, error, get, del } = useApi(`/stores/toprated?cat_name=food&limit=10&user_id=${user_id}`);

  const { wp, aspectHeight, isLandscape, avatarSize } = useResponsive();

  const imageWidth = wp(70);

  const imageHeight = isLandscape
    ? aspectHeight(70, 0.45)
    : aspectHeight(70, 0.5);

  const {
    data: productsData,
    isLoading: isLoadingData,
    error: errorProductData,
    get: getProductData,
  } = useApi() as {
    data: {
      products: LocalMarketProduct[];
    } | null;
    isLoading: boolean;
    error: any;
    get: (url: string) => void;
  };
  const category = 'local_market';

  const previousRadiusRef = useRef(radiusKm);

  useEffect(() => {
    if (latitude == null || longitude == null) return;

    const isDistanceChange = previousRadiusRef.current !== radiusKm;

    previousRadiusRef.current = radiusKm;

    const catParam = category
      ? `&store_category=${encodeURIComponent(category)}`
      : '';

    const userParam = user_id ? `&user_id=${encodeURIComponent(user_id)}` : '';

    const url =
      `/products/nearby-products?user_lat=${encodeURIComponent(latitude)}` +
      `&user_lang=${encodeURIComponent(longitude)}` +
      `&radius=${radiusKm * 1000}` +
      `&page=1&limit=10${catParam}${userParam}`;

    const fetchProducts = async () => {
      if (isDistanceChange) {
        setIsApplyingDistance(true);
      }

      try {
        await getProductData(url);
      } finally {
        if (isDistanceChange) {
          setIsApplyingDistance(false);
        }
      }
    };

    fetchProducts();
  }, [user_id, refreshKey, category, latitude, longitude, radiusKm]);

  const filteredProducts = productsData?.products ?? [];

  return (
    // store_id, store_profileImage, store_name, store_description, store_phone_num, open_close
    // Array.isArray(filteredProducts) &&
    // filteredProducts.length > 0 && (
    <View>
      <View className="flex-row justify-between items-center mb-2 mt-10">
        <Text style={{ fontFamily: 'roboto-medium' }} className="text-2xl">
          Local Markets
        </Text>
        <View className="relative">
          <TouchableOpacity
            onPress={openDistanceModal}
            disabled={isApplyingDistance}
            className="flex-row items-center justify-between border border-gray-200 px-3 py-2 rounded-full"
            style={{
              // backgroundColor: COLORS.grey_bg,
              minWidth: 105,
              opacity: isLoadingData ? 0.7 : 1,
            }}
          >
            {isApplyingDistance ? (
              <View className="flex-row items-center">
                <ActivityIndicator size="small" color={COLORS.primary} />
                <Text
                  className="text-xs ml-2"
                  style={{ color: COLORS.black, fontFamily: 'roboto-medium' }}
                >
                  Applying distance...
                </Text>
              </View>
            ) : (
              <>
                <Ionicons
                  name="location-outline"
                  size={13}
                  color={COLORS.primary}
                />
                <Text
                  className="text-sm text-slate"
                  style={{ fontFamily: 'roboto' }}
                >
                  Products within{' '}
                  {Number(radiusKm) < 1
                    ? `${Math.round(Number(radiusKm) * 1000)} m`
                    : `${Number(radiusKm)} km`}
                </Text>
                <Ionicons
                  name="chevron-down"
                  size={14}
                  color={COLORS.primary}
                  style={{ marginLeft: 2 }}
                />
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.business_product_id}
        renderItem={({ item }) => {
          const parameters = {
            store_id: item.store_id,
            store_profileimage: item.store_profileimage,
            store_coverimage: item.store_coverimage,
            store_name: item.store_name,
            store_description: item.store_description,
            store_phone_num: item.store_phone_num,
            store_latitude: item.latitude,
            store_longitude: item.longitude,
            store_location: item.store_location,
            store_category: item.store_category,
            average_rating: item.average_rating,
            total_ratings: item.review_count,
            favorited: item.favorited,
          };

          return (
            <View>
              <TouchableOpacity
                className="items-center mr-4 rounded-md border border-red"
                style={[
                  { width: imageWidth },
                  {
                    elevation: 0,
                    borderWidth: 1,
                    borderColor: COLORS.grey_bg,
                    backgroundColor: '#fff',
                  },
                ]}
                onPress={() =>
                  router.push({
                    pathname: '../(routes)/local-market-store-details/',
                    params: parameters,
                  })
                }
              >
                <View
                  className="relative w-full"
                  style={{
                    height: imageHeight,
                    backgroundColor: item.primary_image?.image_url
                      ? 'white'
                      : getAvatarColor(item?.business_product_id),
                    borderTopLeftRadius: 5,
                    borderTopRightRadius: 5,
                  }}
                >
                  <Image
                    style={{
                      width: '100%',
                      height: '100%',
                      borderTopLeftRadius: 5,
                      borderTopRightRadius: 5,
                    }}
                    source={{
                      uri: `${IMAGE_URI}${item.primary_image?.image_url}`,
                    }}
                    contentFit="cover"
                    transition={200}
                  />
                  {item.is_closed && (
                    <View className="absolute w-full h-full bg-black opacity-70 rounded-[3px] flex-row justify-center items-center z-50">
                      <MaterialCommunityIcons
                        name="lock"
                        size={16}
                        style={{ color: COLORS.white, opacity: 0.5 }}
                      />
                      <Text
                        style={{ fontFamily: 'roboto' }}
                        className="text-sm text-white"
                      >
                        Closed
                      </Text>
                    </View>
                  )}

                  <View
                    style={{ bottom: 6 }}
                    className="absolute right-2 bg-transparentBlack rounded-sm py-1 px-2 justify-center items-center"
                  >
                    <View className="flex-row justify-center items-center">
                      <Ionicons name="star" size={12} color={COLORS.black} />
                      <Text className="text-sm text-white">
                        {item.average_rating}
                      </Text>
                      <Text className="text-sm ml-1 text-white">
                        ({item.total_ratings || 0})
                      </Text>
                    </View>
                  </View>
                </View>
                <View className="w-full">
                  <View className="flex-row justify-end mx-1 mt-2">
                    <View className="w-full">
                      <Text
                        className="text-base"
                        numberOfLines={1}
                        style={{ fontFamily: 'roboto-medium' }}
                      >
                        {item.product_name}
                      </Text>
                      <Text
                        className="text-base text-primary"
                        numberOfLines={1}
                        style={{ fontFamily: 'roboto-medium' }}
                      >
                        K{item.final_price}
                      </Text>
                    </View>
                  </View>

                  <View className="w-full flex-row justify-between px-1 items-center mt-3">
                    <View
                      className="flex-row between px-1 items-center"
                      style={{ width: '60%' }}
                    >
                      <View className="flex-row items-center">
                        <Ionicons
                          name="location-outline"
                          color={COLORS.green1}
                          size={12}
                        />
                        <Text
                          className="text-slate text-sm"
                          numberOfLines={1}
                          style={{ fontFamily: 'roboto' }}
                        >
                          {item.store_location}
                        </Text>
                      </View>
                      <View className="h-[5px] w-[5px] bg-slate rounded-full self-center justify-center mx-1" />
                      <View className="flex-row justify-center items-center self-center mr-1">
                        <Ionicons
                          name="location-outline"
                          color={COLORS.primary}
                          size={11}
                        />
                        <Text
                          className="text-sm text-slate"
                          numberOfLines={1}
                          style={{ fontFamily: 'roboto' }}
                        >
                          {Number(item.store_distance) < 1000
                            ? `${Math.round(Number(item.store_distance))} m`
                            : `${(Number(item.store_distance) / 1000).toFixed(1)} km`}
                        </Text>
                      </View>
                    </View>

                    <TouchableOpacity
                      style={{
                        width: wp(20),
                        height: aspectHeight(20, 0.45),
                      }}
                      className="
                            bg-primary
                            rounded
                            justify-center
                            items-center
                            elevation-sm
                            border
                            border-lavender
                        "
                      onPress={() =>
                        router.push({
                          pathname: '../(routes)/local-market-store-details/',
                          params: parameters,
                        })
                      }
                    >
                      <Text
                        className="text-white text-sm"
                        style={{ fontFamily: 'ubuntu-medium' }}
                      >
                        Visit
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
                <View></View>
                <View className="absolute left-2 top-2 bg-transparentBlack rounded-sm py-1 px-2 justify-center items-center">
                  <Text className="text-sm text-white">
                    {formatText(item?.business_product_category?.name)}
                  </Text>
                </View>
                <TouchableOpacity className="absolute right-2 top-2 bg-[#DFF6E6] rounded-full h-[30px] w-[30px] justify-center items-center">
                  <MaterialCommunityIcons
                    name={
                      !item.favorited ? 'cards-heart-outline' : 'cards-heart'
                    }
                    size={20}
                    color={COLORS.primary}
                  />
                </TouchableOpacity>

                <View
                  style={{
                    width: avatarSize,
                    height: avatarSize,
                    bottom: 85,
                  }}
                  className="
                        absolute
                        left-2
                        border-2
                        border-white
                        rounded-full
                        justify-center
                        items-center
                    "
                >
                  <View
                    style={{
                      zIndex: 1100,
                      backgroundColor: getAvatarColor(item?.store_id),
                    }}
                    className="relative w-full h-full rounded-full justify-center items-center"
                  >
                    {!item.store_profileimage ? (
                      <Text
                        className="text-white text-2xl"
                        style={{ fontFamily: 'roboto-medium' }}
                      >
                        {getFirstLetter(item?.store_name)}
                      </Text>
                    ) : (
                      <Image
                        style={{
                          width: '100%',
                          height: '100%',
                          borderRadius: 999,
                        }}
                        source={{
                          uri: `${STORES_IMAGE_URI}${item.store_profileimage}`,
                        }}
                        contentFit="cover"
                        transition={200}
                      />
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            </View>
          );
        }}
        horizontal
        showsHorizontalScrollIndicator={false}
      />

      <DistanceSelectionModal
        visible={showDistanceModal}
        selectedRadius={selectedRadius}
        onSelect={setSelectedRadius}
        onApply={applyDistance}
        onClose={closeDistanceModal}
      />
    </View>
  );
  // );
};

export default LocalMarket;
