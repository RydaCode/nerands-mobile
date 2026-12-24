import { Feather, FontAwesome6 } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Text, TouchableOpacity, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { COLORS } from '../../../constants/constants';
import { useResponsive } from '../../../hook/useResponsive';
// import { addLocalMarketItem } from '../../../redux/store/slices/LocalMarketCartSlice';
import { addLocalMarketItem } from '../../../redux/store/slices/CartSlice';
import { IMAGE_URI } from '../../../RequestMethods';
import { formatText, getAvatarColor } from '../../../utils/getInitials';
import { toast } from '../../../utils/toast';
import ProductDetailsModal from './ProductDetailsModal';
import { useProductDetailsReducer } from './useProductDetailsReducer';

const LocalMarketCard = (props) => {
  const [state, localDispatch] = useProductDetailsReducer();
  const { latitude, longitude, displayCurrentLocation } = useSelector(
    (state) => state.location
  );

  const extras = props.product_extras || [];
  const isAvailable =
    props.is_available === true || props.is_available === 'true';

  const dispatch = useDispatch();
  const localMarketCartItems = useSelector((state) =>
    state.cart.cartItems.filter((item) => item.cart_type === 'local_market')
  );
  const { wp } = useResponsive();

  const isInCart = localMarketCartItems.some(
    (item) => item.product_id === props.product_id
  );

  // ✅ Add item to Local Market Cart
  const handleAddItem = () => {
    if (props.is_closed) {
      toast.info('Store is currently closed.');
      return;
    }

    dispatch(
      addLocalMarketItem({
        product_id: props.product_id,
        product_images: props.product_image,
        product_name: props.product_name,
        product_description: props.product_description,
        final_price: props.product_price,
        product_price: props.product_price,
        product_qty: 1,
        total_price: props.total_price,
        product_status: props.product_status,
        store_name: props.store_name,
        store_id: props.store_id,
        business_id: props.business_id,
        store_phone_num: props.store_phone_num,
        store_category: props.store_category,
        product_category: props.product_category,
        store_profileImage: props.store_profileImage,
        store_location: props.store_location,
        store_latitude: props.store_latitude,
        store_longitude: props.store_longitude,
      })
    );

    toast.success('Product added to cart');
  };

  const pointA = { latitude: latitude, longitude: longitude }; // User
  const pointB = {
    latitude: props.store_latitude,
    longitude: props.store_longitude,
  }; //Store

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      className="rounded bg-white border border-grey_bg items-center justify-center relative"
      style={{ width: '48.5%' }}
      onPress={() => localDispatch({ type: 'TOGGLE_MODAL' })}
    >
      <View
        className="relative w-full overflow-hidden rounded justify-center items-center"
        style={{
          height: wp(47),
          backgroundColor: !props.product_image
            ? getAvatarColor(props.product_id)
            : 'white',
        }}
      >
        {!props.product_image ? (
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
            source={{ uri: `${IMAGE_URI}${props.product_image}` }}
          />
        )}
        <View
          className="flex-row px-2 absolute h-7 w-30 top-2 left-2 items-center justify-center bg-transparentBlack rounded-full"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}
        >
          <Text numberOfLines={1} className="text-sm text-white">
            {formatText(props.business_product_category)}
          </Text>
        </View>
      </View>
      <View className="w-full justify-center items-center px-1">
        <Text
          numberOfLines={1}
          style={{ fontFamily: 'roboto-medium' }}
          className="text-base"
        >
          {props.product_name}
        </Text>
      </View>
      <View className="w-full justify-center items-center px-1">
        <Text
          className="text-lg text-primary"
          style={{ fontFamily: 'roboto-medium' }}
        >
          K{props.final_price}
        </Text>
      </View>
      <TouchableOpacity
        disabled={isInCart}
        // onPress={handleAddItem}
        onPress={() => localDispatch({ type: 'TOGGLE_MODAL' })}
        className="flex-row rounded bg-primary elevation bottom-0 items-center justify-center"
        style={{
          width: '97%',
          height: wp(8),
          opacity: isInCart ? 0.5 : 0.9,
        }}
      >
        {props.is_closed ? (
          <Feather name="lock" size={17} color={COLORS.white} />
        ) : (
          <FontAwesome6 color={COLORS.white} name="bag-shopping" size={14} />
        )}

        <Text
          style={{ fontFamily: 'roboto-medium' }}
          className="ml-2 text-white"
        >
          {isInCart ? 'Already in cart' : 'Add to cart'}
        </Text>
      </TouchableOpacity>
      <View className="w-full mt-1 h-[1px] rounded-full bg-slate opacity-10" />

      <ProductDetailsModal
        state={state}
        localDispatch={localDispatch}
        item={props}
        extras={extras}
        isAvailable={isAvailable}
        is_closed={props.is_closed}
        store_profileimage={props.store_profileimage}
        product_iamges={props.product_image}
        store_description={props.store_description}
        store_name={props.store_name}
        store_latitude={props.store_latitude}
        store_longitude={props.store_longitude}
        store_location={props.store_location}
        store_id={props.store_id}
        store_phone_num={props.store_phone_num}
        business_id={props.business_id}
      />
    </TouchableOpacity>
  );
};

export default LocalMarketCard;
