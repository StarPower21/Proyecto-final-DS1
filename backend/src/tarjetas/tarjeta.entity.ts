import { Column, CreateDateColumn, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Lista } from '../listas/lista.entity';
import { Usuario } from '../usuarios/usuario.entity';
import { Etiqueta } from '../etiquetas/etiqueta.entity';
import { ChecklistItem } from './checklist-item.entity';
import { Comentario } from './comentario.entity';
@Entity('tarjetas')
export class Tarjeta {
  @PrimaryGeneratedColumn() id!: number;
  @ManyToOne(() => Lista, (lista) => lista.tarjetas, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'lista_id' }) lista!: Lista;
  @Column({ name: 'lista_id' }) listaId!: number;
  @Column() titulo!: string;
  @Column({ type: 'text', nullable: true }) descripcion!: string | null;
  @Column({ name: 'fecha_vencimiento', type: 'timestamptz', nullable: true }) fechaVencimiento!: Date | null;
  @Column({ name: 'fecha_inicio', type: 'timestamptz', nullable: true }) fechaInicio!: Date | null;
  @Column({ name: 'vencimiento_con_hora', default: false }) vencimientoConHora!: boolean;
  @Column({ name: 'recordatorio_minutos', type:'int', nullable: true }) recordatorioMinutos!: number | null;
  @Column({name:"cumplida_manual",type:"boolean",nullable:true}) cumplidaManual!: boolean | null;
  @Column({default:false}) archivada!:boolean;
  @Column({default:false}) purgada!:boolean;
  @Column({name:"archivada_en",type:"timestamptz",nullable:true}) archivadaEn!: Date | null;
  @Column({ type: 'int', default: 0 }) orden!: number;
  @ManyToMany(() => Usuario)
  @JoinTable({ name: 'tarjeta_responsables', joinColumn: { name:'tarjeta_id', referencedColumnName:'id' }, inverseJoinColumn:{name:'usuario_id',referencedColumnName:'id'} }) responsables!: Usuario[];
  @ManyToMany(() => Etiqueta)
  @JoinTable({ name:'tarjeta_etiquetas',joinColumn:{name:'tarjeta_id',referencedColumnName:'id'},inverseJoinColumn:{name:'etiqueta_id',referencedColumnName:'id'} }) etiquetas!: Etiqueta[];
  @OneToMany(() => ChecklistItem, item => item.tarjeta) checklist!: ChecklistItem[];
  @OneToMany(() => Comentario, comentario => comentario.tarjeta) comentarios!: Comentario[];
  @CreateDateColumn({ name:'creado_en' }) creadoEn!: Date;
}
