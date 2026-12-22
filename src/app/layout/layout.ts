import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LucideDynamicIcon, LucideMenu, LucideX } from '@lucide/angular';
import { NgpDialog, NgpDialogOverlay, NgpDialogTitle, NgpDialogTrigger } from 'ng-primitives/dialog';
import { Wordmark } from '../shared/ui/wordmark';
import { PlayerBar } from './player-bar/player-bar';
import { TopNav } from './top-nav/top-nav';

@Component({
    selector: 'app-layout',
    imports: [
        RouterOutlet,
        TopNav,
        PlayerBar,
        LucideDynamicIcon,
        Wordmark,
        NgpDialog,
        NgpDialogOverlay,
        NgpDialogTitle,
        NgpDialogTrigger,
    ],
    templateUrl: './layout.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'flex h-dvh flex-col bg-desk' },
})
export class Layout {
    protected readonly LucideMenu = LucideMenu;
    protected readonly LucideX = LucideX;
}
