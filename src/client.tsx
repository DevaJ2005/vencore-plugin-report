// ===================================================================
// Report Plugin — Client Entry Point (v1.1.0)
// React/JSX bundle loaded via eval(import(blobUrl)) in PluginRuntimeContext.
// ===================================================================
import type { VencoreAPI } from './types';
import { ReportsPage }   from './components/ReportsPage';
import { RecentWidget }  from './components/RecentWidget';
import { ContactPanel }  from './components/ContactPanel';

export default {
  setup(vencore: VencoreAPI) {
    const vAPI = vencore;

    // Main reports page — handles all sub-views internally
    vencore.registerPage('/reports', () => <ReportsPage vAPI={vAPI} />);

    // Dashboard widget — last 3 reports
    vencore.registerWidget('recent-reports', () => <RecentWidget vAPI={vAPI} />);

    // Contact detail sidebar panel
    vencore.registerPanel('contact', 'contact-report-panel', () => <ContactPanel vAPI={vAPI} />);
  },
};
