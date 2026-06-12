import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../data');

// Ensure data folder exists for offline mode
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export let isOfflineMode = false;

export const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI;
  if (!mongoURI) {
    console.log('\x1b[33m%s\x1b[0m', '⚠️ No MONGO_URI specified in environment variables.');
    console.log('\x1b[36m%s\x1b[0m', '⚡ Launching in DEMO MODE (JSON Database Fallback enabled). Data will save locally.');
    isOfflineMode = true;
    return;
  }

  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('\x1b[32m%s\x1b[0m', '✅ MongoDB Connected Successfully!');
  } catch (error) {
    console.error('\x1b[31m%s\x1b[0m', `⚠️ MongoDB Connection Failed: ${error.message}`);
    console.log('\x1b[36m%s\x1b[0m', '⚡ Falling back to DEMO MODE (JSON Database Fallback enabled). Data will save locally.');
    isOfflineMode = true;
  }
};

// Lightweight local JSON Model implementation to mirror standard Mongoose queries
class JsonModel {
  constructor(name) {
    this.name = name;
    this.filePath = path.join(DATA_DIR, `${name.toLowerCase()}s.json`);
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([]));
    }
  }

  _read() {
    try {
      const content = fs.readFileSync(this.filePath, 'utf-8');
      return JSON.parse(content || '[]');
    } catch (e) {
      return [];
    }
  }

  _write(data) {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf-8');
  }

  async find(filter = {}) {
    const list = this._read();
    return list.filter(item => {
      for (let key in filter) {
        // Handle nested or simple matching
        if (filter[key] !== undefined) {
          if (typeof filter[key] === 'object' && filter[key] !== null) {
            // Support simple $or, $in checks if needed, else ignore complex filters
            if ('$in' in filter[key]) {
              if (!filter[key].$in.includes(item[key])) return false;
            }
          } else if (item[key] !== filter[key]) {
            return false;
          }
        }
      }
      return true;
    });
  }

  async findOne(filter = {}) {
    const results = await this.find(filter);
    return results[0] || null;
  }

  async findById(id) {
    const list = this._read();
    const found = list.find(item => item._id === id || item.id === id);
    if (found && !found._id) found._id = found.id;
    return found || null;
  }

  async create(data) {
    const list = this._read();
    const newItem = {
      _id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...data
    };
    list.push(newItem);
    this._write(list);
    return newItem;
  }

  async findByIdAndUpdate(id, updateData, options = {}) {
    const list = this._read();
    const index = list.findIndex(item => item._id === id || item.id === id);
    if (index === -1) {
      if (options.upsert) {
        return this.create({ _id: id, ...updateData });
      }
      return null;
    }
    const updatedItem = {
      ...list[index],
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    list[index] = updatedItem;
    this._write(list);
    return updatedItem;
  }

  async findByIdAndDelete(id) {
    const list = this._read();
    const index = list.findIndex(item => item._id === id || item.id === id);
    if (index === -1) return null;
    const deleted = list.splice(index, 1)[0];
    this._write(list);
    return deleted;
  }

  async deleteMany(filter = {}) {
    const list = this._read();
    const kept = list.filter(item => {
      for (let key in filter) {
        if (item[key] === filter[key]) return false;
      }
      return true;
    });
    this._write(kept);
    return { deletedCount: list.length - kept.length };
  }

  async countDocuments(filter = {}) {
    const list = await this.find(filter);
    return list.length;
  }
}

// Wrapper utility to resolve Mongoose models or use the JSON fallback dynamically
export const createModel = (name, mongooseModel) => {
  const jsonModel = new JsonModel(name);
  
  return new Proxy(mongooseModel, {
    get(target, prop, receiver) {
      if (isOfflineMode) {
        if (prop in jsonModel) {
          return jsonModel[prop].bind(jsonModel);
        }
      }
      return Reflect.get(target, prop, receiver);
    }
  });
};
