import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type SenderDetails = {
  useAccountDetails: boolean;
  name: string;
  phone: string;
};

type RecipientDetails = {
  name: string;
  phone: string;
};

type PackageDetails = {
  category: string;
  categoryDescription: string;
  size: string;
};

type ParcelState = {
  sender: SenderDetails;
  recipient: RecipientDetails;
  package: PackageDetails;
};

const initialState: ParcelState = {
  sender: {
    useAccountDetails: true,
    name: '',
    phone: '',
  },
  recipient: {
    name: '',
    phone: '',
  },
  package: {
    category: '',
    categoryDescription: '',
    size: '',
  },
};

const parcelSlice = createSlice({
  name: 'parcel',
  initialState,
  reducers: {
    setUseAccountDetails: (state, action: PayloadAction<boolean>) => {
      state.sender.useAccountDetails = action.payload;
    },

    setSenderDetails: (
      state,
      action: PayloadAction<Partial<Pick<SenderDetails, 'name' | 'phone'>>>
    ) => {
      Object.assign(state.sender, action.payload);
    },

    setRecipientDetails: (
      state,
      action: PayloadAction<Partial<RecipientDetails>>
    ) => {
      Object.assign(state.recipient, action.payload);
    },

    setPackageCategory: (state, action: PayloadAction<string>) => {
      state.package.category = action.payload;
      if (action.payload !== 'Other') {
        state.package.categoryDescription = '';
      }
    },

    setCategoryDescription: (state, action: PayloadAction<string>) => {
      state.package.categoryDescription = action.payload;
    },

    setPackageSize: (state, action: PayloadAction<string>) => {
      state.package.size = action.payload;
    },

    resetParcelDetails: () => initialState,
  },
});

export const {
  setUseAccountDetails,
  setSenderDetails,
  setRecipientDetails,
  setPackageCategory,
  setCategoryDescription,
  setPackageSize,
  resetParcelDetails,
} = parcelSlice.actions;

export default parcelSlice.reducer;
