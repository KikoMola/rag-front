import {
    ChangeDetectionStrategy,
    Component,
    OnInit,
    booleanAttribute,
    inject,
    input,
    output,
    signal,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import type { LucideIconInput } from '@lucide/angular';
import {
    LucideDynamicIcon,
    LucideFolderOpen,
    LucideHeadphones,
    LucideHouse,
    LucideMessageSquare,
    LucideMoon,
    LucideRefreshCw,
    LucideScanText,
    LucideVideo,
} from '@lucide/angular';
import { NgpSwitch, NgpSwitchThumb } from 'ng-primitives/switch';
import { NgpTooltipTrigger } from 'ng-primitives/tooltip';
import { SystemStatusService } from '../../core/services/system-status.service';
import { ThemeService } from '../../core/services/theme.service';
import type { Tone } from '../../shared/ui/tone';
import { Wordmark } from '../../shared/ui/wordmark';

interface NavItem {
    label: string;
    icon: LucideIconInput;
    route: string;
    tone: Tone;
}

/** Menú principal: los separadores del archivador. El de la página abierta se funde con ella. */
@Component({
    selector: 'app-top-nav',
    imports: [RouterLink, RouterLinkActive, LucideDynamicIcon, NgpSwitch, NgpSwitchThumb, NgpTooltipTrigger, Wordmark],
    templateUrl: './top-nav.html',
    styleUrl: './top-nav.css',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class TopNav implements OnInit {
    protected readonly LucideMoon = LucideMoon;
    protected readonly LucideRefreshCw = LucideRefreshCw;

    /** En el móvil los separadores se apilan a todo el ancho en vez de ir en fila. */
    readonly drawer = input(false, { transform: booleanAttribute });
    /** Se emite al pulsar un enlace, para cerrar el panel en el móvil. */
    readonly navigated = output<void>();

    protected readonly theme = inject(ThemeService);
    protected readonly status = inject(SystemStatusService);

    protected readonly navItems = signal<NavItem[]>([
        { label: 'Inicio', icon: LucideHouse, route: '/', tone: 'blue' },
        { label: 'Chat', icon: LucideMessageSquare, route: '/chat', tone: 'pink' },
        { label: 'Colecciones', icon: LucideFolderOpen, route: '/collections', tone: 'yellow' },
        { label: 'OCR', icon: LucideScanText, route: '/ocr', tone: 'green' },
        { label: 'Audio', icon: LucideHeadphones, route: '/tts', tone: 'orange' },
        { label: 'Transcripción', icon: LucideVideo, route: '/transcription', tone: 'lilac' },
    ]);

    ngOnInit(): void {
        // El menú del móvil reutiliza el estado que ya comprobó la barra
        if (!this.drawer() || this.status.state() === 'offline') {
            this.status.check();
        }
    }
}
