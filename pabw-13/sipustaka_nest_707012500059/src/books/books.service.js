import {
  Dependencies,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { existsSync } from 'node:fs';
import { Book } from './book.entity';
import { deleteStoredFile } from './upload.config';

@Injectable()
@Dependencies(getRepositoryToken(Book), ConfigService)
export class BooksService {
  constructor(booksRepository, config) {
    this.booksRepository = booksRepository;
    this.config = config;
  }

  // Bentuk data yang dibaca oleh ReactJS SiPustaka
  toResponse(book) {
    const appUrl = this.config.get('APP_URL') || 'http://localhost:3000';
    return {
      id: book.id,
      judul: book.judul,
      penulis: book.penulis,
      penerbit: book.penerbit,
      tahun_terbit: book.tahun_terbit,
      stok: book.stok,
      cover_name: book.cover_name,
      cover_url: book.cover_path
        ? `${appUrl}/api/books/${book.id}/cover`
        : null,
      created_at: book.created_at,
      updated_at: book.updated_at,
    };
  }

  async findEntity(id) {
    const book = await this.booksRepository.findOne({
      where: { id: Number(id) },
    });
    if (!book) throw new NotFoundException('Buku tidak ditemukan');
    return book;
  }

  async findAll() {
    const books = await this.booksRepository.find({
      order: { created_at: 'DESC' },
    });
    return books.map((book) => this.toResponse(book));
  }

  async findOne(id) {
    return this.toResponse(await this.findEntity(id));
  }

  async create(data, file) {
    const book = this.booksRepository.create({
      ...data,
      cover_name: file ? file.originalname : null,
      cover_path: file ? file.path : null,
    });
    await this.booksRepository.save(book);

    // Baca kembali baris yang bersih agar semua kolom ada di respons
    return this.toResponse(await this.findEntity(book.id));
  }

  async update(id, data, file) {
    const book = await this.findEntity(id);
    const { _method, remove_cover, ...fields } = data;

    Object.assign(book, fields);

    if (file) {
      // ganti sampul: hapus yang lama lalu simpan yang baru
      deleteStoredFile(book.cover_path);
      book.cover_name = file.originalname;
      book.cover_path = file.path;
    } else if (remove_cover === '1') {
      // hapus sampul tanpa mengirim pengganti
      deleteStoredFile(book.cover_path);
      book.cover_name = null;
      book.cover_path = null;
    }

    await this.booksRepository.save(book);

    return this.toResponse(await this.findEntity(id));
  }

  async remove(id) {
    const book = await this.findEntity(id);
    deleteStoredFile(book.cover_path);
    await this.booksRepository.remove(book);
    return { message: 'Buku berhasil dihapus' };
  }

  async findCover(id) {
    const book = await this.findEntity(id);
    if (!book.cover_path || !existsSync(book.cover_path)) {
      throw new NotFoundException('Sampul tidak ditemukan');
    }
    return book;
  }
}
