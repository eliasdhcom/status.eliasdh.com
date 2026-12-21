/**
    * @author EliasDH Team
    * @see https://eliasdh.com
    * @since 11/02/2026
**/

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

import { TranslatePipe } from "@ngx-translate/core";

@Component({
    selector: 'app-loading-spinner',
    templateUrl: './loading-spinner.component.html',
    styleUrls: ['./loading-spinner.component.css'],
    imports: [TranslatePipe],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: true
})

export class LoadingSpinnerComponent {
    @Input() messageKey: string = '';
    @Input() overlay: boolean = false;
}