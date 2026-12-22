import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LucideDynamicIcon, LucideMenu } from '@lucide/angular';
import { NgpDialog, NgpDialogOverlay, NgpDialogTitle, NgpDialogTrigger } from 'ng-primitives/dialog';
import { AppButton } from '../shared/ui/button';
import { Wordmark } from '../shared/ui/wordmark';
import { PlayerBar } from './player-bar/player-bar';
import { Sidebar } from './sidebar/sidebar';

@Component({
    selector: 'app-layout',
    imports: [
        RouterOutlet,
        Sidebar,
        PlayerBar,
        LucideDynamicIcon,
        AppButton,
        Wordmark,
        NgpDialog,
        NgpDialogOverlay,
        NgpDialogTitle,
        NgpDialogTrigger,
    ],
    templateUrl: './layout.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Layout {
    protected readonly LucideMenu = LucideMenu;
}
