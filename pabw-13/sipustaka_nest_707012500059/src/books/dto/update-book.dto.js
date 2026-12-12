import { Transform, Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);
const toInt = ({ value }) => (value === '' || value == null ? value : Number(value));

// Semua field opsional karena pengguna boleh mengubah sebagian data saja
export class UpdateBookDto {
  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  @MaxLength(200, { message: 'Judul maksimal 200 karakter' })
  judul;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @MaxLength(150, { message: 'Penulis maksimal 150 karakter' })
  penulis;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penerbit harus berupa teks' })
  @IsNotEmpty({ message: 'Penerbit wajib diisi' })
  @MaxLength(150, { message: 'Penerbit maksimal 150 karakter' })
  penerbit;

  @IsOptional()
  @Transform(toInt)
  @Type(() => Number)
  @IsInt({ message: 'Tahun terbit harus berupa angka' })
  @Min(1900, { message: 'Tahun terbit minimal 1900.' })
  @Max(new Date().getFullYear(), {
    message: 'Tahun terbit tidak boleh melebihi tahun sekarang.',
  })
  tahun_terbit;

  @IsOptional()
  @Transform(toInt)
  @Type(() => Number)
  @IsInt({ message: 'Stok harus berupa angka' })
  @Min(0, { message: 'Stok minimal 0' })
  stok;

  // Dikirim ReactJS saat mengubah buku (method spoofing)
  @IsOptional()
  @IsIn(['PATCH'], { message: 'Method tidak valid' })
  _method;

  // Bernilai '1' jika sampul lama ingin dihapus
  @IsOptional()
  @IsIn(['0', '1'], { message: 'Nilai remove_cover tidak valid' })
  remove_cover;
}
