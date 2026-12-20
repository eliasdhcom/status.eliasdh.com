/**
    * @author EliasDH Team
    * @see https://eliasdh.com
    * @since 19/11/2026
**/

import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ServiceSlug } from './service-catalog';

interface MailRow {
    initial: string;
    name: string;
    color: string;
    width: number;
    time: string;
}

interface DomainRow {
    tld: string;
    free: boolean;
}

@Component({
    selector: 'app-service-diagram',
    templateUrl: './service-diagram.component.html',
    styleUrls: ['./service-diagram.component.css'],
    imports: [TranslatePipe],
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush
})

export class ServiceDiagramComponent {
    private readonly translate = inject(TranslateService);

    readonly kind = input.required<ServiceSlug>();
    readonly bare = input<boolean>(false);

    readonly mailRows: MailRow[] = [
        { initial: 'S', name: 'Sarah', color: '#e8833a', width: 118, time: '09:41' },
        { initial: 'B', name: 'Bram', color: '#4f94f0', width: 92, time: '09:12' },
        { initial: 'L', name: 'Lotte', color: '#2fa36b', width: 132, time: '08:55' },
        { initial: 'K', name: 'Kim', color: '#9b6ad6', width: 80, time: '08:30' }
    ];

    readonly domainRows: DomainRow[] = [
        { tld: '.be', free: true },
        { tld: '.com', free: true },
        { tld: '.eu', free: false },
        { tld: '.shop', free: true }
    ];

    readonly chartBars = [58, 74, 66, 92, 80, 112];

    readonly dnsRows = [
        { type: 'A', value: '203.0.113.10' },
        { type: 'MX', value: '10 mail' },
        { type: 'TXT', value: 'v=spf1 …' },
        { type: 'CNAME', value: 'www' }
    ];

    readonly mcpTools = ['list_invoices', 'get_customer', 'search_customers', 'revenue_summary'];

    readonly qrFinders = [{ x: 55, y: 74 }, { x: 139, y: 74 }, { x: 55, y: 158 }];

    readonly qrModules = ServiceDiagramComponent.buildQrModules();

    readonly qrBars = [30, 42, 26, 48, 56, 40, 66];

    readonly netCables = ['M64 54V128', 'M64 128H220', 'M182 128V200H110V262', 'M220 128V262', 'M258 128V200H330V262'];

    readonly netPorts = Array.from({ length: 24 }, (_, i) => ({ x: 182 + (i % 12) * 8 + Math.floor((i % 12) / 6) * 2, y: 121 + Math.floor(i / 12) * 8 }));

    readonly netAps = [110, 220, 330];

    readonly netRows = [
        { key: 'STAFF', count: 18, cls: 'sd-accent' },
        { key: 'GUESTS', count: 24, cls: 'net-guest' },
        { key: 'REGISTER', count: 2, cls: 'sd-ok' }
    ];

    private static buildQrModules(): { x: number; y: number }[] {
        const size = 21;
        const inFinder = (c: number, r: number) => (c < 8 && r < 8) || (c > 12 && r < 8) || (c < 8 && r > 12);
        const modules: { x: number; y: number }[] = [];
        let seed = 7;
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                seed = (seed * 1103515245 + 12345) % 2147483648;
                if (inFinder(c, r) || seed % 100 >= 52) continue;
                modules.push({ x: 58 + c * 6, y: 77 + r * 6 });
            }
        }
        return modules;
    }

    domain(): string {
        const value = this.translate.instant('SERVICES.DIAGRAM.DOMAIN');
        return value && value !== 'SERVICES.DIAGRAM.DOMAIN' ? value : 'jouwbedrijf';
    }

    domainWidth(): number {
        return Math.round(this.domain().length * 7.3);
    }

    readonly label = computed(() => `SERVICES.${this.kind().toUpperCase()}.NAME`);
}