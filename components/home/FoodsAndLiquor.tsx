import { COLORS } from '@/constants/constants';
import { useResponsive } from '@/hook/useResponsive';
import { RootState } from '@/redux/store/store';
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
import { Carticons } from '../../constants/icons';
import useApi from '../../hook/useApi';
import { STORES_IMAGE_URI } from '../../RequestMethods';
import { calculateDistance } from '../../utils/getDistance';
import {
  formatText,
  getAvatarColor,
  getFirstLetter,
} from '../../utils/getInitials';
import DistanceSelectionModal from './DistanceSelectionModal';

type FoodsAndLiquorProps = {
  refreshKey: number;
};

const FoodsAndLiquor = ({ refreshKey }: FoodsAndLiquorProps) => {
  const router = useRouter();

  const { user_id } = useSelector((state: RootState) => state.auth);

  const { latitude, longitude } = useSelector(
    (state: RootState) => state.location
  );

  const { wp, aspectHeight, isLandscape, avatarSize } = useResponsive();

  const imageWidth = wp(70);

  const imageHeight = isLandscape
    ? aspectHeight(70, 0.45)
    : aspectHeight(70, 0.55);

  type Store = {
    store_id: string;
    store_profileimage: string | null;
    store_coverimage: string | null;
    store_name: string;
    store_description: string | null;
    store_phone_num: string | null;
    open_close: boolean;
    latitude: number;
    longitude: number;
    store_location: string;
    store_category: string;
    average_rating: number;
    review_count: number;
    favorited: boolean;
    is_closed: boolean;
    open_time: string | null;
    closing_time: string | null;
    close_time: string | null;
  };

  type NearbyStoresResponse = {
    success: boolean;
    stores: Store[];
  };

  const { data, isLoading, error, get } = useApi() as {
    data: NearbyStoresResponse | null;
    isLoading: boolean;
    error: any;
    get: (url: string) => Promise<any>;
  };

  const category = 'food';

  // Distance selection
  const [radiusKm, setRadiusKm] = useState(5);
  const [selectedRadius, setSelectedRadius] = useState(5);
  const [showDistanceModal, setShowDistanceModal] = useState(false);
  const [isApplyingDistance, setIsApplyingDistance] = useState(false);

  const previousRadiusRef = useRef(5);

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
    setIsApplyingDistance(true);
    setShowDistanceModal(false);
  };

  useEffect(() => {
    if (latitude == null || longitude == null) return;

    const isDistanceChange = previousRadiusRef.current !== radiusKm;
    previousRadiusRef.current = radiusKm;

    const catParam = category
      ? `&cat_name=${encodeURIComponent(category)}`
      : '';

    const userParam = user_id ? `&user_id=${encodeURIComponent(user_id)}` : '';

    const url =
      `/stores/nearby-stores?user_lat=${encodeURIComponent(latitude)}` +
      `&user_lang=${encodeURIComponent(longitude)}` +
      `&page=1&limit=10` +
      `&radius=${radiusKm * 1000}` +
      `${catParam}${userParam}`;

    const fetchStores = async () => {
      try {
        await get(url);
      } finally {
        if (isDistanceChange) {
          setIsApplyingDistance(false);
        }
      }
    };

    fetchStores();
  }, [user_id, refreshKey, category, latitude, longitude, radiusKm]);

  const storesList: Store[] = data?.stores ?? [];

  const pointA = { latitude, longitude };

  const formatRadius = (radius: number): string =>
    Number(radius) < 1
      ? `${Math.round(Number(radius) * 1000)} m`
      : `${Number(radius)} km`;

  return (
    <View>
      <View className="mb-2 mt-10 flex-row justify-between items-center">
        <View>
          <Text style={{ fontFamily: 'roboto-medium' }} className="text-2xl">
            Food & Liquor
          </Text>
        </View>

        <TouchableOpacity
          onPress={openDistanceModal}
          disabled={isApplyingDistance}
          className="flex-row items-center border border-gray-200 rounded-full px-3 py-2"
        >
          {isApplyingDistance ? (
            <>
              <ActivityIndicator size="small" color={COLORS.primary} />
              <Text className="ml-2 text-xs text-slate">
                Applying distance...
              </Text>
            </>
          ) : (
            <>
              <Ionicons
                name="location-outline"
                size={13}
                color={COLORS.primary}
              />
              <Text className="text-sm text-slate">
                Stores within {formatRadius(radiusKm)}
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

      <FlatList
        data={storesList}
        keyExtractor={(item) => item.store_id}
        renderItem={({ item }) => (
          <View>
            <TouchableOpacity
              className="items-center mr-4 rounded-md border"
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
                  pathname: '../(routes)/home-single-store/',
                  params: {
                    store_id: item.store_id,
                    store_profileimage: item.store_profileimage,
                    store_coverimage: item.store_coverimage,
                    store_name: item.store_name,
                    store_description: item.store_description,
                    store_phone_num: item.store_phone_num,
                    open_close: String(item.open_close),
                    store_latitude: item.latitude,
                    store_longitude: item.longitude,
                    store_location: item.store_location,
                    store_category: item.store_category,
                    average_rating: item.average_rating,
                    total_ratings: item.review_count,
                    favorited: String(item.favorited),
                    open_time: item.open_time,
                    closing_time: item.closing_time,
                  },
                })
              }
            >
              <View
                className="rounded-md relative w-full"
                style={{ height: imageHeight }}
              >
                <Image
                  style={{
                    width: '100%',
                    height: '100%',
                    borderTopLeftRadius: 5,
                    borderTopRightRadius: 5,
                  }}
                  source={
                    item.store_coverimage
                      ? { uri: `${STORES_IMAGE_URI}${item.store_coverimage}` }
                      : Carticons.placeholder
                  }
                  placeholder={Carticons.placeholder}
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
              </View>

              <View className="w-full">
                <View className="flex-row justify-end">
                  <View style={{ width: '67%' }}>
                    <Text
                      className="text-base"
                      numberOfLines={1}
                      style={{ fontFamily: 'roboto-medium' }}
                    >
                      {item.store_name}
                    </Text>
                  </View>
                </View>

                <View className="w-full flex-row px-1 items-center">
                  <View
                    className="flex-row items-center"
                    style={{ maxWidth: '65%' }}
                  >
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

                  <View
                    className="flex-row justify-center items-center self-center mr-1"
                    style={{ width: '25%' }}
                  >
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
                      {calculateDistance(pointA, {
                        latitude: item.latitude,
                        longitude: item.longitude,
                      })}
                    </Text>
                  </View>
                </View>

                <View
                  className="flex-row items-center mb-1 ml-2"
                  style={{ marginTop: 10 }}
                >
                  <View className="flex-row justify-center items-center">
                    <Ionicons name="star" size={12} color={COLORS.primary} />
                    <Text className="text-sm">{item.average_rating}</Text>
                    <Text className="text-sm ml-1 text-slate">
                      ({item.review_count})
                    </Text>
                  </View>
                </View>
              </View>

              <View className="absolute left-2 top-2 bg-white rounded-sm py-1 px-2 justify-center items-center">
                <Text className="text-sm text-green1">
                  {formatText(item.store_category)}
                </Text>
              </View>

              <TouchableOpacity className="absolute right-2 top-2 bg-[#DFF6E6] rounded-full h-[30px] w-[30px] justify-center items-center">
                <MaterialCommunityIcons
                  name={!item.favorited ? 'cards-heart-outline' : 'cards-heart'}
                  size={20}
                  color={COLORS.primary}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={{ width: wp(20), height: aspectHeight(20, 0.45) }}
                className="absolute bottom-0.5 right-0.5 bg-primary rounded justify-center items-center elevation-sm border border-lavender"
                onPress={() =>
                  router.push({
                    pathname: '../(routes)/home-single-store/',
                    params: {
                      store_id: item.store_id,
                      store_profileimage: item.store_profileimage,
                      store_coverimage: item.store_coverimage,
                      store_name: item.store_name,
                      store_description: item.store_description,
                      store_phone_num: item.store_phone_num,
                      open_close: String(item.open_close),
                      store_latitude: item.latitude,
                      store_longitude: item.longitude,
                      store_location: item.store_location,
                      store_category: item.store_category,
                      average_rating: item.average_rating,
                      total_ratings: item.review_count,
                      favorited: String(item.favorited),
                      open_time: item.open_time,
                      close_time: item.close_time,
                    },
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

              <View
                style={{ width: avatarSize, height: avatarSize }}
                className="absolute left-2 bottom-[47px] border-2 border-white rounded-full justify-center items-center"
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
        )}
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
};

export default FoodsAndLiquor;
