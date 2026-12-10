import { validarContrasena,validarNombres } from '../common/contrasena-a8';
import { LimpiezaArchivados } from '../common/limpieza-archivados';
import { CorreosA6 } from '../common/correos-a6';
import { compare, hash } from 'bcryptjs';
import { HttpException, HttpStatus, Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { Tablero } from './tablero.entity';
import { Usuario } from '../usuarios/usuario.entity';
import { MiembroTablero, RolMiembro } from '../miembros/miembro-tablero.entity';
import { Lista } from '../listas/lista.entity';
import { Tarjeta } from '../tarjetas/tarjeta.entity';
import { Comentario } from '../tarjetas/comentario.entity';
import { Etiqueta } from '../etiquetas/etiqueta.entity';
import { aTarjetaDto, aUsuarioPublico } from '../tarjetas/tarjeta.mapper';
import { CrearTableroDto } from './dto/crear-tablero.dto';
import { RenombrarTableroDto } from './dto/renombrar-tablero.dto';
import { ConsultaTableroDto } from './dto/consulta-tablero.dto';
import { PermisosService, SOLO_ADMIN, EDITORES } from '../common/permisos.service';
import { HistorialService } from '../historial/historial.service';
import { requerirTexto } from '../common/texto';

@Injectable()
export class TablerosService implements OnModuleInit,OnModuleDestroy {
  private correos?:CorreosA6;
  private limpieza?: LimpiezaArchivados;
  onModuleInit(){this.correos=new CorreosA6(this.dataSource);this.correos.iniciar();this.limpieza=new LimpiezaArchivados(this.dataSource);this.limpieza.iniciar();}
  onModuleDestroy(){this.correos?.detener();this.limpieza?.detener();}
  constructor(
    @InjectRepository(Tablero) private readonly tableros: Repository<Tablero>,
    @InjectRepository(MiembroTablero) private readonly miembros: Repository<MiembroTablero>,
    @InjectRepository(Lista) private readonly listas: Repository<Lista>,
    @InjectRepository(Tarjeta) private readonly tarjetas: Repository<Tarjeta>,
    @InjectRepository(Comentario) private readonly comentarios: Repository<Comentario>,
    @InjectRepository(Etiqueta) private readonly etiquetas: Repository<Etiqueta>,
    private readonly dataSource: DataSource,
    private readonly permisos: PermisosService,
    private readonly historial: HistorialService,
  ) {}

  /** Tableros donde el usuario es miembro. Por defecto solo los activos (RN: archivados se conservan pero no se listan). */
  async listarPorUsuario(usuarioId: number, archivados = false) {
    const membresias = await this.miembros.find({
      where: { usuarioId, tablero: { archivado: archivados } },
      relations: { tablero: { miembros: { usuario: true } } },
      order: { tablero: { nombre: 'ASC' } },
    });
    return membresias.filter(m => !m.tablero.purgado && (!m.tablero.eliminado || m.rol === RolMiembro.ADMIN)).map((membresia) => ({
      id: membresia.tablero.id,
      nombre: membresia.tablero.nombre,
      archivado: membresia.tablero.archivado,
      eliminado: membresia.tablero.eliminado,
      rol: membresia.rol,
      miembros: (membresia.tablero.miembros ?? []).map(m=>({usuarioId:m.usuario.id,nombre:m.usuario.nombre,email:m.usuario.email,rol:m.rol})),
      creadoEn: membresia.tablero.creadoEn,
    }));
  }

  crear(usuarioId: number, datos: CrearTableroDto) {
    const nombre = requerirTexto(datos.nombre, 'El nombre del tablero es obligatorio');
    return this.dataSource.transaction(async (manager) => {
      const creador = await manager.findOne(Usuario, { where: { id: usuarioId } });
      if (!creador) {
        throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
      }
      const tablero = await manager.save(manager.create(Tablero, { nombre, creador }));
      // RN: el creador queda como administrador.
      await manager.save(
        manager.create(MiembroTablero, { usuario: creador, tablero, rol: RolMiembro.ADMIN }),
      );
      await this.historial.registrar(manager, tablero.id, usuarioId, `creó el tablero "${nombre}"`);
      return { id: tablero.id, nombre: tablero.nombre, archivado: false, rol: RolMiembro.ADMIN };
    });
  }

  async renombrar(tableroId: number, usuarioId: number, datos: RenombrarTableroDto) {
    const nombre = requerirTexto(datos.nombre, 'El nombre del tablero es obligatorio');
    await this.permisos.exigirRol(usuarioId, tableroId, SOLO_ADMIN);
    return this.dataSource.transaction(async (manager) => {
      const tablero = await manager.findOneOrFail(Tablero, { where: { id: tableroId } });
      const anterior = tablero.nombre;
      tablero.nombre = nombre;
      await manager.save(tablero);
      await this.historial.registrar(
        manager,
        tableroId,
        usuarioId,
        `renombró el tablero de "${anterior}" a "${nombre}"`,
      );
      return { id: tablero.id, nombre: tablero.nombre, archivado: tablero.archivado };
    });
  }

  async archivar(tableroId: number, usuarioId: number) {
    await this.permisos.exigirRol(usuarioId, tableroId, SOLO_ADMIN);
    return this.cambiarArchivado(tableroId, usuarioId, true);
  }

  async restaurar(tableroId: number, usuarioId: number) {
    await this.permisos.exigirRol(usuarioId, tableroId, SOLO_ADMIN, { permitirArchivado: true });
    return this.cambiarArchivado(tableroId, usuarioId, false);
  }

  async cambiarPapelera(tableroId: number, usuarioId: number, eliminado: boolean) {
    await this.permisos.exigirRol(usuarioId, tableroId, SOLO_ADMIN, {permitirArchivado:true, permitirPapelera:true});
    return this.dataSource.transaction(async manager => {
      const tablero = await manager.findOneOrFail(Tablero, {where:{id:tableroId},lock:{mode:'pessimistic_write'}});
      await this.permisos.exigirRol(usuarioId, tableroId, SOLO_ADMIN, {manager, permitirArchivado:true, permitirPapelera:true});
      if (tablero.eliminado === eliminado) return {id:tablero.id,archivado:tablero.archivado,eliminado:tablero.eliminado};
      tablero.eliminado = eliminado;
      tablero.archivado = true;
      await manager.save(tablero);
      await this.historial.registrar(manager,tableroId,usuarioId,`${eliminado ? 'envió a la papelera' : 'recuperó de la papelera'} el tablero "${tablero.nombre}"`);
      return {id:tablero.id,archivado:tablero.archivado,eliminado:tablero.eliminado};
    });
  }

  async purgar(tableroId:number, usuarioId:number) {
    await this.permisos.exigirRol(usuarioId,tableroId,SOLO_ADMIN,{permitirArchivado:true,permitirPapelera:true});
    return this.dataSource.transaction(async manager=>{
      const t=await manager.findOneOrFail(Tablero,{where:{id:tableroId},lock:{mode:'pessimistic_write'}});
      await this.permisos.exigirRol(usuarioId,tableroId,SOLO_ADMIN,{manager,permitirArchivado:true,permitirPapelera:true});
      if (!t.eliminado) throw new HttpException('Primero envía el tablero a la papelera',HttpStatus.CONFLICT);
      await this.historial.registrar(manager,tableroId,usuarioId,`eliminó definitivamente de la aplicación el tablero "${t.nombre}"`);
      await manager.update(Tablero,tableroId,{purgado:true});
      return {id:tableroId,purgado:true};
    });
  }
  async definirListaFinal(tableroId:number,usuarioId:number,listaId:number|null) {
    await this.permisos.exigirRol(usuarioId,tableroId,SOLO_ADMIN);
    return this.dataSource.transaction(async manager=>{
      await manager.findOneOrFail(Tablero,{where:{id:tableroId},lock:{mode:'pessimistic_write'}});
      await this.permisos.exigirRol(usuarioId,tableroId,SOLO_ADMIN,{manager});
      if (listaId!==null && !await manager.exists(Lista,{where:{id:listaId,tableroId,archivada:false}})) throw new HttpException('Lista final no válida',HttpStatus.BAD_REQUEST);
      await manager.update(Tablero,tableroId,{listaFinalId:listaId});
      await this.historial.registrar(manager,tableroId,usuarioId,listaId===null?'quitó la lista final':`configuró la lista final #${listaId}`);
      return {listaFinalId:listaId};
    });
  }
  // Archived cards remain in their original list. No physical deletion.
  async tarjetasArchivadas(tableroId:number,usuarioId:number){
    await this.permisos.exigirRol(usuarioId,tableroId,EDITORES);
    return this.dataSource.query(`SELECT t.id,t.titulo,l.nombre AS lista,l.archivada AS "listaArchivada",t.archivada_en AS "archivadaEn",CASE WHEN $2::boolean AND NOT l.archivada THEN t.archivada_en + interval '720 hours' ELSE NULL END AS "purgaDesde" FROM public.tarjetas t JOIN public.listas l ON l.id=t.lista_id WHERE l.tablero_id=$1 AND t.archivada AND NOT t.purgada AND NOT l.purgada ORDER BY l.orden,t.orden,t.id`,[tableroId,process.env.ARCHIVE_AUTO_PURGE==='true']);
  }
  async cambiarArchivoTarjeta(tableroId:number,id:number,usuarioId:number,accion:'archivar'|'restaurar'|'purgar'){
    const roles=accion==='purgar'?SOLO_ADMIN:EDITORES;
    await this.permisos.exigirRol(usuarioId,tableroId,roles);
    return this.dataSource.transaction(async m=>{
      await m.findOneOrFail(Tablero,{where:{id:tableroId},lock:{mode:'pessimistic_write'}});
      await this.permisos.exigirRol(usuarioId,tableroId,roles,{manager:m});
      const previa=(await m.query('SELECT lista_id FROM public.tarjetas WHERE id=$1',[id]))[0];
      if(!previa)throw new HttpException('Tarjeta no encontrada',HttpStatus.NOT_FOUND);
      const l=(await m.query('SELECT * FROM public.listas WHERE id=$1 AND tablero_id=$2 AND NOT purgada FOR UPDATE',[previa.lista_id,tableroId]))[0];
      if(!l)throw new HttpException('Tarjeta no encontrada',HttpStatus.NOT_FOUND);
      const t=(await m.query('SELECT * FROM public.tarjetas WHERE id=$1 AND lista_id=$2 AND NOT purgada FOR UPDATE',[id,l.id]))[0];
      if(!t)throw new HttpException('Tarjeta no encontrada o movida',HttpStatus.NOT_FOUND);
      if(accion==='purgar'&&!t.archivada)throw new HttpException('Primero archiva la tarjeta',HttpStatus.CONFLICT);
      if(accion!=='purgar'&&l.archivada)throw new HttpException('Primero restaura la lista',HttpStatus.CONFLICT);
      if(accion==='archivar'&&t.archivada||accion==='restaurar'&&!t.archivada)return {ok:true};
      if(accion==='restaurar'){
        const n=(await m.query('SELECT count(*)::int AS total,coalesce(max(orden),-1)+1 AS siguiente FROM public.tarjetas WHERE lista_id=$1 AND NOT archivada',[l.id]))[0];
        if(l.limite!==null&&n.total>=l.limite)throw new HttpException('Límite WIP alcanzado; libera espacio antes de restaurar',HttpStatus.CONFLICT);
        await m.query('UPDATE public.tarjetas SET archivada=false,orden=$2 WHERE id=$1',[id,n.siguiente]);
      }else{
        await m.query('UPDATE public.tarjetas SET archivada=true,purgada=$2 WHERE id=$1',[id,accion==='purgar']);
        await m.query('WITH x AS (SELECT id,(row_number() OVER(ORDER BY orden,id)-1)::int AS n FROM public.tarjetas WHERE lista_id=$1 AND NOT archivada) UPDATE public.tarjetas t SET orden=x.n FROM x WHERE t.id=x.id AND t.orden<>x.n',[l.id]);
        await m.query("UPDATE public.wb_correos SET estado='omitido' WHERE tarjeta_id=$1 AND estado='pendiente'",[id]);
      }
      await this.historial.registrar(m,tableroId,usuarioId,`${accion==='purgar'?'eliminó definitivamente':accion==='archivar'?'archivó':'restauró'} la tarjeta "${t.titulo}"`);
      return {ok:true};
    });
  }
  async purgarLista(tableroId:number,id:number,usuarioId:number){
    await this.permisos.exigirRol(usuarioId,tableroId,SOLO_ADMIN);
    return this.dataSource.transaction(async m=>{
      await m.findOneOrFail(Tablero,{where:{id:tableroId},lock:{mode:'pessimistic_write'}});
      await this.permisos.exigirRol(usuarioId,tableroId,SOLO_ADMIN,{manager:m});
      const l=(await m.query('SELECT id,nombre FROM public.listas WHERE id=$1 AND tablero_id=$2 AND archivada AND NOT purgada FOR UPDATE',[id,tableroId]))[0];
      if(!l)throw new HttpException('Lista archivada no encontrada',HttpStatus.NOT_FOUND);
      await m.query('UPDATE public.listas SET purgada=true WHERE id=$1',[id]);
      await m.query('UPDATE public.tarjetas SET archivada=true,purgada=true WHERE lista_id=$1',[id]);
      await m.query('UPDATE public.tableros SET lista_final_id=NULL WHERE id=$1 AND lista_final_id=$2',[tableroId,id]);
      await m.query("UPDATE public.wb_correos SET estado='omitido' WHERE estado='pendiente' AND tarjeta_id IN (SELECT id FROM public.tarjetas WHERE lista_id=$1)",[id]);
      await this.historial.registrar(m,tableroId,usuarioId,`eliminó definitivamente la lista "${l.nombre}" y sus tarjetas`);
      return {ok:true};
    });
  }
  async perfil(usuarioId:number) {
    const rows=await this.dataSource.query('SELECT id,nombre,nombres,apellidos,email,correo_recordatorios AS "correoRecordatorios",correo_invitaciones AS "correoInvitaciones", correo_verificado_en IS NOT NULL AS "correoVerificado" FROM public.usuarios WHERE id=$1',[usuarioId]);
    if (!rows.length) throw new HttpException('Usuario no encontrado',HttpStatus.NOT_FOUND);
    return rows[0];
  }
  async actualizarPerfil(usuarioId:number,datos:{nombre:string;nombres?:string;apellidos?:string;correoRecordatorios:boolean;correoInvitaciones:boolean}) {
    const separados=datos.nombres!==undefined||datos.apellidos!==undefined;
    const nombre=separados?validarNombres(datos.nombres??'',datos.apellidos??''):requerirTexto(datos.nombre,'Nombre obligatorio');
    await this.dataSource.query('UPDATE public.usuarios SET nombre=$2,correo_recordatorios=$3,correo_invitaciones=$4,nombres=$5,apellidos=$6 WHERE id=$1',[usuarioId,nombre,datos.correoRecordatorios,datos.correoInvitaciones,separados?datos.nombres!.trim():null,separados?datos.apellidos!.trim():null]);
    return this.perfil(usuarioId);
  }
  async cambiarContrasena(usuarioId:number,actual:string,nueva:string) {
    validarContrasena(nueva);
    if(actual===nueva) throw new HttpException('Usa una contraseña distinta de 8 a 72 bytes',HttpStatus.BAD_REQUEST);
    await this.dataSource.transaction(async manager=>{
      const rows=await manager.query('SELECT contrasena FROM public.usuarios WHERE id=$1 FOR UPDATE',[usuarioId]);
      if(!rows.length || !await compare(actual,rows[0].contrasena)) throw new HttpException('Contraseña actual incorrecta',HttpStatus.BAD_REQUEST);
      await manager.query('UPDATE public.usuarios SET contrasena=$2,ultimo_acceso_en=NULL WHERE id=$1',[usuarioId,await hash(nueva,12)]);
      await manager.query('UPDATE public.wb_sesiones SET revocada=true WHERE usuario_id=$1',[usuarioId]);
      await manager.query('UPDATE public.wb_codigos_acceso SET usado=true WHERE usuario_id=$1',[usuarioId]);
      await manager.query('UPDATE public.wb_recuperaciones SET usado=true WHERE usuario_id=$1',[usuarioId]);
    });
    return {ok:true};
  }
  private cambiarArchivado(tableroId: number, usuarioId: number, archivado: boolean) {
    return this.dataSource.transaction(async (manager) => {
      const tablero = await manager.findOneOrFail(Tablero, { where: { id: tableroId }, lock:{mode:'pessimistic_write'} });
      await this.permisos.exigirRol(usuarioId, tableroId, SOLO_ADMIN, {manager, permitirArchivado: !archivado});
      if (tablero.eliminado) throw new HttpException('El tablero está en la papelera', HttpStatus.CONFLICT);
      tablero.archivado = archivado;
      await manager.save(tablero);
      await this.historial.registrar(
        manager,
        tableroId,
        usuarioId,
        `${archivado ? 'archivó' : 'restauró'} el tablero "${tablero.nombre}"`,
      );
      return { id: tablero.id, nombre: tablero.nombre, archivado: tablero.archivado };
    });
  }

  /**
   * Grafo completo del tablero: miembros, etiquetas, listas (activas, ordenadas) y tarjetas
   * con responsables, etiquetas y checklist. Acepta filtros opcionales sobre las tarjetas.
   */
  async obtenerDetalle(tableroId: number, usuarioId: number, filtros: ConsultaTableroDto = {}) {
    const membresia = await this.permisos.exigirMiembro(usuarioId, tableroId);
    const tablero = membresia.tablero;

    const [miembros, etiquetas, listas] = await Promise.all([
      this.miembros.find({
        where: { tableroId },
        relations: { usuario: true },
        order: { id: 'ASC' },
      }),
      this.etiquetas.find({ where: { tableroId }, order: { id: 'ASC' } }),
      this.listas.find({
        where: { tableroId, archivada: false },
        order: { orden: 'ASC', id: 'ASC' },
      }),
    ]);

    const listaIds = listas.map((lista) => lista.id);
    const tarjetas = listaIds.length
      ? await this.tarjetas.find({
          where: { listaId: In(listaIds), archivada:false },
          relations: { responsables: true, etiquetas: true, checklist: true },
          order: { orden: 'ASC', id: 'ASC' },
        })
      : [];

    const conteoComentarios = new Map<number, number>();
    if (tarjetas.length) {
      const filas = await this.comentarios
        .createQueryBuilder('comentario')
        .select('comentario.tarjetaId', 'tarjetaId')
        .addSelect('COUNT(*)', 'total')
        .where('comentario.tarjetaId IN (:...ids)', { ids: tarjetas.map((t) => t.id) })
        .groupBy('comentario.tarjetaId')
        .getRawMany<{ tarjetaId: number; total: string }>();
      for (const fila of filas) {
        conteoComentarios.set(Number(fila.tarjetaId), Number(fila.total));
      }
    }

    const tarjetasFiltradas = this.filtrarTarjetas(tarjetas, filtros);

    return {
      id: tablero.id,
      nombre: tablero.nombre,
      archivado: tablero.archivado,
      creadoEn: tablero.creadoEn,
      listaFinalId: tablero.listaFinalId,
      miRol: membresia.rol,
      miembros: miembros.map((miembro) => ({
        usuarioId: miembro.usuario.id,
        nombre: miembro.usuario.nombre,
        email: miembro.usuario.email,
        rol: miembro.rol,
      })),
      etiquetas: etiquetas.map((etiqueta) => ({
        id: etiqueta.id,
        nombre: etiqueta.nombre,
        color: etiqueta.color,
      })),
      listas: listas.map((lista) => {
        const deLaLista = tarjetas.filter((tarjeta) => tarjeta.listaId === lista.id);
        return {
          id: lista.id,
          nombre: lista.nombre,
          color: lista.color,
          limite: lista.limite,
          orden: lista.orden,
          // El total ignora los filtros para que el cliente pueda mostrar WIP real.
          totalTarjetas: deLaLista.length,
          tarjetas: tarjetasFiltradas
            .filter((tarjeta) => tarjeta.listaId === lista.id)
            .map((tarjeta) => aTarjetaDto(tarjeta, conteoComentarios.get(tarjeta.id) ?? 0)),
        };
      }),
      responsablesDisponibles: miembros.map((miembro) => aUsuarioPublico(miembro.usuario)),
    };
  }

  private filtrarTarjetas(tarjetas: Tarjeta[], filtros: ConsultaTableroDto) {
    const texto = filtros.q?.trim().toLowerCase();
    const ahora = Date.now();
    return tarjetas.filter((tarjeta) => {
      if (texto) {
        const contenido = `${tarjeta.titulo} ${tarjeta.descripcion ?? ''}`.toLowerCase();
        if (!contenido.includes(texto)) return false;
      }
      if (
        filtros.responsableId !== undefined &&
        !tarjeta.responsables.some((usuario) => usuario.id === filtros.responsableId)
      ) {
        return false;
      }
      if (
        filtros.etiquetaId !== undefined &&
        !tarjeta.etiquetas.some((etiqueta) => etiqueta.id === filtros.etiquetaId)
      ) {
        return false;
      }
      if (filtros.vencidas === 'true') {
        if (!tarjeta.fechaVencimiento || tarjeta.fechaVencimiento.getTime() >= ahora) return false;
      }
      return true;
    });
  }
}
