import { IsDateString, IsIn, IsOptional } from 'class-validator';

// Semua field opsional; ReactJS hanya mengirim field yang diubah
export class UpdateLoanDto {
  @IsOptional()
  @IsDateString({}, { message: 'Tanggal pinjam harus berupa tanggal yang valid' })
  tanggal_pinjam;

  @IsOptional()
  @IsDateString({}, { message: 'Tanggal kembali harus berupa tanggal yang valid' })
  tanggal_kembali;

  @IsOptional()
  @IsIn(['Dipinjam', 'Dikembalikan'], {
    message: 'Status hanya boleh Dipinjam atau Dikembalikan.',
  })
  status;

  @IsOptional()
  @IsIn(['PATCH'], { message: 'Method tidak valid' })
  _method;
}
