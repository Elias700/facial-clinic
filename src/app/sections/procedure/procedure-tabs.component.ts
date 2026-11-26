import { ChangeDetectionStrategy, Component, ElementRef, computed, input, signal, viewChildren } from '@angular/core';

export interface ProcedureType {
  id: string;
  tab: string;
  title: string;
  text: string;
  points: readonly string[];
}

/**
 * Abas acessíveis (superior × inferior) — `initTabs` + `initTabsHilight` do clone.
 * Setas/Home/End navegam; o marcador desliza sob a aba ativa; o painel novo
 * entra com fade-up e a ilustração destaca a pálpebra correspondente
 * (contornos em linha fina, sem íris nem olho realista).
 */
@Component({
  selector: 'app-procedure-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './procedure-tabs.component.html',
  styleUrl: './procedure-tabs.component.scss',
})
export class ProcedureTabsComponent {
  readonly types = input.required<readonly ProcedureType[]>();
  protected readonly active = signal(0);
  protected readonly activeId = computed(() => this.types()[this.active()]?.id);
  private readonly tabs = viewChildren<ElementRef<HTMLButtonElement>>('tab');

  protected select(index: number, focus = false): void {
    this.active.set(index);
    if (focus) this.tabs()[index]?.nativeElement.focus();
  }

  protected onKey(event: KeyboardEvent): void {
    const count = this.types().length;
    let next: number | null = null;
    if (event.key === 'ArrowRight') next = (this.active() + 1) % count;
    else if (event.key === 'ArrowLeft') next = (this.active() - 1 + count) % count;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;
    if (next === null) return;
    event.preventDefault();
    this.select(next, true);
  }
}
