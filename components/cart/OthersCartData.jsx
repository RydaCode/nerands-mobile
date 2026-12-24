import { Entypo, FontAwesome, FontAwesome5 } from '@expo/vector-icons';
import { useEffect, useReducer, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { COLORS, SIZES } from '../../constants/constants';
import {
  decreaseOthersQty,
  increaseOthersQty,
  removeOthersItem,
  updateOthersItem,
} from '../../redux/store/slices/CartSlice';
import { PRODUCTS_IMAGE_URI } from '../../RequestMethods';
import { toast } from '../../utils/toast';

const { width: screenWidth } = Dimensions.get('window'); // Get screen width for scaling
const { height: screenHeight } = Dimensions.get('window'); // Get screen height for scaling

const initialState = {
  modalVisible: false,
  quantity: 1,
};

const reducer = (state, action) => {
  switch (action.type) {
    case 'INCREASE_OTHERS_QTY':
      return state.map((item) =>
        item.product_id === action.payload
          ? { ...item, product_qty: item.product_qty + 1 }
          : item
      );

    case 'DECREASE_OTHERS_QTY':
      return state.map((item) =>
        item.product_id === action.payload && item.product_qty > 1
          ? { ...item, product_qty: item.product_qty - 1 }
          : item
      );

    default:
      return state;
  }
};

const OthersCartData = ({ item }) => {
  const dispatch = useDispatch();
  const [state, localDispatch] = useReducer(reducer, initialState);
  const totalAmount = item.product_price * state.quantity;
  const toggleModal = () => localDispatch({ type: 'TOGGLE_MODAL' });

  // console.log('CART ITEMS:', JSON.stringify(item, null, 2));

  const othersCartItems = useSelector((state) =>
    state.cart.cartItems.filter((cartItem) => cartItem.cart_type === 'general')
  );

  const othersCartItem = othersCartItems.find(
    (cartItem) => cartItem.cart_id === item.cart_id
  );

  const qtycounter = othersCartItem?.product_qty ?? item.product_qty;
  const [selectedVariants, setSelectedVariants] = useState(
    () => item.selected_variants || {}
  );

  const variantGroups = item.variant_groups || [];

  // Calculate total cart price

  useEffect(() => {
    const totalZMK = othersCartItems.reduce(
      (total, cartItem) => total + Number(cartItem.total_price || 0),
      0
    );
  }, [othersCartItems]);

  const [OpenClose, setOpenClose] = useState(item.open_close);
  const [modalVisible, setModalVisible] = useState(false);

  // Get the window dimensions for responsiveness
  const { width, height } = useWindowDimensions();

  // Make the image height and width responsive based on the screen size
  const imageWidth = width * 0.25;
  const imageHeight = height * 0.09;

  // Calculate dynamic sizes based on screen width/height
  const imageWidthModal = width * 0.29; // 29% of the screen width for the image
  const imageHeightModal = height * 0.12; // 12% of the screen height for the image
  const buttonWidth = width * 0.4; // 40% of the screen width for buttons

  const [selectedcolors, setSelectedColors] = useState([]);
  const [selectedsizes, setSelectedSizes] = useState([]);
  const [productnotes, setProductNotes] = useState('');
  const [quantity, setQuantity] = useState(item.product_qty);
  const [totalprice, setTotalPrice] = useState(item.final_price);

  // Extract available colors and sizes from item
  const Colors =
    typeof item.available_colors === 'string'
      ? item.available_colors
          .split(',')
          .map((color) => color.trim())
          .filter(Boolean)
      : [];

  const Sizes =
    typeof item.available_sizes === 'string'
      ? item.available_sizes
          .split(',')
          .map((size) => size.trim())
          .filter(Boolean)
      : [];

  const handleChangeText = (value) => {
    setProductNotes(value);
  };

  useEffect(() => {
    setSelectedVariants(item.selected_variants || {});
  }, [item.cart_id]);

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
        updatedOptions = exists ? [] : [option];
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
    const selectedOptions = selectedVariants[String(group.id)]?.options || [];

    return selectedOptions.some(
      (selected) => String(selected.id) === String(option.id)
    );
  };

  const getVariantPrice = () => {
    let extra = 0;

    Object.values(selectedVariants).forEach((group) => {
      group.options?.forEach((option) => {
        extra += Number(option.price || 0);
      });
    });

    return extra;
  };

  const basePrice = Number(item.product_price ?? item.final_price ?? 0);
  const variantPrice = getVariantPrice();
  const finalPrice = basePrice + variantPrice;
  const totalPrice = finalPrice * qtycounter;

  const validateVariants = () => {
    const missing = [];

    variantGroups.forEach((group) => {
      const selected = selectedVariants[String(group.id)]?.options || [];

      if (group.is_required && selected.length === 0) {
        missing.push(group.name);
      }
    });

    return missing;
  };

  useEffect(() => {
    // If item has selected colors, filter only available ones
    if (item.product_colors) {
      setSelectedColors(
        item.product_colors.filter((color) => Colors.includes(color))
      );
    }

    // If item has selected sizes, filter only available ones
    if (item.product_sizes) {
      setSelectedSizes(
        item.product_sizes.filter((size) => Sizes.includes(size))
      );
    }
  }, [item]);

  const handleIncreaseQty = () => {
    if (qtycounter < 10) {
      dispatch(increaseOthersQty(item.cart_id));
    }
  };

  const handleDecreaseQty = () => {
    if (qtycounter > 1) {
      dispatch(decreaseOthersQty(item.cart_id));
    }
  };

  const handleRemoveItem = () => {
    dispatch(removeOthersItem(item.cart_id));
    toast.success('Product removed from cart');
  };

  //Add item to Other Cart
  const handleUpdateCartItem = () => {
    const missingVariants = validateVariants();

    if (missingVariants.length > 0) {
      toast.error(`Please select: ${missingVariants.join(', ')}`);
      return;
    }

    dispatch(
      updateOthersItem({
        cart_id: item.cart_id,
        store_id: item.store_id,
        business_id: item.business_id ?? null,
        product_qty: qtycounter,
        selected_variants: selectedVariants,
        product_price: item.product_price,
        final_price: finalPrice,
        product_notes: productnotes,
      })
    );

    setModalVisible(false);
  };

  return (
    <>
      {/* Start modal */}
      <TouchableOpacity
        style={styles.centeredView}
        onPress={() => setModalVisible(false)}
      >
        <Modal
          animationType="slide"
          transparent={true}
          statusBarTranslucent={true}
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.centeredView}>
            <View style={styles.modalView}>
              <Pressable
                onPress={() => setModalVisible(!modalVisible)}
                className="flex-row justify-between"
              >
                <Text
                  className="text-2xl"
                  style={{ fontFamily: 'ubuntu-medium' }}
                >
                  Product Details
                </Text>
                <View className="bg-red h-[27px] w-[27px] items-center justify-center rounded-full">
                  <Entypo name="cross" color={COLORS.white} />
                </View>
              </Pressable>
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ marginTop: 10 }}
              >
                <View className="flex-row items-center">
                  <Image
                    source={{
                      uri: `${PRODUCTS_IMAGE_URI}${item.product_image}`,
                    }}
                    style={{
                      width: 90,
                      height: 70,
                      resizeMode: 'cover',
                      borderRadius: SIZES.radius,
                    }}
                  />
                  <View className="ml-3">
                    <Text
                      className="text-lg"
                      style={{ fontFamily: 'roboto-medium' }}
                    >
                      {item.product_name}
                    </Text>
                    <Text
                      className="text-sm text-slate"
                      style={{ fontFamily: 'roboto-medium' }}
                    >
                      {item.store_name}
                    </Text>
                    <Text
                      className="text-primary text-lg"
                      style={{ fontFamily: 'roboto-medium' }}
                    >
                      K{item.final_price.toLocaleString()}
                    </Text>
                  </View>
                </View>
                {/* <View className='mt-4'>
                                    <Text className='text-slate text-sm' style={{ fontFamily: 'roboto-medium' }}>Desc</Text>
                                </View> */}

                <View className="flex-row items-center justify-between mt-6">
                  <Text
                    className="text-2xl"
                    style={{ fontFamily: 'ubuntu-medium' }}
                  >
                    Quantity
                  </Text>
                  <View className="flex-row items-center">
                    <TouchableOpacity
                      disabled={qtycounter <= 1}
                      onPress={handleDecreaseQty}
                      activeOpacity={0.5}
                      className="w-7 h-7 items-center bg-grey_bg justify-center rounded-full border border-slate"
                      style={{ opacity: qtycounter <= 1 ? 0.4 : 0.9 }}
                    >
                      <FontAwesome5
                        name="minus"
                        style={{ color: COLORS.black }}
                      />
                    </TouchableOpacity>
                    <Text className="mx-4 text-lg">
                      {qtycounter.toString()}
                    </Text>
                    <TouchableOpacity
                      onPress={handleIncreaseQty}
                      disabled={qtycounter === 10}
                      activeOpacity={0.5}
                      className="w-7 h-7 items-center bg-grey_bg justify-center rounded-full border border-slate"
                      style={{ opacity: qtycounter >= 1 ? 0.9 : 0.4 }}
                    >
                      <FontAwesome5
                        name="plus"
                        style={{ color: COLORS.black }}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={{ marginTop: 25 }}>
                  {variantGroups.map((group) => (
                    <View key={group.id} className="w-full my-4">
                      <Text
                        className="text-lg mb-1"
                        style={{ fontFamily: 'roboto-medium' }}
                      >
                        {group.name}
                      </Text>
                      <FlatList
                        data={group.options || []}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => {
                          const selected = isSelected(group, item);

                          return (
                            <TouchableOpacity
                              onPress={() => handleSelectVariant(group, item)}
                              className="bg-grey_bg px-4 py-2 mr-2 relative rounded elevation-sm"
                              style={{
                                borderWidth: 1,
                                borderColor: selected
                                  ? COLORS.primary
                                  : COLORS.lavender,
                                backgroundColor: selected
                                  ? COLORS.primary
                                  : COLORS.grey_bg,
                              }}
                            >
                              <Text
                                style={{ fontFamily: 'roboto-medium' }}
                                className={`text-base ${selected ? 'text-white' : 'text-slate'}`}
                              >
                                {item.name}{' '}
                                {item.price ? ` | K${item.price}` : ''}
                              </Text>
                            </TouchableOpacity>
                          );
                        }}
                        ListEmptyComponent={
                          <Text className="text-gray-500">
                            No variants available.
                          </Text>
                        }
                      />
                    </View>
                  ))}
                </View>
                <View className="flex-row items-center justify-between mb-5">
                  <Text
                    className="text-2xl"
                    style={{ fontFamily: 'maven-bold' }}
                  >
                    Total:
                  </Text>
                  <View
                    className="bg-red items-center justify-center"
                    style={{
                      padding: 5,
                      borderRadius: SIZES.radius,
                      width: buttonWidth,
                      height: height * 0.06,
                    }}
                  >
                    <Text
                      style={{ fontFamily: 'ubuntu-medium' }}
                      className="text-2xl text-white"
                    >
                      <Text className="text-2xl text-white">
                        ZMK {totalPrice.toLocaleString()}
                      </Text>
                    </Text>
                  </View>
                </View>
                {/* Next Container */}
              </ScrollView>
              <TouchableOpacity
                className="flex-row rounded border-white elevation-sm items-center justify-center bg-primary mt-2 py-3"
                onPress={() => {
                  handleUpdateCartItem();
                  setModalVisible(false); // Close modal after updating
                }}
                style={{ marginBottom: 45 }}
              >
                <FontAwesome name="shopping-cart" color="white" size={20} />
                <Text
                  className="ml-1 text-white text-2xl"
                  style={{ fontFamily: 'maven-medium' }}
                >
                  Update Cart
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </TouchableOpacity>
      {/* End modal */}

      <View className="w-full flex-1">
        <View className="flex-row justify-between items-center">
          <View className="flex-row justify-start items-center w-[89%]">
            <TouchableOpacity
              onPress={() => setModalVisible(!modalVisible)}
              className="w-[26%]"
              style={{ height: screenHeight * 0.09 }}
            >
              <Image
                source={{ uri: `${PRODUCTS_IMAGE_URI}${item.product_image}` }}
                style={{
                  borderRadius: SIZES.border,
                  width: '100%',
                  height: '100%',
                }}
              />
            </TouchableOpacity>
            <View className="w-[70%] ml-2">
              <Text
                style={{ fontFamily: 'roboto-medium' }}
                className="text-base"
              >
                {item.product_name}
              </Text>
              <View className="flex-row items-center justify-between w-full">
                <View className="w-[25%]">
                  <Text
                    className="text-slate text-sm"
                    style={{ fontFamily: 'roboto-medium' }}
                  >
                    Price
                  </Text>
                  <Text
                    style={{ fontFamily: 'roboto-medium' }}
                    className="text-base"
                  >
                    K{item.final_price.toLocaleString()}
                  </Text>
                </View>
                <View className="items-center justify-center w-[45%]">
                  <Text
                    className="text-sm text-black"
                    style={{ fontFamily: 'roboto-medium' }}
                  >
                    Qty
                  </Text>
                  <View className="flex-row justify-center items-center">
                    <TouchableOpacity
                      disabled={qtycounter <= 1}
                      onPress={handleDecreaseQty}
                      style={{ opacity: qtycounter <= 1 ? 0.4 : 0.9 }}
                      className="p-2 w-7 h-7 bg-grey_bg border border-slate items-center rounded-full justify-center"
                    >
                      <FontAwesome name="minus" color={COLORS.black} />
                    </TouchableOpacity>
                    <View className="w-[35%] mx-1 items-center justify-center">
                      <Text
                        style={{ fontSize: SIZES.main }}
                        className="mx-1 text-slate"
                      >
                        {item.product_qty}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={handleIncreaseQty}
                      disabled={qtycounter >= 10}
                      activeOpacity={0.5}
                      style={{ opacity: qtycounter >= 10 ? 0.4 : 0.9 }}
                      className="p-1 w-7 h-7 items-center justify-center rounded-full bg-grey_bg border border-slate"
                    >
                      <FontAwesome name="plus" color={COLORS.black} />
                    </TouchableOpacity>
                  </View>
                </View>
                <View className="justify-center items-center">
                  <Text
                    className="text-slate text-sm"
                    style={{ fontFamily: 'roboto-medium' }}
                  >
                    Total
                  </Text>
                  <View>
                    <Text
                      style={{ fontFamily: 'roboto-medium' }}
                      className="text-case text-primary"
                    >
                      K{item.total_price.toLocaleString()}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
          <TouchableOpacity
            onPress={handleRemoveItem}
            className="w-[8%] h-[70px] mr-1 items-center justify-center"
          >
            <FontAwesome name="times" color={COLORS.red} size={20} />
          </TouchableOpacity>
        </View>
        <View
          className="w-full bg-gray-400 my-4"
          style={{ height: 1, opacity: 0.2 }}
        />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.transparentBlack,
  },

  modalView: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: 'white',
    borderTopRightRadius: 10,
    borderTopLeftRadius: 10,
    padding: 10,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});

export default OthersCartData;
