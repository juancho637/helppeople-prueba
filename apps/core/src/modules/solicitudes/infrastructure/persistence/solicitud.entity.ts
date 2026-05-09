import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { SolicitudState } from '@repo/contracts';

@Entity({ name: 'solicitudes' })
export class SolicitudEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @CreateDateColumn({ name: 'fecha_creacion', type: 'timestamptz' })
  fechaCreacion!: Date;

  @Column({
    type: 'varchar',
    length: 20,
    default: SolicitudState.PENDIENTE,
  })
  estado!: SolicitudState;

  @Column({ type: 'text' })
  descripcion!: string;
}
