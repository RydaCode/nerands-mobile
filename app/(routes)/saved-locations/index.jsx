import {
  FontAwesome,
  FontAwesome5,
  FontAwesome6,
  Ionicons,
} from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

import MainHeader from '../../../components/MainHeader';
import { COLORS } from '../../../constants/constants';
import useApi from '../../../hook/useApi';
import { formatDate } from '../../../utils/formatDateTime';
import { toast } from '../../../utils/toast';

const Index = () => {
  const router = useRouter();

  // Redux
  const { user_id } = useSelector((state) => state.auth);

  const {
    latitude,
    longitude,
    displayCurrentLocation,
    locationServicesEnabled,
  } = useSelector((state) => state.location);

  // API: Fetch saved locations
  const { data, error, isLoading, get } = useApi();

  // API: Save location
  const { isLoading: saveLocationLoading, post } = useApi(
    '/users/save_location'
  );

  // API: Update location
  const { isLoading: updateLocationLoading, patch } = useApi(
    '/users/update_location'
  );

  // API: Delete location
  const { del } = useApi('/users/delete_location');

  // Local states
  const [openSaveLocation, setOpenSaveLocation] = useState(false);
  const [openUpdateLocation, setOpenUpdateLocation] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [changeCoordinates, setChangeCoordinates] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [openDeleteLocation, setOpenDeleteLocation] = useState(false);
  const [selectedDeleteLocation, setSelectedDeleteLocation] = useState(null);
  const [deleteLocationLoading, setDeleteLocationLoading] = useState(false);

  const [formData, setFormData] = useState({
    location_name: '',
    store_latitude: null,
    store_longitude: null,
  });

  const savedLocations = data?.locations || [];

  // Update coordinates whenever current location changes
  useEffect(() => {
    if (latitude != null && longitude != null) {
      setFormData((prev) => ({
        ...prev,
        store_latitude: latitude,
        store_longitude: longitude,
      }));
    }
  }, [latitude, longitude]);

  // Fetch saved locations
  useEffect(() => {
    get('/users/saved_locations/me');
  }, []);

  // Close save location modal
  const closeSaveLocation = () => {
    if (saveLocationLoading) return;

    setOpenSaveLocation(false);
    setErrorMessage('');

    setFormData((prev) => ({
      ...prev,
      location_name: '',
    }));
  };

  // Save current location
  const saveCurrentLocation = async () => {
    const payload = {
      user_id,
      location_name: formData.location_name.trim(),
      latitude: formData.store_latitude,
      longitude: formData.store_longitude,
    };

    try {
      setErrorMessage('');

      // Validate required fields
      if (
        !payload.user_id ||
        !payload.location_name ||
        payload.latitude == null ||
        payload.longitude == null
      ) {
        const message = 'Please fill in all required fields.';

        toast.error(message);
        setErrorMessage(message);
        return;
      }
      setDeleteLocationLoading(true);
      // Trigger API request
      const res = await post(payload);

      // Support either Axios response or response.data
      const responseData = res?.data ?? res;

      if (responseData?.success === true) {
        const message = responseData.message || 'Location saved successfully.';

        toast.success(message);

        setOpenSaveLocation(false);

        setFormData((prev) => ({
          ...prev,
          location_name: '',
        }));

        setErrorMessage('');

        // Refresh saved locations
        get('/users/saved_locations/me');
      } else {
        const message = responseData?.message || 'Something went wrong.';

        toast.error(message);
        setErrorMessage(message);
      }
    } catch (err) {
      setDeleteLocationLoading(false);
      console.error('Save location error:', err);

      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Unable to save location. Please try again.';

      toast.error(message);
      setErrorMessage(message);
    } finally {
      setDeleteLocationLoading(false);
    }
  };

  const closeUpdateLocation = () => {
    setOpenUpdateLocation(false);
    setErrorMessage('');
  };

  // Update location
  const updateCurrentLocation = async () => {
    const payload = {
      user_id,
      location_id: selectedLocation?.location_id,
      location_name: formData.location_name.trim(),

      latitude: changeCoordinates ? latitude : selectedLocation?.latitude,

      longitude: changeCoordinates ? longitude : selectedLocation?.longitude,
    };

    // Continue with your validation and API request...
    // Continue with your validation and API request...
    try {
      setErrorMessage('');

      // Validate required fields
      if (
        !payload.user_id ||
        !payload.location_name ||
        payload.latitude == null ||
        payload.longitude == null
      ) {
        const message = 'Please fill in all required fields.';

        toast.error(message);
        setErrorMessage(message);
        return;
      }

      // Trigger API request
      const res = await patch(payload);

      // Support either Axios response or response.data
      const responseData = res?.data ?? res;

      if (responseData?.success === true) {
        const message =
          responseData.message || 'Location updated successfully.';

        toast.success(message);

        setOpenUpdateLocation(false);

        setFormData((prev) => ({
          ...prev,
          location_name: '',
        }));

        setErrorMessage('');

        // Refresh saved locations
        get('/users/saved_locations/me');
      } else {
        const message = responseData?.message || 'Something went wrong.';

        toast.error(message);
        setErrorMessage(message);
      }
    } catch (err) {
      console.error('Update location error:', err);

      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Unable to update location. Please try again.';

      toast.error(message);
      setErrorMessage(message);
    }
  };

  const deleteUserLocation = async () => {
    if (!selectedDeleteLocation?.location_id) {
      return;
    }

    Alert.alert(
      'Delete Location',
      `Are you sure you want to delete "${selectedDeleteLocation.location_name}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setDeleteLocationLoading(true);
              setErrorMessage('');

              const res = await del({
                location_id: selectedDeleteLocation.location_id,
              });

              const responseData = res?.data ?? res;

              if (responseData?.success === true) {
                const message =
                  responseData.message || 'Location deleted successfully.';

                toast.success(message);

                setOpenDeleteLocation(false);
                setSelectedDeleteLocation(null);
                setErrorMessage('');

                get('/users/saved_locations/me');
              } else {
                const message =
                  responseData?.message || 'Unable to delete location.';

                toast.error(message);
                setErrorMessage(message);
              }
            } catch (error) {
              console.error('Delete location error:', error);

              const message =
                error?.response?.data?.message || 'Unable to delete location.';

              toast.error(message);
              setErrorMessage(message);
            } finally {
              setDeleteLocationLoading(false);
            }
          },
        },
      ]
    );
  };

  // Render individual saved location
  const renderLocationItem = ({ item }) => (
    <View className="w-full mt-4">
      <View className="flex-row justify-between items-center w-full">
        {/* Location information */}
        <TouchableOpacity
          style={{ width: '69%' }}
          className="flex-row justify-start items-center"
          activeOpacity={0.7}
        >
          <View
            style={{
              width: 45,
              height: 45,
              borderColor: COLORS.slate,
            }}
            className="rounded-full border-2 p-3 justify-center items-center"
          >
            <Ionicons name="location-sharp" size={16} color={COLORS.green1} />
          </View>

          <View className="ml-2 flex-1">
            <Text className="text-base" numberOfLines={1}>
              {item?.location_name}
            </Text>

            <Text className="text-sm text-slate">
              Saved on: {formatDate(item?.save_date_time)}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Location actions */}
        <View
          style={{ width: '26%' }}
          className="flex-row justify-between items-center"
        >
          {/* Edit */}
          <TouchableOpacity
            style={{
              height: 35,
              width: 35,
              borderColor: COLORS.lavender,
            }}
            className="rounded-full border-2 justify-center items-center p-1"
            activeOpacity={0.7}
            accessibilityLabel="Edit location"
            onPress={() => {
              setSelectedLocation(item);

              setFormData({
                location_name: item.location_name,
                store_latitude: item.latitude,
                store_longitude: item.longitude,
              });

              setChangeCoordinates(false);
              setErrorMessage('');
              setOpenUpdateLocation(true);
            }}
          >
            <FontAwesome6 name="pencil" color={COLORS.green1} size={16} />
          </TouchableOpacity>

          {/* Delete */}
          <TouchableOpacity
            style={{
              height: 35,
              width: 35,
              borderColor: COLORS.lavender,
            }}
            className="rounded-full border-2 p-1 justify-center items-center"
            activeOpacity={0.7}
            accessibilityLabel="Delete location"
            onPress={() => {
              setSelectedDeleteLocation(item);
              setOpenDeleteLocation(true);
              setErrorMessage('');
            }}
          >
            <FontAwesome5 name="trash" color={COLORS.red} size={16} />
          </TouchableOpacity>
        </View>
      </View>
      <View className="w-full flex-row justify-center mt-1 bg-grey_bg rounded-lg px-2 py-1">
        <Text className="text-sm text-slate mr-3">
          Latitude: [{item?.latitude}]
        </Text>
        <Text className="text-sm text-slate ml-3">
          Longitude: [{item?.longitude}]
        </Text>
      </View>
      {/* Divider */}
      <View
        style={{ height: 1 }}
        className="bg-lavender my-2 w-full rounded-full"
      />
    </View>
  );

  // List header
  const ListHeader = () => (
    <View className="w-full">
      <Text
        className="text-slate text-sm mt-3 mb-4"
        style={{ fontFamily: 'roboto-medium' }}
      >
        Tap the button below to save your current location.
      </Text>

      <TouchableOpacity
        className="bg-primary elevation-md mb-8 rounded justify-center items-center py-3"
        onPress={() => {
          setErrorMessage('');
          setOpenSaveLocation(true);
        }}
        activeOpacity={0.8}
      >
        <Text
          className="text-white text-xl"
          style={{ fontFamily: 'roboto-medium' }}
        >
          Save Location
        </Text>
      </TouchableOpacity>

      <Text
        className="text-slate text-sm mt-3 mb-4"
        style={{ fontFamily: 'roboto-medium' }}
      >
        You have {savedLocations.length} saved location
        {savedLocations.length !== 1 ? 's' : ''}.
      </Text>
    </View>
  );

  // Empty list component
  const EmptyList = () => {
    if (isLoading) {
      return (
        <View className="flex-1 justify-center items-center py-10">
          <ActivityIndicator size="large" color={COLORS.green1} />

          <Text className="text-slate mt-3">Loading saved locations...</Text>
        </View>
      );
    }

    if (error) {
      return (
        <View className="flex-1 justify-center items-center py-10">
          <Ionicons name="alert-circle-outline" size={40} color={COLORS.red} />

          <Text className="text-slate mt-2 text-center">
            Unable to load saved locations.
          </Text>

          <TouchableOpacity
            onPress={() => get('/users/saved_locations/me')}
            className="mt-4 bg-primary rounded px-5 py-2"
          >
            <Text className="text-white">Try Again</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View className="flex-1 justify-center items-center py-10">
        <Ionicons name="location-outline" size={45} color={COLORS.slate} />

        <Text className="text-slate mt-3 text-base">
          No saved locations found.
        </Text>

        <Text className="text-slate text-sm mt-1">
          Save your current location to get started.
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white relative">
      {/* Header */}
      <View className="px-2">
        <MainHeader
          header_name="Saved Locations"
          fontFamily="roboto-medium"
          textStyles="text-2xl text-black"
        />
      </View>

      {/* Saved locations */}
      <View className="flex-1 w-full mt-4 px-2">
        <FlatList
          data={savedLocations}
          keyExtractor={(item) => item.location_id.toString()}
          renderItem={renderLocationItem}
          ListHeaderComponent={ListHeader}
          ListEmptyComponent={EmptyList}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            paddingBottom: 20,
          }}
          refreshing={isLoading && savedLocations.length > 0}
          onRefresh={() => get('/users/saved_locations/me')}
        />
      </View>

      {/* Save Location Modal */}
      {openSaveLocation && (
        <View className="absolute inset-0 justify-center items-center px-2">
          {/* Modal backdrop */}
          <Pressable
            className="absolute inset-0 bg-transparentBlack"
            onPress={closeSaveLocation}
          />

          {/* Modal content */}
          <View className="bg-white w-full rounded p-3 elevation-lg">
            {/* Modal header */}
            <View className="w-full flex-row items-center justify-between mb-4">
              <View className="flex-row justify-center items-center">
                <Ionicons
                  name="location-sharp"
                  size={20}
                  color={COLORS.green1}
                />

                <Text
                  className="text-lg ml-1"
                  style={{ fontFamily: 'roboto-medium' }}
                >
                  Save Location
                </Text>
              </View>

              <TouchableOpacity
                className="rounded-full bg-grey_bg justify-center items-center"
                style={{
                  height: 30,
                  width: 30,
                }}
                onPress={closeSaveLocation}
                disabled={saveLocationLoading}
              >
                <FontAwesome name="times" size={15} color="red" />
              </TouchableOpacity>
            </View>

            {/* Location name */}
            <TextInput
              style={{ fontFamily: 'roboto' }}
              className="w-full rounded border border-lavender mb-3 text-lg text-black px-3 py-3"
              placeholder="Location name"
              placeholderTextColor={COLORS.slate}
              value={formData.location_name}
              onChangeText={(text) => {
                setFormData((prev) => ({
                  ...prev,
                  location_name: text,
                }));

                setErrorMessage('');
              }}
              autoCorrect={false}
              autoFocus
              editable={!saveLocationLoading}
              returnKeyType="done"
              maxLength={50}
            />

            {/* Current coordinates status */}
            {formData.store_latitude == null ||
            formData.store_longitude == null ? (
              <Text className="text-red text-sm mt-2">
                Current location coordinates are unavailable.
              </Text>
            ) : null}

            {/* Error message */}
            {errorMessage ? (
              <View className="w-full justify-center items-center">
                <Text className="text-red mb-2 mt-2 text-sm text-center">
                  {errorMessage}
                </Text>
              </View>
            ) : null}

            {/* Save button */}
            <TouchableOpacity
              className="w-full bg-primary elevation-md rounded justify-center items-center py-3 mt-3"
              onPress={saveCurrentLocation}
              disabled={saveLocationLoading}
              activeOpacity={0.8}
            >
              {saveLocationLoading ? (
                <ActivityIndicator color="white" size={25} />
              ) : (
                <Text
                  className="text-white text-xl"
                  style={{ fontFamily: 'roboto-medium' }}
                >
                  Save
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Update Location Modal */}
      {/* Update Location Modal */}
      {openUpdateLocation && (
        <View className="absolute inset-0 justify-center items-center px-2">
          {/* Modal backdrop */}
          <Pressable
            className="absolute inset-0 bg-transparentBlack"
            onPress={closeUpdateLocation}
            disabled={updateLocationLoading}
          />

          {/* Modal content */}
          <View className="bg-white w-full rounded p-3 elevation-lg">
            {/* Modal header */}
            <View className="w-full flex-row items-center justify-between mb-4">
              <View className="flex-row justify-center items-center">
                <Ionicons
                  name="location-sharp"
                  size={20}
                  color={COLORS.green1}
                />

                <Text
                  className="text-lg ml-1"
                  style={{ fontFamily: 'roboto-medium' }}
                >
                  Update Location
                </Text>
              </View>

              <TouchableOpacity
                className="rounded-full bg-grey_bg justify-center items-center"
                style={{ height: 30, width: 30 }}
                onPress={closeUpdateLocation}
                disabled={updateLocationLoading}
              >
                <FontAwesome name="times" size={15} color="red" />
              </TouchableOpacity>
            </View>

            {/* Location name */}
            <TextInput
              style={{ fontFamily: 'roboto' }}
              className="w-full rounded border border-lavender mb-3 text-lg text-black px-3 py-3"
              placeholder="Location name"
              placeholderTextColor={COLORS.slate}
              value={formData.location_name}
              onChangeText={(text) => {
                setFormData((prev) => ({
                  ...prev,
                  location_name: text,
                }));

                setErrorMessage('');
              }}
              autoCorrect={false}
              autoFocus
              editable={!updateLocationLoading}
              returnKeyType="done"
              maxLength={50}
            />

            <View className="mb-3">
              <Text
                className="text-base mb-2"
                style={{ fontFamily: 'roboto-medium' }}
              >
                What would you like to update?
              </Text>

              <TouchableOpacity
                className="flex-row items-center mb-3"
                onPress={() => setChangeCoordinates(false)}
              >
                <Ionicons
                  name={
                    changeCoordinates ? 'radio-button-off' : 'radio-button-on'
                  }
                  size={20}
                  color={COLORS.green1}
                />
                <View className="ml-2">
                  <Text className="text-black">Edit location name only</Text>
                  <Text className="text-slate text-xs">
                    Keep existing coordinates.
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                className="flex-row items-center"
                onPress={() => setChangeCoordinates(true)}
              >
                <Ionicons
                  name={
                    changeCoordinates ? 'radio-button-on' : 'radio-button-off'
                  }
                  size={20}
                  color={COLORS.green1}
                />
                <View className="ml-2">
                  <Text className="text-black">Use my current location</Text>
                  <Text className="text-slate text-xs">
                    Replace existing coordinates with current GPS coordinates.
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* Error message */}
            {errorMessage ? (
              <View className="w-full justify-center items-center">
                <Text className="text-red mb-2 mt-2 text-sm text-center">
                  {errorMessage}
                </Text>
              </View>
            ) : null}

            {/* Update button */}
            <TouchableOpacity
              className="w-full bg-primary elevation-md rounded justify-center items-center py-3 mt-3"
              onPress={updateCurrentLocation}
              disabled={updateLocationLoading}
              activeOpacity={0.8}
            >
              {updateLocationLoading ? (
                <ActivityIndicator color="white" size={25} />
              ) : (
                <Text
                  className="text-white text-xl"
                  style={{ fontFamily: 'roboto-medium' }}
                >
                  Update
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Delete Location Modal */}
      {openDeleteLocation && (
        <View className="absolute inset-0 justify-center items-center px-3">
          {/* Modal backdrop */}
          <Pressable
            className="absolute inset-0 bg-transparentBlack"
            onPress={() => setOpenDeleteLocation(false)}
            disabled={deleteLocationLoading}
          />

          {/* Modal content */}
          <View className="bg-white w-full rounded-lg p-4 elevation-lg">
            {/* Modal header */}
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-row items-center">
                <Ionicons name="warning-outline" size={22} color={COLORS.red} />

                <Text
                  className="text-lg ml-2"
                  style={{ fontFamily: 'roboto-medium' }}
                >
                  Delete Location
                </Text>
              </View>

              <TouchableOpacity
                className="rounded-full bg-grey_bg justify-center items-center"
                style={{ height: 30, width: 30 }}
                onPress={() => setOpenDeleteLocation(false)}
                disabled={deleteLocationLoading}
              >
                <FontAwesome name="times" size={15} color="red" />
              </TouchableOpacity>
            </View>

            {/* Confirmation message */}
            <Text
              className="text-base text-slate mb-3"
              style={{ fontFamily: 'roboto' }}
            >
              Are you sure you want to delete this saved location?
            </Text>

            {/* Selected location */}
            <View className="bg-grey_bg rounded-md p-3 mb-3 flex-row items-center">
              <Ionicons name="location-sharp" size={22} color={COLORS.green1} />

              <Text
                className="text-black text-base ml-2 flex-1"
                style={{ fontFamily: 'roboto-medium' }}
              >
                {selectedDeleteLocation?.location_name}
              </Text>
            </View>

            <Text className="text-red text-sm mb-4">
              This action cannot be undone.
            </Text>

            {/* Error message */}
            {errorMessage ? (
              <Text className="text-red text-sm text-center mb-3">
                {errorMessage}
              </Text>
            ) : null}

            {/* Action buttons */}
            <View className="flex-row items-center gap-3">
              {/* Cancel */}
              <TouchableOpacity
                className="flex-1 bg-grey_bg rounded justify-center items-center py-3"
                onPress={() => setOpenDeleteLocation(false)}
                disabled={deleteLocationLoading}
              >
                <Text className="text-black text-base">Cancel</Text>
              </TouchableOpacity>

              {/* Delete */}
              <TouchableOpacity
                className="flex-1 bg-red rounded justify-center items-center py-3"
                onPress={deleteUserLocation}
                disabled={deleteLocationLoading}
                activeOpacity={0.8}
              >
                {deleteLocationLoading ? (
                  <ActivityIndicator color="white" size={22} />
                ) : (
                  <Text
                    className="text-white text-base"
                    style={{ fontFamily: 'roboto-medium' }}
                  >
                    Delete
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

export default Index;
