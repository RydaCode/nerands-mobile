import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // User's current GPS location
  location: null,
  latitude: null,
  longitude: null,

  // Confirmed parcel pickup location
  pickupLocation: null,

  // Parcel destination
  destination: null,

  // Location services
  locationServicesEnabled: false,
  displayCurrentLocation: 'Fetching location...',
  loading: false,
  error: null,
};

const locationSlice = createSlice({
  name: 'location',
  initialState,

  reducers: {
    // Pickup location
    startFetchingLocation(state) {
      state.loading = true;
      state.error = null;
      state.displayCurrentLocation = 'Fetching location...';
    },

    setLocation(state, action) {
      state.location = action.payload.location;
      state.latitude = action.payload.latitude;
      state.longitude = action.payload.longitude;
      state.loading = false;
      state.error = null;
      state.displayCurrentLocation = `Location: ${action.payload.location}`;
    },

    // Destination location
    setDestination(state, action) {
      state.destination = action.payload;
    },

    clearDestination(state) {
      state.destination = null;
    },

    // Location services
    setLocationServicesEnabled(state, action) {
      state.locationServicesEnabled = action.payload;
    },

    setDisplayCurrentLocation(state, action) {
      state.displayCurrentLocation = action.payload;
    },

    setLocationError(state, action) {
      state.loading = false;
      state.error = action.payload;
      state.displayCurrentLocation = 'Location unavailable';
    },

    setPickupLocation(state, action) {
      state.pickupLocation = action.payload;
    },
  },
});

export const {
  startFetchingLocation,
  setLocation,
  setDestination,
  clearDestination,
  setLocationServicesEnabled,
  setDisplayCurrentLocation,
  setLocationError,
  setPickupLocation,
} = locationSlice.actions;

export default locationSlice.reducer;
