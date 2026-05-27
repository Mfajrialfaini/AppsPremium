import api from './api';
import type { ApiResponse, LicenseKey } from '../types';

export const licenseKeyService = {
  // Get my purchased licenses
  getMyLicenses: async (): Promise<LicenseKey[]> => {
    const res = await api.get<ApiResponse<LicenseKey[]>>('/license-keys/my-licenses');
    return res.data.data;
  },

  // Reveal full license key
  revealKey: async (licenseKeyId: string): Promise<LicenseKey & { keyValue: string }> => {
    const res = await api.get<ApiResponse<LicenseKey & { keyValue: string }>>(`/license-keys/${licenseKeyId}/reveal`);
    return res.data.data;
  },
};
