import {
  BadRequestException,
  Dependencies,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Book } from '../books/book.entity';
import { Loan } from './loan.entity';

@Injectable()
@Dependencies(getRepositoryToken(Loan), getRepositoryToken(Book))
export class LoansService {
  constructor(loansRepository, booksRepository) {
    this.loansRepository = loansRepository;
    this.booksRepository = booksRepository;
  }

  // Data buku ikut dikirim agar tabel peminjaman ReactJS bisa menampilkan judul
  async findAll() {
    return this.loansRepository.find({
      relations: { book: true },
      order: { created_at: 'DESC' },
    });
  }

  async findOwnedLoan(id, userId) {
    const loan = await this.loansRepository.findOne({
      where: { id: Number(id) },
      relations: { book: true },
    });

    if (!loan) {
      throw new NotFoundException('Peminjaman tidak ditemukan');
    }

    if (loan.user_id !== Number(userId)) {
      throw new ForbiddenException(
        'Anda tidak memiliki izin untuk mengubah peminjaman ini',
      );
    }

    return loan;
  }

  async findOne(id, userId) {
    return this.findOwnedLoan(id, userId);
  }

  async create(data, userId) {
    const book = await this.booksRepository.findOne({
      where: { id: Number(data.book_id) },
    });

    if (!book) {
      throw new BadRequestException({
        message: 'Data yang dikirim tidak valid',
        errors: { book_id: ['Buku dengan id tersebut tidak ditemukan.'] },
      });
    }

    if (data.tanggal_kembali < data.tanggal_pinjam) {
      throw new BadRequestException({
        message: 'Data yang dikirim tidak valid',
        errors: {
          tanggal_kembali: [
            'Tanggal kembali tidak boleh sebelum tanggal pinjam.',
          ],
        },
      });
    }

    const loan = await this.loansRepository.save(
      this.loansRepository.create({
        ...data,
        user_id: Number(userId),
        status: data.status || 'Dipinjam',
      }),
    );

    return this.loansRepository.findOne({
      where: { id: loan.id },
      relations: { book: true },
    });
  }

  async update(id, data, userId) {
    const loan = await this.findOwnedLoan(id, userId);
    const { _method, ...fields } = data;

    const tanggalPinjam = fields.tanggal_pinjam || loan.tanggal_pinjam;
    const tanggalKembali = fields.tanggal_kembali || loan.tanggal_kembali;

    if (String(tanggalKembali) < String(tanggalPinjam)) {
      throw new BadRequestException({
        message: 'Data yang dikirim tidak valid',
        errors: {
          tanggal_kembali: [
            'Tanggal kembali tidak boleh sebelum tanggal pinjam.',
          ],
        },
      });
    }

    Object.assign(loan, fields);
    await this.loansRepository.save(loan);

    return this.loansRepository.findOne({
      where: { id: loan.id },
      relations: { book: true },
    });
  }

  async remove(id, userId) {
    const loan = await this.findOwnedLoan(id, userId);
    await this.loansRepository.remove(loan);
    return { message: 'Peminjaman berhasil dihapus' };
  }
}
