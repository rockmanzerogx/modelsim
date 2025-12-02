import { openDB, DBSchema } from 'idb';
import { ModelElement } from './types';

interface ModelSimDB extends DBSchema {
  models: {
    key: number;
    value: {
      id?: number;
      name: string;
      data: ModelElement[];
      updatedAt: Date;
    };
    indexes: { 'by-name': string };
  };
}

const DB_NAME = 'modelsim-db';

export const dbPromise = openDB<ModelSimDB>(DB_NAME, 1, {
  upgrade(db) {
    const store = db.createObjectStore('models', {
      keyPath: 'id',
      autoIncrement: true,
    });
    store.createIndex('by-name', 'name');
  },
});

export const storage = {
  async saveModel(name: string, data: ModelElement[]) {
    const db = await dbPromise;
    return db.add('models', {
      name,
      data,
      updatedAt: new Date(),
    });
  },

  async updateModel(id: number, name: string, data: ModelElement[]) {
    const db = await dbPromise;
    return db.put('models', {
      id,
      name,
      data,
      updatedAt: new Date(),
    });
  },

  async getModels() {
    const db = await dbPromise;
    return db.getAll('models');
  },

  async deleteModel(id: number) {
    const db = await dbPromise;
    return db.delete('models', id);
  },
};