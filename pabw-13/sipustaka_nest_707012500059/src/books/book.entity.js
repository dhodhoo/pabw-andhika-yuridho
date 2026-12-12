import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Loan } from '../loans/loan.entity';

@Entity('books')
export class Book {
  @PrimaryGeneratedColumn()
  id;

  @Column({ type: 'varchar', length: 200 })
  judul;

  @Column({ type: 'varchar', length: 150 })
  penulis;

  @Column({ type: 'varchar', length: 150 })
  penerbit;

  @Column({ type: 'year' })
  tahun_terbit;

  @Column({ type: 'smallint', unsigned: true, default: 0 })
  stok;

  // Sampul buku, opsional. cover_path tidak ikut dikirim ke ReactJS.
  @Column({ type: 'varchar', length: 255, nullable: true })
  cover_path;

  @Column({ type: 'varchar', length: 255, nullable: true })
  cover_name;

  @CreateDateColumn()
  created_at;

  @UpdateDateColumn()
  updated_at;

  @OneToMany(() => Loan, (loan) => loan.book)
  loans;
}
