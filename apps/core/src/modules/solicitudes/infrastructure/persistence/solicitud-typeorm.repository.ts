import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  CreateSolicitudType,
  SolicitudRepositoryInterface,
  SolicitudType,
  UpdateSolicitudStateType,
} from '../../domain';
import { SolicitudEntity } from './solicitud.entity';

@Injectable()
export class SolicitudTypeOrmRepository implements SolicitudRepositoryInterface {
  constructor(
    @InjectRepository(SolicitudEntity)
    private readonly repository: Repository<SolicitudEntity>,
  ) {}

  async create(data: CreateSolicitudType): Promise<SolicitudType> {
    const entity = this.repository.create({ descripcion: data.descripcion });
    return this.repository.save(entity);
  }

  async findAll(): Promise<SolicitudType[]> {
    return this.repository.find({ order: { fechaCreacion: 'DESC' } });
  }

  async findById(id: string): Promise<SolicitudType | null> {
    return this.repository.findOne({ where: { id } });
  }

  async updateState(
    data: UpdateSolicitudStateType,
  ): Promise<SolicitudType | null> {
    const result = await this.repository.update(
      { id: data.id },
      { estado: data.estado },
    );

    if (!result.affected) {
      return null;
    }

    return this.repository.findOne({ where: { id: data.id } });
  }
}
