import { useResponsive } from '@/hook/useResponsive';
import { FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';
import BottomSheet, {
  BottomSheetScrollView,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import * as Location from 'expo-location';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { COLORS } from '../../../constants/constants';
import useApi from '../../../hook/useApi';
import {
  setDisplayCurrentLocation,
  setLocation,
  setPickupLocation,
  setDestination as setReduxDestination,
  startFetchingLocation,
} from '../../../redux/store/slices/locationSlice';

const createSessionToken = () =>
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = (Math.random() * 16) | 0;
    const value = char === 'x' ? random : (random & 0x3) | 0x8;

    return value.toString(16);
  });

const Index = () => {
  const geocodeTimer = useRef(null);
  const latestRequest = useRef(0);
  const [destination, setDestination] = useState('');

  const { type } = useLocalSearchParams();

  const [isPickupMode, setIsPickupMode] = useState(type === 'pickup');

  const { postOnce, getOnce } = useApi('/places');

  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);
  const [placesError, setPlacesError] = useState(null);
  const [selectedPlace, setSelectedPlace] = useState(null);

  const searchTimer = useRef(null);
  const sessionTokenRef = useRef(null);
  const lastRequestedQuery = useRef('');
  const searchRequestId = useRef(0);

  const [recentLocations, setRecentLocations] = useState([]);
  const [isLoadingRecentLocations, setIsLoadingRecentLocations] =
    useState(false);
  const [recentLocationsError, setRecentLocationsError] = useState(null);

  const {
    latitude,
    longitude,
    displayCurrentLocation,
    loading,
    error,
    destination: destinationLocation,
  } = useSelector((state) => state.location);

  const pickupLatitude = latitude != null ? Number(latitude) : null;

  const pickupLongitude = longitude != null ? Number(longitude) : null;

  const hasCoordinates =
    Number.isFinite(pickupLatitude) && Number.isFinite(pickupLongitude);

  const { first_name } = useSelector((state) => state.auth);
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const bottomSheetRef = useRef(null);

  const snapPoints = useMemo(() => ['40%', '85%'], []);

  const handleChangeDropoff = () => {
    setIsPickupMode(false);

    setDestination('');
    setSelectedPlace(null);
    setSuggestions([]);
    setPlacesError(null);

    sessionTokenRef.current = null;
    lastRequestedQuery.current = '';
  };

  const getTimeOfDay = () => {
    const hour = new Date().getHours();

    if (hour < 12) return 'morning';
    if (hour < 18) return 'afternoon';
    return 'evening';
  };

  const [timeOfDay, setTimeOfDay] = useState(getTimeOfDay());

  useEffect(() => {
    let isMounted = true;

    const fetchRecentLocations = async () => {
      setIsLoadingRecentLocations(true);
      setRecentLocationsError(null);

      try {
        const response = await getOnce('/locations/recent');

        if (!isMounted) return;

        if (response.success) {
          setRecentLocations(response.data?.locations || []);
        } else {
          setRecentLocationsError(
            response.message || 'Unable to load recent locations.'
          );
        }
      } catch (error) {
        if (!isMounted) return;

        console.error('Fetch recent locations error:', error);

        setRecentLocationsError('Unable to load recent locations.');
      } finally {
        if (isMounted) {
          setIsLoadingRecentLocations(false);
        }
      }
    };

    fetchRecentLocations();

    return () => {
      isMounted = false;
    };
  }, [getOnce]);

  useEffect(() => {
    const query = destination.trim();

    if (selectedPlace && query === selectedPlace.name) {
      setSuggestions([]);
      return;
    }

    // Cancel any pending search
    if (searchTimer.current) {
      clearTimeout(searchTimer.current);
    }

    // Ignore searches shorter than 3 characters
    if (query.length < 3) {
      searchRequestId.current += 1;
      setSuggestions([]);
      setIsSearching(false);
      setPlacesError(null);

      sessionTokenRef.current = null;
      lastRequestedQuery.current = '';

      return;
    }

    // Avoid sending the same query twice
    if (query === lastRequestedQuery.current) {
      return;
    }

    const requestId = ++searchRequestId.current;

    searchTimer.current = setTimeout(async () => {
      if (!sessionTokenRef.current) {
        sessionTokenRef.current = createSessionToken();
      }

      lastRequestedQuery.current = query;

      setIsSearching(true);
      setPlacesError(null);

      try {
        const response = await postOnce(
          {
            input: query,
            sessionToken: sessionTokenRef.current,
          },
          '/places/autocomplete'
        );

        // Ignore outdated responses
        if (requestId !== searchRequestId.current) return;

        if (response.success) {
          setSuggestions(response.data?.suggestions || []);
        } else {
          setSuggestions([]);
          setPlacesError(response.message || 'Unable to search locations.');
        }
      } catch (error) {
        if (requestId !== searchRequestId.current) return;

        setSuggestions([]);
        setPlacesError('Unable to search locations. Please try again.');
      } finally {
        if (requestId === searchRequestId.current) {
          setIsSearching(false);
        }
      }
    }, 500);

    return () => {
      if (searchTimer.current) {
        clearTimeout(searchTimer.current);
      }
    };
  }, [destination, postOnce, selectedPlace]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeOfDay(getTimeOfDay());
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  // Show the destination modal whenever this screen is focused.
  // Dismiss it when another screen is pushed on top of this one.
  // When the user comes back, the focus effect runs again and reopens it.
  useFocusEffect(
    useCallback(() => {
      const timer = setTimeout(() => {
        bottomSheetRef.current?.snapToIndex(0);
      }, 300);

      return () => {
        clearTimeout(timer);
      };
    }, [])
  );

  const getPersonalizedGreeting = () => {
    const name = first_name || 'Guest';

    switch (timeOfDay) {
      case 'morning':
        return {
          text: `Good morning, ${name}`,
          sub: 'Ready to send or receive a parcel today?',
        };

      case 'afternoon':
        return {
          text: `Good afternoon, ${name}`,
          sub: 'Your parcels are just a few taps away.',
        };

      case 'evening':
      default:
        return {
          text: `Good evening, ${name}`,
          sub: 'Send, receive and track parcels with ease.',
        };
    }
  };

  const mapRef = useRef(null);

  const zoomIntoLocation = () => {
    mapRef.current?.animateToRegion(
      {
        latitude: hasCoordinates ? pickupLatitude : -15.4167,
        longitude: hasCoordinates ? pickupLongitude : 28.2833,
        latitudeDelta: 0.013,
        longitudeDelta: 0.013,
      },
      1000
    );
  };

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    return () => {
      if (geocodeTimer.current) {
        clearTimeout(geocodeTimer.current);
      }

      if (searchTimer.current) {
        clearTimeout(searchTimer.current);
      }

      searchRequestId.current += 1;

      latestRequest.current += 1;
    };
  }, []);

  const { text, sub } = getPersonalizedGreeting();

  const { wp, isTablet, categoryImageSize } = useResponsive();

  const waveAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const wave = Animated.loop(
      Animated.sequence([
        Animated.timing(waveAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(waveAnim, {
          toValue: -1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(waveAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.delay(1000),
      ])
    );

    wave.start();

    return () => wave.stop();
  }, [waveAnim]);

  const waveRotation = waveAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-20deg', '20deg'],
  });

  const dispatch = useDispatch();

  const handleMapMovement = useCallback(
    (region) => {
      // Cancel the previous pending request
      if (geocodeTimer.current) {
        clearTimeout(geocodeTimer.current);
      }

      // Identify this as the latest map selection
      const requestId = ++latestRequest.current;

      const newLatitude = region.latitude;
      const newLongitude = region.longitude;

      // Wait until the user has stopped moving the map
      geocodeTimer.current = setTimeout(async () => {
        // Update selected pickup coordinates
        dispatch(
          setLocation({
            latitude: newLatitude,
            longitude: newLongitude,
          })
        );

        dispatch(startFetchingLocation());

        try {
          const addresses = await Location.reverseGeocodeAsync({
            latitude: newLatitude,
            longitude: newLongitude,
          });

          console.log('Selected coordinates:', newLatitude, newLongitude);
          console.log('Geocoding result:', addresses);

          // Ignore outdated responses
          if (requestId !== latestRequest.current) return;

          if (addresses?.length > 0) {
            const address = addresses[0];

            const formattedAddress = [
              address.street && address.street !== 'Unnamed Road'
                ? address.street
                : null,
              address.district,
              address.city,
              address.region,
              address.country,
            ]
              .filter(Boolean)
              .filter((value, index, array) => array.indexOf(value) === index)
              .join(', ');

            dispatch(
              setLocation({
                location: formattedAddress,
                latitude: newLatitude,
                longitude: newLongitude,
              })
            );
          } else {
            dispatch(setDisplayCurrentLocation('Address unavailable'));
          }
        } catch (error) {
          if (requestId !== latestRequest.current) return;

          console.log('Reverse geocoding error:', error);

          dispatch(setDisplayCurrentLocation('Unable to retrieve address'));
        }
      }, 600);
    },
    [dispatch]
  );

  const handleSelectPlace = async (item) => {
    if (isSelecting) return;

    const placeId = item.placeId;
    const sessionToken = sessionTokenRef.current;

    if (!placeId || !sessionToken) return;

    if (searchTimer.current) {
      clearTimeout(searchTimer.current);
    }

    searchRequestId.current += 1;

    setIsSelecting(true);
    setPlacesError(null);

    try {
      const response = await getOnce(
        `/places/${encodeURIComponent(placeId)}?sessionToken=${encodeURIComponent(sessionToken)}`
      );

      if (!response.success || !response.data?.place) {
        setPlacesError(response.message || 'Unable to retrieve this location.');
        return;
      }

      const place = response.data.place;

      // Update Redux
      if (isPickupMode) {
        dispatch(
          setPickupLocation({
            address: place.address,
            latitude: Number(place.latitude),
            longitude: Number(place.longitude),
          })
        );
      } else {
        dispatch(setReduxDestination(place));
      }

      // Update the input
      setDestination(place.name || item.mainText);
      setSelectedPlace(place);
      setSuggestions([]);

      // Reset Google Places session
      sessionTokenRef.current = null;
      lastRequestedQuery.current = '';

      // Save recent location in the background
      postOnce(
        {
          placeId: place.placeId,
          locationName: place.name || item.mainText,
          address: place.address,
          latitude: place.latitude,
          longitude: place.longitude,
        },
        '/locations/recent'
      ).catch((error) => {
        console.error('Failed to save recent location:', error);
      });

      // Navigate immediately. The focus effect dismisses the modal
      if (isPickupMode) {
        router.push('/parcels-menu-items/order-details');
      } else {
        // Drop-off selected. Now move to pickup selection.
        setIsPickupMode(true);

        // Clear the search input for the pickup search.
        setDestination('');
        setSelectedPlace(null);
        setSuggestions([]);
        setPlacesError(null);

        // Reset Google Places session.
        sessionTokenRef.current = null;
        lastRequestedQuery.current = '';
      }
    } catch (error) {
      setPlacesError('Unable to retrieve this location.');
    } finally {
      setIsSelecting(false);
    }
  };

  const handleSelectRecentLocation = (item) => {
    const place = {
      placeId: item.placeId,
      name: item.locationName,
      address: item.address,
      latitude: Number(item.latitude),
      longitude: Number(item.longitude),
    };

    // Update Redux
    if (isPickupMode) {
      dispatch(
        setPickupLocation({
          address: place.address,
          latitude: place.latitude,
          longitude: place.longitude,
        })
      );
    } else {
      dispatch(setReduxDestination(place));
    }

    // Update input
    setDestination(place.name);
    setSelectedPlace(place);

    // Clear autocomplete suggestions
    setSuggestions([]);

    // Reset Google Places session
    sessionTokenRef.current = null;
    lastRequestedQuery.current = '';

    // Navigate immediately. The focus effect handles modal dismissal.
    if (isPickupMode) {
      router.push('/parcels-menu-items/order-details');
    } else {
      // Drop-off selected. Now move to pickup selection.
      setIsPickupMode(true);

      setDestination('');
      setSelectedPlace(null);
      setSuggestions([]);
      setPlacesError(null);

      sessionTokenRef.current = null;
      lastRequestedQuery.current = '';
    }
  };

  const handleConfirmPickup = () => {
    if (loading || !location || !hasCoordinates) {
      return;
    }

    dispatch(
      setPickupLocation({
        address: location,
        latitude: pickupLatitude,
        longitude: pickupLongitude,
      })
    );

    router.push('/parcels-menu-items/order-details');
  };

  return (
    <View style={styles.container}>
      {/* Background map */}
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFillObject}
        mapType="standard"
        initialRegion={{
          latitude: latitude ?? -15.4167,
          longitude: longitude ?? 28.2833,
          latitudeDelta: 0.001,
          longitudeDelta: 0.001,
        }}
        onMapReady={zoomIntoLocation}
        onRegionChangeComplete={handleMapMovement}
      />

      <View pointerEvents="none" style={styles.pickupOverlay}>
        {/* Address card above the pin */}
        <View style={styles.addressCardContainer}>
          <View style={styles.addressCard}>
            <Text style={styles.addressTitle}>
              {isPickupMode ? 'Pickup Address' : 'Destination Address'}
            </Text>
            <Text style={styles.addressText}>
              {loading
                ? 'Fetching address...'
                : displayCurrentLocation || 'Location unavailable'}
            </Text>
          </View>
        </View>

        {/* Pin tip aligned with map centre */}
        <View style={styles.pinAnchor}>
          <FontAwesome name="map-pin" size={30} color={COLORS.primary} />
        </View>
      </View>

      {/* Information overlay */}
      <SafeAreaView
        edges={['top']}
        pointerEvents="box-none"
        style={styles.overlay}
      >
        {/* Greeting */}
        <Animated.View
          className="flex-row items-center rounded-full p-2 mb-3"
          style={{
            backgroundColor: '#ffffff',
            borderWidth: 1,
            borderColor: '#EEEEF2',
          }}
        >
          <Animated.View
            className="rounded-full justify-center items-center"
            style={{
              width: wp(12),
              height: wp(12),
              backgroundColor: '#FCE9E7',
              borderWidth: 1,
              borderColor: '#F5D0CC',
            }}
          >
            <FontAwesome name="user" size={20} color={COLORS.primary} />
          </Animated.View>

          <Animated.View className="ml-3 flex-1">
            <Animated.Text
              style={{ opacity: fadeAnim, fontFamily: 'roboto-medium' }}
              className="text-base text-gray-900"
            >
              {text}
            </Animated.Text>

            <Animated.Text
              style={{ opacity: fadeAnim, fontFamily: 'roboto-regular' }}
              className="text-xs text-slate"
            >
              {sub}
            </Animated.Text>
          </Animated.View>

          <Animated.View
            className="mr-2"
            style={{ transform: [{ rotate: waveRotation }] }}
          >
            <MaterialCommunityIcons
              name="hand-wave"
              size={26}
              color={COLORS.primary}
            />
          </Animated.View>
        </Animated.View>
      </SafeAreaView>

      <BottomSheet
        ref={bottomSheetRef}
        index={0}
        snapPoints={snapPoints}
        keyboardBehavior="extend"
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustResize"
        enablePanDownToClose={false}
        enableDismissOnClose={false}
        enableDynamicSizing={false}
        backgroundStyle={styles.bottomSheetBackground}
        handleIndicatorStyle={styles.bottomSheetHandle}
        style={{ zIndex: 10, elevation: 10 }}
      >
        <BottomSheetScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.bottomSheetContent}
          keyboardShouldPersistTaps="always"
          keyboardDismissMode="none"
        >
          {/* Search input */}
          <View
            style={{ backgroundColor: '#F3F4F6' }}
            className="flex-row justify-between items-center w-full rounded-2xl h-[52px] px-4"
          >
            <FontAwesome name="search" size={17} color={COLORS.slate} />

            <BottomSheetTextInput
              placeholder={
                isPickupMode ? 'Search pickup location?' : 'Delivery address?'
              }
              value={destination}
              onChangeText={(value) => {
                setDestination(value);
                setSelectedPlace(null);
              }}
              style={styles.destinationInput}
            />

            <MaterialCommunityIcons
              name="map-outline"
              size={24}
              color={COLORS.slate}
            />
          </View>

          {/* Selected drop-off location */}
          {isPickupMode && (
            <View
              style={{
                marginTop: 15,
                padding: 12,
                backgroundColor: '#F9FAFB',
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#E5E7EB',
              }}
            >
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center">
                  <MaterialCommunityIcons
                    name="map-marker"
                    size={20}
                    color={COLORS.primary}
                  />

                  <Text className="ml-2 text-sm font-bold text-gray-800">
                    Selected Drop-off Location
                  </Text>
                </View>

                <Pressable onPress={handleChangeDropoff}>
                  <Text
                    style={{
                      color: COLORS.primary,
                      fontWeight: 'bold',
                      fontSize: 12,
                    }}
                  >
                    Change
                  </Text>
                </Pressable>
              </View>

              <Text className="text-sm text-gray-600">
                {destinationLocation?.address ||
                  'No drop-off location selected'}
              </Text>
            </View>
          )}

          {/* Google Places suggestions */}
          {isSearching && (
            <Text style={styles.placesStatus}>Searching locations...</Text>
          )}

          {isSelecting && (
            <Text style={styles.placesStatus}>
              Retrieving selected location...
            </Text>
          )}

          {placesError && <Text style={styles.placesError}>{placesError}</Text>}

          {suggestions.length > 0 && (
            <View style={styles.suggestionsContainer}>
              {suggestions.slice(0, 5).map((item) => (
                <Pressable
                  key={item.placeId}
                  style={styles.suggestionItem}
                  disabled={isSelecting}
                  onPress={() => handleSelectPlace(item)}
                >
                  <MaterialCommunityIcons
                    name="map-marker-outline"
                    size={22}
                    color={COLORS.primary}
                  />

                  <View style={{ flex: 1 }}>
                    <Text style={styles.suggestionMainText}>
                      {item.mainText}
                    </Text>

                    <Text style={styles.suggestionSecondaryText}>
                      {item.secondaryText}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          )}

          <Text style={styles.recentTitle}>Recently used locations</Text>

          {isLoadingRecentLocations ? (
            <Text style={styles.placesStatus}>Loading recent locations...</Text>
          ) : recentLocationsError ? (
            <Text style={styles.placesError}>{recentLocationsError}</Text>
          ) : recentLocations.length > 0 ? (
            recentLocations.map((item) => (
              <Pressable
                key={item.id}
                style={styles.suggestionItem}
                onPress={() => handleSelectRecentLocation(item)}
              >
                <MaterialCommunityIcons
                  name="history"
                  size={22}
                  color={COLORS.slate}
                />

                <View style={{ flex: 1 }}>
                  <Text style={styles.suggestionMainText}>
                    {item.locationName}
                  </Text>

                  <Text style={styles.suggestionSecondaryText}>
                    {item.address}
                  </Text>
                </View>
              </Pressable>
            ))
          ) : (
            <Text style={styles.placesStatus}>No recently used locations.</Text>
          )}

          {isPickupMode && (
            <Pressable
              onPress={handleConfirmPickup}
              disabled={loading || !location || !hasCoordinates}
              style={{
                backgroundColor:
                  loading || !location || !hasCoordinates
                    ? '#9CA3AF'
                    : COLORS.primary,
                paddingVertical: 15,
                borderRadius: 12,
                alignItems: 'center',
                marginTop: 20,
                marginBottom: 20,
              }}
            >
              <Text
                style={{
                  color: '#FFFFFF',
                  fontSize: 15,
                  fontWeight: 'bold',
                }}
              >
                Confirm Pickup Location
              </Text>
            </Pressable>
          )}
        </BottomSheetScrollView>
      </BottomSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    paddingHorizontal: 8,
  },

  addressLabel: {
    position: 'absolute',
    top: '51%',
    alignSelf: 'center',
    zIndex: 2,
    maxWidth: '85%',
  },

  pickupMarker: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -21 }, { translateY: -21 }],
    alignItems: 'center',
    zIndex: 2,
  },

  addressCard: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    minWidth: 200,
    maxWidth: 280,
    elevation: 1,
    marginBottom: 0,
  },

  addressTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
  },

  addressText: {
    fontSize: 11,
    color: '#4B5563',
    textAlign: 'center',
    marginTop: 2,
  },

  pickupOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
    elevation: 0,
  },

  pinAnchor: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -12,
  },

  addressCardContainer: {
    position: 'absolute',
    bottom: '50%',
    alignSelf: 'center',
    marginBottom: 12,
  },

  bottomSheetBackground: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
  },

  bottomSheetHandle: {
    backgroundColor: '#D1D5DB',
    width: 70,
  },

  bottomSheetContent: {
    flex: 1,
    paddingHorizontal: 15,
    paddingTop: 12,
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },

  bottomSheetTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 15,
  },

  destinationInput: {
    paddingHorizontal: 14,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#111827',
    width: '78%',
  },

  recentTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginTop: 22,
    marginBottom: 12,
  },

  recentLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
  },

  recentLocationName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },

  recentLocationAddress: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 3,
  },

  emptyRecentLocations: {
    fontSize: 13,
    color: '#9CA3AF',
  },

  placesStatus: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 12,
  },

  placesError: {
    fontSize: 12,
    color: '#DC2626',
    marginTop: 12,
  },

  suggestionsContainer: {
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },

  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
  },

  suggestionMainText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
  },

  suggestionSecondaryText: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 3,
  },
});

export default Index;
