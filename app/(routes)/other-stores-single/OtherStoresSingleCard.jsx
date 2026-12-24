import { FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { MotiView } from 'moti';
import { useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

import { COLORS } from '../../../constants/constants';
import { useResponsive } from '../../../hook/useResponsive';
import { addOthersItem } from '../../../redux/store/slices/CartSlice';
import { IMAGE_URI } from '../../../RequestMethods';
import { getAvatarColor } from '../../../utils/getInitials';
import { toast } from '../../../utils/toast';

const OtherStoresSingleCard = ({
  params,
  product_id,
  business_product_id,
  product_image,
  product_name,
  product_description,
  product_actual_price,
  product_price,
  product_status,
  store_name,
  store_id,
  store_phone_num,
  store_category,
  product_category,
  product_colors,
  product_sizes,
  store_profileimage,
  store_location,
  store_latitude,
  store_longitude,
  variant_groups,
  markup_percent,
  final_price,
  is_available,
}) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [selectedVariants, setSelectedVariants] = useState({});
  const { wp } = useResponsive();

  // Get General Products from the unified cart
  const othersCartItems = useSelector((state) =>
    state.cart.cartItems.filter((item) => item.cart_type === 'general')
  );

  // Check whether this product is already in this store's cart
  const isAlreadyInCart = othersCartItems.some(
    (item) =>
      String(item.product_id) === String(product_id) &&
      String(item.store_id) === String(store_id)
  );

  // Automatically select the first option for required groups
  useEffect(() => {
    if (!variant_groups?.length) {
      setSelectedVariants({});
      return;
    }

    setSelectedVariants((prev) => {
      const updated = { ...prev };

      variant_groups.forEach((group) => {
        const key = group.id;

        if (updated[key]?.options?.length > 0) return;

        const options = group.options || [];

        if (!options.length) return;

        updated[key] = {
          group_id: group.id,
          group_name: group.name,
          multi_select: group.multi_select ?? false,
          options: group.is_required
            ? [
                {
                  id: options[0].id,
                  name: options[0].name,
                  price: options[0].price,
                },
              ]
            : [],
        };
      });

      return updated;
    });
  }, [variant_groups]);

  // Calculate selected variant prices
  const getVariantPrice = () => {
    let extra = 0;

    variant_groups?.forEach((group) => {
      const selectedGroup = selectedVariants[group.id];
      const options = selectedGroup?.options || [];

      options.forEach((option) => {
        extra += Number(option.price) || 0;
      });
    });

    return extra;
  };

  // Add product to unified General Products cart
  const handleAddItem = () => {
    if (!is_available) {
      toast.info('Product unavailable');
      return;
    }

    if (isAlreadyInCart) {
      return;
    }

    const calculatedFinalPrice = Number(final_price) + getVariantPrice();

    dispatch(
      addOthersItem({
        product_id,
        business_product_id,

        product_images: product_image,
        product_name,
        product_description,

        product_price: Number(product_price),
        product_qty: 1,
        final_price: calculatedFinalPrice,

        product_status,
        product_category,

        store_name: params.store_name || store_name,
        store_id: params.store_id || store_id,
        business_id: params.business_id,
        store_phone_num: params.store_phone_num || store_phone_num,
        store_category: params.store_category || store_category,

        store_image: params.store_profileImage || store_profileimage,

        store_location: params.store_location || store_location,
        store_latitude: params.store_latitude ?? store_latitude,
        store_longitude: params.store_longitude ?? store_longitude,

        variant_groups,
        selected_variants: selectedVariants,

        markup_percent,
      })
    );

    toast.success('Product added to cart');
  };

  return (
    <TouchableOpacity
      onPress={() => {
        if (!is_available) {
          toast.info('Product unavailable');
          return;
        }

        router.push({
          pathname: '../(routes)/other-single-product/',
          params: {
            product_id,
            business_product_id,
            product_image,
            product_name,
            product_description,
            product_actual_price,
            product_price,
            final_price: Number(final_price),
            product_status,

            store_name: params.store_name,
            store_id: params.store_id,
            business_id: params.business_id,
            store_phone_num: params.store_phone_num,
            store_category: params.store_category,
            product_category,

            product_colors,
            product_sizes,

            store_profileImage: params.store_profileImage,
            store_location: params.store_location,
            store_latitude: params.store_latitude,
            store_longitude: params.store_longitude,

            variant_groups: JSON.stringify(variant_groups),
            is_available,
            markup_percent,
          },
        });
      }}
      activeOpacity={0.7}
      className="w-[49%] rounded-md items-center justify-center relative"
    >
      <MotiView
        className="w-full"
        from={{ opacity: 0, translateY: 20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 400 }}
      >
        <View className="relative w-full" style={{ height: wp(50) }}>
          <View
            style={{
              backgroundColor: getAvatarColor(product_id),
            }}
            className="relative justify-center items-center h-full w-full rounded overflow-hidden"
          >
            {!product_image ? (
              <Text
                className="text-white text-xs"
                style={{ fontFamily: 'roboto-medium' }}
              >
                Loading image...
              </Text>
            ) : (
              <Image
                className="rounded"
                style={{ width: '100%', height: '100%' }}
                contentFit="cover"
                cachePolicy="memory-disk"
                transition={500}
                source={{
                  uri: `${IMAGE_URI}${product_image}`,
                }}
              />
            )}

            {!is_available && (
              <View className="absolute rounded-[3px] bg-transparentBlack w-full h-full justify-center items-center">
                <MaterialCommunityIcons
                  name="lock"
                  size={15}
                  style={{ color: COLORS.lite }}
                />
                <Text className="text-white text-sm">Unavailable</Text>
              </View>
            )}
          </View>

          <TouchableOpacity className="absolute h-7 w-7 top-2 right-2 items-center justify-center bg-[#fff] rounded-full">
            <MaterialCommunityIcons
              color={COLORS.primary}
              name="heart-outline"
              size={17}
            />
          </TouchableOpacity>
        </View>

        <View className="w-full justify-center items-center p-1">
          <Text
            numberOfLines={1}
            style={{ fontFamily: 'roboto-medium' }}
            className="text-base"
          >
            {product_name}
          </Text>
        </View>

        <View className="w-full justify-center items-center p-1">
          <Text
            className="text-base text-primary"
            style={{ fontFamily: 'roboto-medium' }}
          >
            K{final_price}
          </Text>
        </View>

        <TouchableOpacity
          disabled={!is_available || isAlreadyInCart}
          onPress={handleAddItem}
          className="flex-row rounded-full h-[30px] w-[100%] bottom-0 items-center justify-center border border-1 border-red"
          style={{
            opacity: !is_available || isAlreadyInCart ? 0.5 : 1,
          }}
        >
          <FontAwesome color={COLORS.primary} name="shopping-cart" size={20} />

          <Text
            style={{ fontFamily: 'roboto-medium' }}
            className="ml-2 text-primary"
          >
            {isAlreadyInCart
              ? 'Already In Cart'
              : !is_available
                ? 'Unavailable'
                : 'Add To Cart'}
          </Text>
        </TouchableOpacity>

        <View className="w-full mt-1 h-[1px] rounded-full bg-slate opacity-10" />
      </MotiView>
    </TouchableOpacity>
  );
};

export default OtherStoresSingleCard;
