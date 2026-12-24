import { FontAwesome, FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  SectionList,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import BouncyCheckbox from 'react-native-bouncy-checkbox';
import { useDispatch, useSelector } from 'react-redux';

import LogingBtn from '../../../components/cart/LogingBtn';
import OthersCartData from '../../../components/cart/OthersCartData';
import DeliveryOptions from '../../../components/DeliveryOptions';
import EmptyState from '../../../components/EmptyState';

import { COLORS, SIZES } from '../../../constants/constants';
import useApi from '../../../hook/useApi';
import { clearOthersCart } from '../../../redux/store/slices/CartSlice';
import { USER_IMAGE_URI } from '../../../RequestMethods';
import { toast } from '../../../utils/toast';

import OrderBtn from '@/components/cart/OrderBtn';
import DeliveryZones from './DeliveryZones';
import GetAvailableRunners from './GetAvailableRunners';

// --------------------------------------------------
// TYPES AND HELPERS
// --------------------------------------------------

type SelectedShippingMode = 'foot' | 'bike' | 'motor-bike' | 'motor-car';

const SHIPPING_MODE_MAP: Record<SelectedShippingMode, string> = {
  foot: 'foot',
  bike: 'bike',
  'motor-bike': 'motor_bike',
  'motor-car': 'motor_car',
};

type CartSection = {
  store_id: string;
  store_name: string;
  data: any[];
  total: number;
  itemCount: number;
};

interface RunnerLocation {
  location_latitude: number | string;
  location_longitude: number | string;
}

const normalizeShippingMode = (
  mode: string | null | undefined
): string | null => {
  if (!mode) return null;

  const normalized = mode.trim().toLowerCase().replace(/_/g, '-');

  if (
    normalized === 'foot' ||
    normalized === 'bike' ||
    normalized === 'motor-bike' ||
    normalized === 'motor-car'
  ) {
    return SHIPPING_MODE_MAP[normalized];
  }

  return null;
};

const normalizeSelectedVariants = (variants: any) => {
  if (!variants) return undefined;

  const groups = Array.isArray(variants) ? variants : Object.values(variants);

  const normalized = groups
    .filter(
      (group: any) =>
        group?.group_id &&
        Array.isArray(group.options) &&
        group.options.length > 0
    )
    .map((group: any) => ({
      variant_group_id: group.group_id,
      option_ids: group.options
        .map((option: any) => option.option_id ?? option.id)
        .filter(
          (id: unknown): id is string => typeof id === 'string' && id.length > 0
        ),
    }))
    .filter((group) => group.option_ids.length > 0);

  return normalized.length > 0 ? normalized : undefined;
};

// --------------------------------------------------
// COMPONENT
// --------------------------------------------------

const OtherProductsTab = () => {
  const { phone_num, province } = useSelector((state: any) => state.auth);

  const { latitude, longitude } = useSelector((state: any) => state.location);

  const isAuthenticated = useSelector(
    (state: any) => state.auth.isAuthenticated
  );

  const router = useRouter();
  const dispatch = useDispatch();

  const [runnerdetails, setRunnerDetails] = useState<any>(null);
  const [selectedRunnerId, setSelectedRunnerId] = useState<string | null>(null);
  const [runnerFeeValue, setRunnerFeeValue] = useState(0);

  const [selectedDelivery, setSelectedDelivery] = useState<any>(null);
  const [availableRunners, setAvailableRunners] = useState(false);

  const [showZones, setShowZones] = useState(false);
  const [selectedZone, setSelectedZone] = useState<any>(null);

  // Screen dimensions
  const { width, height } = Dimensions.get('window');
  const buttonWidth = width * 0.4;

  // Cart
  const allCartItems = useSelector((state: any) => state.cart.cartItems);

  const othersCartItems = useMemo(
    () => allCartItems.filter((item: any) => item.cart_type === 'general'),
    [allCartItems]
  );

  // --------------------------------------------------
  // LOGIN
  // --------------------------------------------------

  const handleLogin = () => {
    router.push('/(auth)/login');
  };

  // --------------------------------------------------
  // RUNNER SEARCH
  // --------------------------------------------------

  const runnerUrl = useMemo(() => {
    return `/runner/search?latitude=${latitude}&longitude=${longitude}`;
  }, [latitude, longitude]);

  const { data: searchrunner, get: getRunner } = useApi(runnerUrl);

  const storeIds = useMemo(
    () => [...new Set(othersCartItems.map((item: any) => item.store_id))],
    [othersCartItems]
  );

  // --------------------------------------------------
  // RUNNER FEE
  // --------------------------------------------------

  const runnerFeeUrl = useMemo(() => {
    if (
      !selectedRunnerId ||
      storeIds.length === 0 ||
      latitude == null ||
      longitude == null
    ) {
      return null;
    }

    const params = new URLSearchParams({
      runner_id: String(selectedRunnerId),
      stores: JSON.stringify(storeIds),
      latitude: String(latitude),
      longitude: String(longitude),
    });

    return `/runner/runner_fee?${params.toString()}`;
  }, [selectedRunnerId, storeIds, latitude, longitude]);

  useEffect(() => {
    getRunner();
  }, []);

  const { get } = useApi();

  useEffect(() => {
    let cancelled = false;

    setRunnerFeeValue(0);

    const fetchRunnerFee = async () => {
      if (!runnerFeeUrl || !runnerdetails?.runner_active) {
        return;
      }

      try {
        const response = await get(runnerFeeUrl);

        if (cancelled) return;

        if (response?.success && response?.data?.success) {
          setRunnerFeeValue(Number(response.data.data.runnerFee) || 0);
        } else {
          setRunnerFeeValue(0);

          console.log('RUNNER FEE FAILED:', response?.data?.message);
        }
      } catch (error) {
        if (!cancelled) {
          console.error('RUNNER FEE ERROR:', error);
          setRunnerFeeValue(0);
        }
      }
    };

    fetchRunnerFee();

    return () => {
      cancelled = true;
    };
  }, [runnerFeeUrl, runnerdetails?.runner_active, get]);

  // --------------------------------------------------
  // DELIVERY ORIGIN
  // --------------------------------------------------

  const origin = useMemo(() => {
    const runners = searchrunner as RunnerLocation[] | null;

    if (!runners || runners.length === 0) {
      return null;
    }

    const lat = Number(runners[0].location_latitude);
    const lng = Number(runners[0].location_longitude);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return null;
    }

    return {
      latitude: lat,
      longitude: lng,
    };
  }, [searchrunner]);

  // --------------------------------------------------
  // CART TOTALS
  // --------------------------------------------------

  const totalZMK = useMemo(() => {
    const total = othersCartItems.reduce(
      (sum: number, item: any) => sum + Number(item.total_price || 0),
      0
    );

    return Number(total.toFixed(2));
  }, [othersCartItems]);

  // --------------------------------------------------
  // GROUP CART ITEMS BY STORE
  // --------------------------------------------------

  const groupedByStore = useMemo(() => {
    return othersCartItems.reduce((acc: any, item: any) => {
      const storeId = item.store_id;

      if (!acc[storeId]) {
        acc[storeId] = {
          store_id: storeId,
          items: [],
        };
      }

      acc[storeId].items.push(item);

      return acc;
    }, {});
  }, [othersCartItems]);

  const storesArray = useMemo(
    () => Object.values(groupedByStore) as any[],
    [groupedByStore]
  );

  const storeCount = storesArray.length;

  // --------------------------------------------------
  // CLEAR RUNNER WHEN ONLY ONE STORE REMAINS
  // --------------------------------------------------

  const clearRunner = useCallback(() => {
    setRunnerDetails(null);
    setSelectedRunnerId(null);
    setRunnerFeeValue(0);
  }, []);

  useEffect(() => {
    if (storeCount < 2 && runnerdetails?.runner_active) {
      clearRunner();
    }
  }, [storeCount, runnerdetails?.runner_active, clearRunner]);

  // --------------------------------------------------
  // GRAND TOTAL FOR DISPLAY
  // --------------------------------------------------

  const grandTotal = useMemo(() => {
    const deliveryFee = Number(selectedDelivery?.fee || 0);

    return (
      totalZMK +
      deliveryFee +
      (runnerdetails?.runner_active ? runnerFeeValue : 0)
    );
  }, [
    totalZMK,
    selectedDelivery,
    runnerdetails?.runner_active,
    runnerFeeValue,
  ]);

  // --------------------------------------------------
  // NEW ORDER PAYLOAD
  // --------------------------------------------------

  const orderData = useMemo(() => {
    if (!othersCartItems.length) return null;

    const shippingMode =
      province === 'Lusaka'
        ? normalizeShippingMode(selectedDelivery?.mode)
        : null;

    return {
      user_latitude: latitude ?? 0,
      user_longitude: longitude ?? 0,

      order_type: 'General',
      type: 'order',

      runner_data: runnerdetails?.runner_active
        ? {
            runner_id: selectedRunnerId,
            runner_active: true,
          }
        : null,

      stores: storesArray.map((store: any) => ({
        store_id: store.store_id,

        shipping_mode: storeCount === 1 ? shippingMode : null,

        items: store.items.map((item: any) => {
          const selectedVariants = normalizeSelectedVariants(
            item.selected_variants
          );

          return {
            product_id: item.product_id,
            quantity: item.product_qty,

            ...(selectedVariants && {
              selected_variants: selectedVariants,
            }),
          };
        }),
      })),
    };
  }, [
    othersCartItems,
    latitude,
    longitude,
    province,
    selectedDelivery,
    runnerdetails,
    selectedRunnerId,
    storesArray,
  ]);

  // --------------------------------------------------
  // ORDER API
  // --------------------------------------------------

  const {
    data,
    isLoading,
    error,
    post: orderProduct,
  } = useApi('/orders/make_order');
  // --------------------------------------------------
  // PLACE ORDER
  // --------------------------------------------------

  const handlePlaceOrder = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to continue');
      return;
    }

    if (othersCartItems.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    if (province !== 'Lusaka' && !selectedZone) {
      toast.error('Select delivery city & parcel size');
      return;
    }

    if (province === 'Lusaka' && !selectedDelivery) {
      toast.error('Select delivery mode');
      return;
    }

    if (
      province === 'Lusaka' &&
      !normalizeShippingMode(selectedDelivery?.mode)
    ) {
      toast.error('Invalid delivery mode selected');
      return;
    }

    if (!orderData) {
      toast.error('Order not ready');
      return;
    }

    try {
      const response = await orderProduct(orderData);

      if (!response?.data?.success) {
        toast.error(response?.data?.message || 'Order Failed');
        return;
      }

      toast.success('Order Successful');

      dispatch(clearOthersCart());
      router.back();
    } catch (err: any) {
      console.log('ORDER ERROR:', err);

      toast.error(
        err?.response?.data?.message || err?.message || 'Failed to place order'
      );
    }
  };

  // --------------------------------------------------
  // CLEAR CART
  // --------------------------------------------------

  const handleClearCart = () => {
    dispatch(clearOthersCart());
  };

  // --------------------------------------------------
  // SECTION LIST
  // --------------------------------------------------

  const sections = useMemo<CartSection[]>(() => {
    return Object.values(
      othersCartItems.reduce((acc: Record<string, CartSection>, item: any) => {
        if (!acc[item.store_id]) {
          acc[item.store_id] = {
            store_id: item.store_id,
            store_name: item.store_name,
            data: [],
            total: 0,
            itemCount: 0,
          };
        }

        acc[item.store_id].data.push(item);
        acc[item.store_id].total += Number(item.total_price || 0);
        acc[item.store_id].itemCount += Number(item.product_qty || 0);

        return acc;
      }, {})
    );
  }, [othersCartItems]);

  const renderItem = useCallback(
    ({ item }: any) => <OthersCartData item={item} />,
    []
  );

  // --------------------------------------------------
  // RUNNER MODAL
  // --------------------------------------------------

  const closeModal = () => {
    setAvailableRunners(false);
  };

  // --------------------------------------------------
  // TOTAL ITEMS
  // --------------------------------------------------

  const totalItems = othersCartItems.reduce(
    (sum: number, item: any) => sum + (item.product_qty || 0),
    0
  );

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <View className="flex-1 h-full justify-center items-center relative">
      {availableRunners && (
        <GetAvailableRunners
          closeModal={closeModal}
          setAvailableRunners={setAvailableRunners}
          setRunnerDetails={setRunnerDetails}
          selectedRunnerId={selectedRunnerId}
          setSelectedRunnerId={setSelectedRunnerId}
          user_phone_num={phone_num}
          clearRunner={clearRunner}
        />
      )}

      {isLoading && (
        <View className="absolute flex-1 h-full w-full bg-white justify-center items-center">
          <View
            className="bg-grey_bg py-6 rounded border border-white elevation-sm justify-center items-center"
            style={{ zIndex: 999, width: '90%' }}
          >
            <ActivityIndicator size={40} color={COLORS.primary} />

            <Text
              className="text-base text-slate"
              style={{ fontFamily: 'roboto-medium' }}
            >
              Placing order, please wait...
            </Text>
          </View>
        </View>
      )}

      <SectionList
        sections={sections}
        keyExtractor={(item: any) => item.cart_id}
        renderSectionHeader={({ section }: any) => (
          <View className="flex-row bg-gray-100 p-1 mb-1 justify-between items-center">
            <Text className="text-lg" style={{ fontFamily: 'roboto-bold' }}>
              {section.store_name}
            </Text>

            <Text className="text-sm text-slate">
              {section.itemCount} item
              {section.itemCount !== 1 ? 's' : ''}
            </Text>
          </View>
        )}
        renderItem={renderItem}
        renderSectionFooter={({ section }: any) => (
          <View className="flex-row justify-end mb-8" style={{ marginTop: -8 }}>
            <View
              className="bg-grey_bg rounded py-1 justify-center items-center"
              style={{ width: buttonWidth }}
            >
              <Text
                className="text-lg text-primary"
                style={{ fontFamily: 'ubuntu-medium' }}
              >
                Total: K{section.total.toLocaleString()}
              </Text>
            </View>
          </View>
        )}
        ListHeaderComponent={
          othersCartItems.length > 0 ? (
            <View>
              <View className="w-full mt-4 mb-8 items-center justify-start bg-gray-100 rounded p-2">
                <Text
                  className="text-black text-base"
                  style={{
                    fontFamily: 'roboto-medium',
                    textAlign: 'justify',
                  }}
                >
                  You have {othersCartItems.length} item
                  {othersCartItems.length !== 1 ? 's' : ''} from {storeCount}{' '}
                  {storeCount > 1 ? 'different' : ''} store
                  {storeCount !== 1 ? 's' : ''} in your general cart.
                </Text>
              </View>

              <View className="flex-row w-full justify-end items-center mb-4">
                <TouchableOpacity
                  onPress={handleClearCart}
                  className="p-1 justify-center flex-row items-center elevation-sm border border-white rounded bg-red"
                >
                  <FontAwesome5 name="trash" color="white" size={13} />

                  <Text className="text-white ml-1">Remove all</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : null
        }
        ListFooterComponent={
          othersCartItems.length > 0 ? (
            <>
              {storeCount > 1 && (
                <View>
                  {runnerdetails?.runner_active !== true && (
                    <View className="bg-navBtnBgHome rounded px-2 py-1">
                      <View className="flex-row items-center">
                        <Text
                          className="text-red text-base"
                          style={{ fontFamily: 'roboto-medium' }}
                        >
                          Attention*
                        </Text>
                      </View>

                      <Text
                        className="text-slate text-sm"
                        style={{
                          fontFamily: 'roboto-medium',
                          textAlign: 'justify',
                        }}
                      >
                        <Text className="text-green1">
                          Multiple stores detected.
                        </Text>{' '}
                        A runner can collect all items and deliver them together
                        in one trip, saving time and delivery cost.
                      </Text>
                    </View>
                  )}

                  <View
                    className="border p-2 my-8 flex-row justify-between items-center rounded border-lavender relative"
                    style={{
                      backgroundColor: runnerdetails?.runner_active
                        ? COLORS.grey_bg
                        : COLORS.white,
                    }}
                  >
                    {runnerdetails?.runner_active && (
                      <View className="flex-row justify-start items-center">
                        <View
                          className="border border-lavender rounded-full justify-center items-center"
                          style={{ width: 40, height: 40 }}
                        >
                          {runnerdetails?.profile_image === null ? (
                            <FontAwesome
                              name="user"
                              size={30}
                              color={COLORS.slate}
                            />
                          ) : (
                            <Image
                              source={{
                                uri: `${USER_IMAGE_URI}${runnerdetails?.profile_image}`,
                              }}
                              style={{
                                height: '100%',
                                width: '100%',
                              }}
                              className="rounded-full border-2 border-white"
                            />
                          )}
                        </View>

                        <Text
                          style={{ fontFamily: 'roboto-medium' }}
                          className="text-sm text-black ml-1"
                        >
                          {runnerdetails?.first_name} {runnerdetails?.last_name}
                        </Text>
                      </View>
                    )}

                    <View className="mb-5" style={{ marginTop: 20 }}>
                      <BouncyCheckbox
                        disableBuiltInState
                        isChecked={runnerdetails !== null}
                        onPress={() => {
                          if (runnerdetails === null) {
                            setAvailableRunners(true);
                            return;
                          }

                          clearRunner();
                        }}
                        disableText={runnerdetails?.runner_active}
                        text="Activate runner"
                        textStyle={{
                          textDecorationLine: 'none',
                          color: COLORS.black,
                          fontWeight: 'bold',
                          marginLeft: -10,
                          fontSize: 13,
                        }}
                        size={22}
                        fillColor={COLORS.primary}
                        iconStyle={{
                          borderColor: COLORS.primary,
                          borderWidth: 2,
                          borderRadius: 2,
                        }}
                      />
                    </View>
                  </View>
                </View>
              )}

              {province !== 'Lusaka' ? (
                <>
                  <TouchableOpacity
                    className="relative flex-row justify-between items-center px-2 py-4 rounded border border-lavender"
                    style={{
                      backgroundColor: selectedZone
                        ? COLORS.grey_bg
                        : COLORS.white,
                    }}
                    onPress={() => setShowZones(true)}
                  >
                    <View
                      style={{ width: '80%' }}
                      className="items-center flex-row justify-between"
                    >
                      <View>
                        <Text
                          style={{
                            fontFamily: 'roboto',
                            fontSize: 13,
                            fontWeight: 'bold',
                          }}
                        >
                          {selectedZone
                            ? selectedZone.city
                            : 'Select delivery city'}
                        </Text>

                        {selectedZone && (
                          <Text
                            className="text-base text-slate"
                            style={{ fontFamily: 'roboto' }}
                          >
                            {selectedZone.province}
                          </Text>
                        )}
                      </View>

                      <View>
                        {selectedZone && (
                          <Text
                            style={{ fontFamily: 'roboto-medium' }}
                            className="text-green2 text-base"
                          >
                            <Text style={{ textTransform: 'capitalize' }}>
                              {selectedZone?.size}:
                            </Text>{' '}
                            K{selectedZone?.price}
                          </Text>
                        )}
                      </View>
                    </View>

                    <FontAwesome
                      name="caret-up"
                      size={22}
                      color={COLORS.primary}
                    />
                  </TouchableOpacity>

                  <View className="w-full mt-3">
                    <Text
                      style={{
                        fontFamily: 'roboto-medium',
                        textAlign: 'justify',
                      }}
                      className="text-red text-base"
                    >
                      Note*
                    </Text>

                    <Text
                      className="text-sm text-slate"
                      style={{
                        fontFamily: 'roboto-medium',
                        textAlign: 'justify',
                      }}
                    >
                      Kindly note that the delivery fee will be calculated after
                      the items have been collected and bundled into a single
                      order.
                    </Text>
                  </View>
                </>
              ) : (
                <>
                  <DeliveryOptions
                    storeId={orderData?.stores?.[0]?.store_id}
                    origin={origin}
                    onSelectMode={setSelectedDelivery}
                  />

                  {selectedDelivery && (
                    <Text>
                      Selected: {selectedDelivery.mode} - K
                      {selectedDelivery.fee}
                    </Text>
                  )}
                </>
              )}

              <View className="flex-row items-center justify-center my-8">
                {province !== 'Lusaka' ? (
                  <Text
                    className="text-base font-semibold"
                    style={{ fontFamily: 'roboto-medium' }}
                  >
                    Delivery Fee:{' '}
                    <Text className="text-primary text-base">
                      {selectedZone === null ? 0 : `K${0}`}
                    </Text>
                  </Text>
                ) : (
                  <Text
                    className="text-base font-semibold"
                    style={{ fontFamily: 'roboto-medium' }}
                  >
                    Delivery Fee:{' '}
                    <Text className="text-primary">
                      {selectedDelivery === null
                        ? 'K0'
                        : `K${selectedDelivery?.fee}`}
                    </Text>
                  </Text>
                )}

                {runnerdetails?.runner_active && (
                  <>
                    <Text className="text-2xl text-slate mx-3">|</Text>

                    <Text
                      className="text-base font-semibold"
                      style={{ fontFamily: 'roboto-medium' }}
                    >
                      Runner Fee:{' '}
                      <Text className="text-primary">K{runnerFeeValue}</Text>
                    </Text>
                  </>
                )}
              </View>

              <View className="flex-row items-center justify-between mb-8">
                <Text
                  className="text-2xl font-semibold"
                  style={{ fontFamily: 'ubuntu-medium' }}
                >
                  Grand Total:
                </Text>

                <View
                  className="bg-primary items-center justify-center"
                  style={{
                    padding: 5,
                    borderRadius: SIZES.radius,
                    width: buttonWidth,
                    height: height * 0.06,
                  }}
                >
                  <Text
                    style={{ fontFamily: 'maven-medium' }}
                    className="text-2xl text-white"
                  >
                    K{grandTotal.toLocaleString()}
                  </Text>
                </View>
              </View>

              {!isAuthenticated && (
                <View className="mb-4 w-full bg-[#FEF2F2] px-1 py-3 rounded justify-center items-center">
                  <Text
                    className="text-base text-slate"
                    style={{ fontFamily: 'roboto-medium' }}
                  >
                    Please sign in to continue with this order.
                  </Text>
                </View>
              )}

              <View className="mb-20" />
            </>
          ) : null
        }
        ListEmptyComponent={
          <View
            style={{ width: '100%', marginTop: 80 }}
            className="h-full w-full justify-center items-center"
          >
            <View className="flex-1 justify-center items-center relative">
              <EmptyState
                icon={
                  <FontAwesome
                    name="shopping-cart"
                    size={40}
                    color={COLORS.slate}
                  />
                }
                description="Your general cart is empty"
              />
            </View>

            <TouchableOpacity
              className="bg-primary justify-center items-center elevation-sm border border-white rounded py-3"
              style={{ width: '100%' }}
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
        }
        showsVerticalScrollIndicator={false}
      />

      {!isAuthenticated ? (
        <LogingBtn handlePress={handleLogin} />
      ) : othersCartItems.length > 0 ? (
        <OrderBtn
          order_qty={totalItems}
          order_total={totalZMK.toLocaleString()}
          handlePlaceOrder={handlePlaceOrder}
          loading={isLoading}
          router={router}
          title={isLoading ? 'Please wait' : 'Order Now'}
          disable={
            isLoading ||
            (province === 'Lusaka' ? !selectedDelivery : !selectedZone)
          }
        />
      ) : null}

      <DeliveryZones
        visible={showZones}
        onClose={() => setShowZones(false)}
        onSelect={(zone: any) => setSelectedZone(zone)}
        // clearRunner={clearRunner}
      />
    </View>
  );
};

export default OtherProductsTab;
