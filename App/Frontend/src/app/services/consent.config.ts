/**
    * @author EliasDH Team
    * @see https://eliasdh.com
    * @since 13/11/2026
**/

import type { ConsentConfig } from './consent.service';

export const CONSENT_CONFIG: ConsentConfig = {
    store: ['language', 'theme'],
    optionalKeys: ['language', 'theme'],
    stats: true,
    settingsButton: false
};