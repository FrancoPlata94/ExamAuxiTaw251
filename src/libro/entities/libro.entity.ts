import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class Libro {
  @PrimaryGeneratedColumn()
  idLibro: number;

  @Column({ length: 150 })
  titulo: string;

  @Column({ length: 100 })
  autor: string;

  @Column({ unique: true, length: 20 })
  isbn: string;

  @Column({ type: 'int' })
  anioPublicacion: number;

  @Column({ type: 'int' })
  stock: number;

  @Column({ type: 'varchar', nullable: true })
  portada: string | null;

  @CreateDateColumn()
  creadoEn: Date;

  @UpdateDateColumn()
  actualizadoEn: Date;
}
