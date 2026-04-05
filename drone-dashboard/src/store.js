import { create } from 'zustand';

export const useDroneStore = create((set) => ({
  pitch: 0,
  roll: 0,
  yaw: 0,
  speed: 0,
  altitude: 0,
  battery: 85, // قيمة افتراضية للبطارية
  wifi: 90,    // قوة إشارة الوايفاي
  status: 'DISCONNECTED', // حالة الطائرة (متصل، في الهواء، هبطت)
  updateTelemetry: (data) => set((state) => ({ ...state, ...data })),
}));