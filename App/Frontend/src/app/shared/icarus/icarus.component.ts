/**
    * @author EliasDH Team
    * @see https://eliasdh.com
    * @since 12/12/2026
**/

import { ChangeDetectionStrategy, Component, DestroyRef, NgZone, PLATFORM_ID, inject } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import settings from '../../../assets/data/icarus.json';

const ICARUS_API = 'https://app.eliasdh.com';
const LOAD_DELAY_MS = 1500;

@Component({
    selector: 'app-icarus',
    standalone: true,
    template: '',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class IcarusComponent {
    private readonly document = inject(DOCUMENT);

    constructor() {
        if (settings.enabled !== true || !isPlatformBrowser(inject(PLATFORM_ID))) return;
        const timer = inject(NgZone).runOutsideAngular(() => setTimeout(() => this.load(), LOAD_DELAY_MS));
        inject(DestroyRef).onDestroy(() => clearTimeout(timer));
    }

    private load(): void {
        if (this.document.querySelector('script[data-icarus]')) return;
        const script = this.document.createElement('script');
        script.src = `${ICARUS_API}/api/v1/icarus/public/widget.js`;
        script.async = true;
        script.dataset['api'] = ICARUS_API;
        script.dataset['icarus'] = '';
        this.document.body.appendChild(script);
    }
}