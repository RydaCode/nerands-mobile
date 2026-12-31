import { configureStore } from '@reduxjs/toolkit';

import authReducer from './slices/authSlice';
import cartReducer from './slices/CartSlice';
import CustomOrdersCartReducer from './slices/CustomOrdersCartSlice';
import deliveryReducer from './slices/DeliverySlice';
import locationReducer from './slices/locationSlice';
import notificationReducer from './slices/notificationSlice';
import parcelReducer from './slices/parcelSlice';
import permissionsReducer from './slices/permissionsSlice';

const store = configureStore({
  reducer: {
    location: locationReducer,
    cart: cartReducer,
    auth: authReducer,
    permissions: permissionsReducer,
    delivery: deliveryReducer,
    customcart: CustomOrdersCartReducer,
    notifications: notificationReducer,
    parcel: parcelReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
      immutableCheck: false,
    }),

  devTools: process.env.NODE_ENV !== 'production',
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
