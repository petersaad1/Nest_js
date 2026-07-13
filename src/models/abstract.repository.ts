import {
  Model,
  ProjectionType,
  QueryFilter,
  QueryOptions,
  UpdateQuery,
} from 'mongoose';

export abstract class AbstractRepository<TEntity> {
  constructor(protected readonly documentModel: Model<TEntity>) {}

  public async create(record: Partial<TEntity>) {
    const document = new this.documentModel(record);

    return document.save();
  }

  public async getOne(
    filter: QueryFilter<TEntity>,
    projection?: ProjectionType<TEntity>,
    options?: QueryOptions<TEntity>,
  ) {
    return this.documentModel.findOne(filter, projection, options);
  }

  public async getAll(
    filter: QueryFilter<TEntity>,
    projection?: ProjectionType<TEntity>,
    options?: QueryOptions<TEntity>,
  ) {
    return this.documentModel.find(filter, projection, options);
  }

  public async update(
    filter: QueryFilter<TEntity>,
    update: UpdateQuery<TEntity>,
    options: QueryOptions<TEntity> = {},
  ) {
    const updateOptions = { ...options, returnDocument: 'after' as const };

    return this.documentModel.findOneAndUpdate(filter, update, updateOptions);
  }

  public async delete(filter: QueryFilter<TEntity>) {
    return this.documentModel.deleteOne(filter);
  }
}
