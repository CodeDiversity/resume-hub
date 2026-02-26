import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Bullet, BulletTemplate } from '../../services/bullets';

interface BulletsState {
  items: Bullet[];
  templates: BulletTemplate[];
  selected: Bullet | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: BulletsState = {
  items: [],
  templates: [],
  selected: null,
  isLoading: false,
  error: null,
};

const bulletsSlice = createSlice({
  name: 'bullets',
  initialState,
  reducers: {
    setBullets: (state, action: PayloadAction<Bullet[]>) => {
      state.items = action.payload;
    },
    addBullet: (state, action: PayloadAction<Bullet>) => {
      state.items.unshift(action.payload);
    },
    updateBullet: (state, action: PayloadAction<Bullet>) => {
      const index = state.items.findIndex((bullet) => bullet.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
      if (state.selected?.id === action.payload.id) {
        state.selected = action.payload;
      }
    },
    removeBullet: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((bullet) => bullet.id !== action.payload);
      if (state.selected?.id === action.payload) {
        state.selected = null;
      }
    },
    setSelectedBullet: (state, action: PayloadAction<Bullet | null>) => {
      state.selected = action.payload;
    },
    setTemplates: (state, action: PayloadAction<BulletTemplate[]>) => {
      state.templates = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  setBullets,
  addBullet,
  updateBullet,
  removeBullet,
  setSelectedBullet,
  setTemplates,
  setLoading,
  setError,
} = bulletsSlice.actions;
export default bulletsSlice.reducer;
