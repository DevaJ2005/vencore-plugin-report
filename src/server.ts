import { createPlugin } from '@vencore/plugin-sdk';
import type { VencoreBackendAPI } from '@vencore/plugin-types';

export default createPlugin({
  async setup(vencore: VencoreBackendAPI) {
    // Optional: hook into contact creation to generate a welcome report automatically,
    // or just listen for debugging purposes.
    vencore.on('contact.created', async (payload: any) => {
      console.log('[Report Plugin] New contact created:', payload);
    });

    await vencore.notify({
      title: 'Report Plugin v1.1.0 — Template Engine',
      type: 'success',
    });
  },
});
