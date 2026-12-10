import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';

/** Retirada lógica, independiente de SMTP. La BD serializa con las acciones manuales. */
export class LimpiezaArchivados {
  private readonly logger = new Logger('LimpiezaArchivados');
  private timer?: ReturnType<typeof setInterval>;
  private ejecutando = false;
  private detenido = false;
  constructor(private readonly db: DataSource) {}
  iniciar(): void {
    if (process.env.ARCHIVE_AUTO_PURGE !== 'true' || this.timer) return;
    this.timer = setInterval(() => void this.ciclo(), 3600000);
    this.timer.unref?.();
    void this.ciclo();
  }
  detener(): void { this.detenido = true; if (this.timer) clearInterval(this.timer); }
  private async ciclo(): Promise<void> {
    if (this.ejecutando || this.detenido) return;
    this.ejecutando = true;
    try {
      const [r] = await this.db.query('SELECT public.wb_purgar_archivados() AS total');
      if (Number(r?.total) > 0) this.logger.log(`Elementos retirados por retención: ${r.total}`);
    } catch { this.logger.warn('Limpieza de archivados no completada; revisar migración 007 y permisos.'); }
    finally { this.ejecutando = false; }
  }
}
