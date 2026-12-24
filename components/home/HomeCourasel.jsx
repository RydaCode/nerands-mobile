import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import ImageViewing from 'react-native-image-viewing';
import Animated, {
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import Carousel from 'react-native-reanimated-carousel';

import { COLORS } from '../../constants/constants';
import { Carticons } from '../../constants/icons';
import useApi from '../../hook/useApi';
import { STORES_IMAGE_URI } from '../../RequestMethods';

const { width } = Dimensions.get('window');

// Separate component for carousel items
const CarouselItem = ({ item, index, animationValue, onPress }) => {
  const animatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      animationValue.value,
      [-1, 0, 1],
      [0.85, 1, 0.85]
    );

    return {
      transform: [{ scale }],
    };
  });

  return (
    <Pressable onPress={() => onPress(index)}>
      <Animated.Image
        source={{ uri: item.uri }}
        style={[styles.image, animatedStyle]}
      />

      {/* Subtle image tint */}
      <View pointerEvents="none" style={styles.imageTint} />

      {/* Bottom gradient overlay */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.15)', 'rgba(0,0,0,0.70)']}
        locations={[0, 0.5, 1]}
        style={styles.gradient}
        pointerEvents="none"
      />

      {/* Store name */}
      <View style={styles.captionContainer}>
        <Text style={styles.captionText} numberOfLines={1}>
          {item.caption}
        </Text>
      </View>
    </Pressable>
  );
};

const HomeCourasel = ({ refreshKey = 0 }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isImageViewerVisible, setIsImageViewerVisible] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);

  const { data, isLoading, error, get } = useApi(
    `/stores/courasel?page=1&limit=5`
  );

  useEffect(() => {
    get();
  }, [refreshKey]);

  // Backend response: { page, limit, count, hasMore, stores }
  const stores = data?.stores || [];

  const images = stores.map((store) => ({
    uri: store.store_profileimage
      ? `${STORES_IMAGE_URI}${store.store_profileimage}`
      : undefined,
    caption: store.store_name,
  }));

  const openImageViewer = (index) => {
    setViewerIndex(index);
    setIsImageViewerVisible(true);
  };

  if (isLoading) {
    return (
      <View style={styles.container} className="rounded-md">
        <View style={styles.carouselWrapper}>
          <ActivityIndicator size={35} color={COLORS.primary} />
        </View>
      </View>
    );
  }

  if (error || images.length === 0) {
    return (
      <View style={styles.container} className="rounded">
        <View style={styles.carouselWrapper}>
          <Image
            className="w-full h-full"
            source={Carticons.placeholder}
            resizeMode="contain"
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container} className="rounded">
      <View style={styles.carouselWrapper}>
        <Carousel
          width={width}
          height={200}
          data={images}
          loop={images.length > 1}
          autoPlay={images.length > 1}
          autoPlayInterval={4000}
          scrollAnimationDuration={1000}
          onSnapToItem={setActiveIndex}
          renderItem={({ item, index, animationValue }) => (
            <CarouselItem
              item={item}
              index={index}
              animationValue={animationValue}
              onPress={openImageViewer}
            />
          )}
        />

        {/* Pagination dots */}
        <View style={styles.paginationOverlay}>
          {images.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === activeIndex && styles.activeDot]}
            />
          ))}
        </View>
      </View>

      {/* Full-screen image viewer */}
      <ImageViewing
        images={images.map((img) => ({
          uri: img.uri || '',
        }))}
        imageIndex={viewerIndex}
        visible={isImageViewerVisible}
        onRequestClose={() => setIsImageViewerVisible(false)}
        swipeToCloseEnabled
        doubleTapToZoomEnabled
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  carouselWrapper: {
    position: 'relative',
    borderWidth: 1,
    borderColor: '#fff',
    borderRadius: 5,
    overflow: 'hidden',
  },

  image: {
    width,
    height: '100%',
    resizeMode: 'cover',
  },

  // Very subtle dark tint over the image
  imageTint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },

  // Gradient covers the image from top to bottom
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },

  captionContainer: {
    position: 'absolute',
    bottom: 35,
    left: 15,
    right: 15,
  },

  captionText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },

  paginationOverlay: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.55)',
    marginHorizontal: 4,
  },

  activeDot: {
    backgroundColor: '#fff',
    width: 10,
    height: 10,
  },
});

export default HomeCourasel;
