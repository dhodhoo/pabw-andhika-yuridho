import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
} from 'class-validator';

const toInt = ({ value }) => (value === '' || value == null ? value : Number(value));

export class CreateLoanDto {
  @Transform(toInt)
  @Type(() => Number)
  @IsInt({ message: 'Buku wajib dipilih' })
  @IsNotEmpty({ message: 'Buku wajib dipilih' })
  book_id;

  @IsDateString({}, { message: 'Tanggal pinjam harus berupa tanggal yang valid' })
  tanggal_pinjam;

  @IsDateString({}, { message: 'Tanggal kembali harus berupa tanggal yang valid' })
  tanggal_kembali;

  @IsOptional()
  @IsIn(['Dipinjam', 'Dikembalikan'], {
    message: 'Status hanya boleh Dipinjam atau Dikembalikan.',
  })
  status;
}
