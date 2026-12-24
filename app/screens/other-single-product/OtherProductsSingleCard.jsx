import { FontAwesome, FontAwesome5 } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import DescriptionInput from '../../../components/FormFields/DescriptionInput';
import { COLORS, SIZES } from '../../../constants/constants';
import { Carticons } from '../../../constants/icons';
import useApi from '../../../hook/useApi';
import { addOthersItem } from '../../../redux/store/slices/CartSlice';
import { toast } from '../../../utils/toast';
import MenSizeChartCard from './MenSizeChartCard';
import ProductImagesGallery from './ProductImagesGallery';
import WomenSizeChartCard from './WomenSizeChartCard';

const OtherProductsSingleCard = ({
  product_id,
  business_product_id,
  product_image,
  product_name,
  product_description,
  product_price,
  product_status,
  store_name,
  store_id,
  business_id,
  store_phone_num,
  store_category,
  product_category,
  store_profileImage,
  store_location,
  variant_groups = [],
  markup_percent,
  final_price,
}) => {
  const { width, height } = Dimensions.get('window');

  const { data, get } = useApi(
    `/products/product-images?product_id=${business_product_id}`
  );

  const dispatch = useDispatch();

  const othersCartItems = useSelector((state) =>
    state.cart.cartItems.filter((item) => item.cart_type === 'general')
  );

  const [productnotes, setProductNotes] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedVariants, setSelectedVariants] = useState({});

  useEffect(() => {
    get();
  }, []);

  // Auto-select the first option for required variant groups.
  useEffect(() => {
    if (!variant_groups?.length) return;

    setSelectedVariants((prev) => {
      const updated = { ...prev };

      variant_groups.forEach((group) => {
        const key = String(group.id);

        if (updated[key]?.options?.length > 0) return;

        if (group.options?.length > 0 && group.is_required) {
          updated[key] = {
            group_id: group.id,
            group_name: group.name,
            is_required: group.is_required,
            multi_select: group.multi_select,
            options: [
              {
                id: group.options[0].id,
                name: group.options[0].name,
                price: group.options[0].price,
              },
            ],
          };
        }
      });

      return updated;
    });
  }, [variant_groups]);

  const handleIncreaseQty = () => {
    setQuantity((prev) => Math.min(prev + 1, 10));
  };

  const handleDecreaseQty = () => {
    setQuantity((prev) => Math.max(prev - 1, 1));
  };

  const handleChangeText = (value) => {
    setProductNotes(value);
  };

  const handleSelectVariant = (group, option) => {
    const key = String(group.id);

    setSelectedVariants((prev) => {
      const currentOptions = prev[key]?.options || [];

      const exists = currentOptions.some(
        (selected) => String(selected.id) === String(option.id)
      );

      let updatedOptions;

      if (group.multi_select) {
        updatedOptions = exists
          ? currentOptions.filter(
              (selected) => String(selected.id) !== String(option.id)
            )
          : [...currentOptions, option];
      } else {
        updatedOptions = [option];
      }

      return {
        ...prev,
        [key]: {
          group_id: group.id,
          group_name: group.name,
          is_required: group.is_required,
          multi_select: group.multi_select,
          options: updatedOptions,
        },
      };
    });
  };

  const isSelected = (group, option) => {
    const options = selectedVariants[String(group.id)]?.options || [];

    return options.some(
      (selected) => String(selected.id) === String(option.id)
    );
  };

  const getVariantPrice = () => {
    let extra = 0;

    Object.values(selectedVariants).forEach((group) => {
      (group?.options || []).forEach((option) => {
        extra += Number(option.price || 0);
      });
    });

    return extra;
  };

  const validateVariants = () => {
    const missing = [];

    variant_groups.forEach((group) => {
      const selected = selectedVariants[String(group.id)]?.options || [];

      if (group.is_required && selected.length === 0) {
        missing.push(group.name);
      }
    });

    return missing;
  };

  const basePrice = Number(final_price || 0);
  const variantPrice = getVariantPrice();
  const calculatedFinalPrice = basePrice + variantPrice;
  const totalPrice = calculatedFinalPrice * quantity;

  // Check whether this exact product and variant combination
  // already exists in the unified general-products cart.
  const alreadyInCart = othersCartItems.some((cartItem) => {
    if (
      String(cartItem.product_id) !== String(product_id) ||
      String(cartItem.store_id) !== String(store_id)
    ) {
      return false;
    }

    const existing = cartItem.selected_variants || {};

    const currentKeys = Object.keys(selectedVariants);
    const existingKeys = Object.keys(existing);

    if (currentKeys.length !== existingKeys.length) {
      return false;
    }

    return currentKeys.every((key) => {
      const currentOptions = (selectedVariants[key]?.options || [])
        .map((option) => String(option.id))
        .sort();

      const existingOptions = (existing[key]?.options || [])
        .map((option) => String(option.id))
        .sort();

      return (
        currentOptions.length === existingOptions.length &&
        currentOptions.every((id, index) => id === existingOptions[index])
      );
    });
  });

  const missing = validateVariants();

  const isDisabled = alreadyInCart || missing.length > 0;

  const handleAddItem = () => {
    const missingVariants = validateVariants();

    if (missingVariants.length > 0) {
      toast.error(`Please select: ${missingVariants.join(', ')}`);
      return;
    }

    if (alreadyInCart) {
      toast.error('This product configuration is already in your cart.');
      return;
    }

    dispatch(
      addOthersItem({
        product_id: String(product_id),
        business_id: business_id ?? null,
        store_id: String(store_id),

        product_name,
        product_description,
        product_price: Number(product_price || 0),
        final_price: basePrice,
        product_qty: quantity,

        // The unified slice calculates total_price from
        // final_price and quantity. Variant pricing is included
        // in final_price below.
        total_price: totalPrice,

        product_images: product_image,
        product_status,
        product_category,

        store_name,
        store_phone_num,
        store_category,
        store_image: store_profileImage,
        store_location,

        variant_groups,
        selected_variants: selectedVariants,

        product_notes: productnotes,
        markup_percent,
      })
    );

    toast.success('Product added to cart');
  };

  return (
    <View className="bg-white w-full justify-center items-center pb-20">
      <View className="w-full">
        <ProductImagesGallery
          mainImage={product_image}
          images={Array.isArray(data?.data) ? data.data : []}
        />
      </View>

      <View className="w-full px-2">
        {/* Product information */}
        <View className="w-full mt-5">
          <Text
            style={{
              fontSize: 20,
              fontFamily: 'roboto-medium',
            }}
            className="font-semibold text-xl"
          >
            {product_name}
          </Text>

          <Text
            style={{ fontSize: 20 }}
            className="font-semibold text-lg mt-2 text-primary"
          >
            K{basePrice.toLocaleString()}
          </Text>
        </View>

        <View className="mt-2 w-full">
          <Text
            className="mt-3 text-sm"
            style={{ fontFamily: 'roboto-medium' }}
          >
            {product_description}
          </Text>
        </View>

        {/* Stock and views */}
        <View className="w-full flex-row justify-between items-center my-5">
          <View className="w-[48%] bg-grey_bg rounded-full p-1 justify-center items-center">
            <Text className="text-red">In Stock: 4 items</Text>
          </View>

          <View className="w-[48%] p-1 flex-row justify-center items-center bg-grey_bg rounded-full">
            <FontAwesome5 name="eye" />
            <View className="ml-2">
              <Text className="text-red">16 View</Text>
            </View>
          </View>
        </View>

        {/* Product variants */}
        {variant_groups.map((group) => (
          <View key={String(group.id)} className="w-full my-4">
            <Text
              className="text-lg mb-2"
              style={{ fontFamily: 'roboto-medium' }}
            >
              {group.name}
              {group.is_required ? ' *' : ''}
            </Text>

            <FlatList
              data={group.options || []}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(option) => String(option.id)}
              renderItem={({ item: option }) => {
                const selected = isSelected(group, option);

                return (
                  <TouchableOpacity
                    onPress={() => handleSelectVariant(group, option)}
                    className="bg-grey_bg px-4 py-2 mr-2 relative rounded elevation-sm"
                    style={{
                      borderWidth: 1,
                      borderColor: selected ? COLORS.primary : COLORS.lavender,
                      backgroundColor: selected
                        ? COLORS.primary
                        : COLORS.grey_bg,
                    }}
                  >
                    <Text
                      style={{ fontFamily: 'roboto-medium' }}
                      className={`text-base ${
                        selected ? 'text-white' : 'text-slate'
                      }`}
                    >
                      {option.name} {option.price ? `| K${option.price}` : ''}
                    </Text>
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <Text className="text-gray-500">No variants available.</Text>
              }
            />
          </View>
        ))}

        {/* Special notes */}
        <View className="w-full mt-4">
          <DescriptionInput
            title="Special Notes"
            handleChangeText={handleChangeText}
            desc="Add any notes before adding to cart (e.g., size, customization, delivery)."
            otherStyles="text-lg mt-4"
            borderStyle="border border-gray-300 rounded-md"
            lines={4}
          />
        </View>

        {/* Quantity */}
        <View
          style={{
            width: '38%',
            alignSelf: 'center',
          }}
          className="justify-center items-center"
        >
          <View className="w-full justify-center items-center">
            <Text
              className="text-base text-slate"
              style={{ fontFamily: 'roboto-medium' }}
            >
              Qty
            </Text>
          </View>

          <View className="flex-row justify-center items-center w-full">
            <TouchableOpacity
              disabled={quantity <= 1}
              onPress={handleDecreaseQty}
              style={{
                opacity: quantity <= 1 ? 0.5 : 1,
              }}
              className="bg-primary p-2 w-[30px] h-[30px] rounded-full justify-center items-center"
            >
              <FontAwesome name="minus" style={{ color: COLORS.white }} />
            </TouchableOpacity>

            <TextInput
              keyboardType="numeric"
              editable={false}
              style={{
                textAlign: 'center',
                fontSize: SIZES.main,
                color: COLORS.slate,
                width: '30%',
              }}
              value={quantity.toString()}
            />

            <TouchableOpacity
              disabled={quantity >= 10}
              onPress={handleIncreaseQty}
              style={{
                opacity: quantity >= 10 ? 0.5 : 1,
              }}
              className="bg-primary p-2 w-[30px] h-[30px] rounded-full justify-center items-center"
            >
              <FontAwesome name="plus" style={{ color: COLORS.white }} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Price summary */}
        <View className="flex-row w-full justify-center items-center">
          <View className="flex-row justify-center items-center">
            <Text
              className="text-xl text-green1"
              style={{ fontFamily: 'roboto-medium' }}
            >
              Price: {`K${calculatedFinalPrice.toLocaleString()}`}
            </Text>
          </View>

          <Text className="mx-4 text-2xl text-slate">|</Text>

          <View className="flex-row justify-center items-center">
            <Text
              className="text-xl text-red"
              style={{ fontFamily: 'roboto-medium' }}
            >
              Total: {`K${totalPrice.toLocaleString()}`}
            </Text>
          </View>
        </View>

        {/* Add to cart */}
        <View className="mt-2 justify-center items-center w-full">
          <View className="flex-row w-full mt-4 justify-between items-center">
            <TouchableOpacity
              style={{
                width: '79%',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.5,
                shadowRadius: 5,
                opacity: isDisabled ? 0.5 : 1,
              }}
              className="flex-row bg-primary justify-center items-center py-2 rounded elevation-sm"
              onPress={handleAddItem}
              disabled={isDisabled}
            >
              <FontAwesome
                name="shopping-cart"
                color={COLORS.white}
                size={19}
              />

              <Text
                className="ml-2 text-white text-2xl"
                style={{
                  fontFamily: 'maven-medium',
                  fontWeight: SIZES.h1,
                }}
              >
                {alreadyInCart ? 'Already In Cart' : 'Add To Cart'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                width: '20%',
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.5,
                shadowRadius: 5,
                backgroundColor: COLORS.green1,
              }}
              className="justify-center items-center elevation-sm rounded py-3"
            >
              <FontAwesome name="heart" color={COLORS.white} size={20} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Social links */}
        <View className="flex-row justify-center items-center mt-5">
          <View className="flex-row justify-center items-center mr-4">
            <FontAwesome5 name="whatsapp" color="#075E54" size={20} />
            <Text className="ml-1 text-[#075E54] text-sm">Whatapp</Text>
          </View>

          <View className="flex-row justify-center items-center mr-4">
            <FontAwesome5 name="facebook" color="#316FF6" size={20} />
            <Text className="ml-1 text-[#316FF6] text-sm">Share</Text>
          </View>

          <View className="flex-row justify-center items-center mr-4">
            <FontAwesome5 name="twitter" color="#008AD8" size={20} />
            <Text className="ml-1 text-[#008AD8] text-sm">Tweet</Text>
          </View>

          <View className="flex-row justify-center items-center">
            <FontAwesome5 name="instagram" color="#4f5bd5" size={20} />
            <Text className="ml-1 text-[#4f5bd5] text-sm">Instagram</Text>
          </View>
        </View>

        {/* Product link */}
        <View className="flex-row w-full mt-10 justify-center items-center">
          <TextInput
            className="border-[1px] items-center text-slate text-lg border-emerald-400"
            editable={false}
            style={{ width: '69%' }}
            value="nerands.com/product/app/"
          />

          <TouchableOpacity
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.5,
              shadowRadius: 5,
              elevation: 5,
            }}
            className="flex-row bg-emerald-400 h-[45px] justify-center items-center w-[30%]"
          >
            <FontAwesome5 name="copy" size={18} color={COLORS.white} />
            <Text className="ml-1 text-white font-semibold text-lg">
              Copy Link
            </Text>
          </TouchableOpacity>
        </View>

        {/* Size guide and product questions */}
        <View className="mt-10 w-full flex-row justify-center items-center">
          <TouchableOpacity
            className="w-[30%] justify-center items-center"
            style={{ borderBottomWidth: 1 }}
          >
            <Text>SIZE GUIDE</Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="w-[68%] ml-4 justify-center items-center"
            style={{ borderBottomWidth: 1 }}
          >
            <Text>ASK ABOUT THIS PRODUCT</Text>
          </TouchableOpacity>
        </View>

        <View className="w-full">
          <WomenSizeChartCard />
          <MenSizeChartCard />

          <View className="mt-10">
            <Image
              resizeMode="contain"
              className="w-full"
              source={Carticons.size_chart}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

export default OtherProductsSingleCard;
