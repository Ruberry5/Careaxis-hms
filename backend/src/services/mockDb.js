import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

const readDb = () => {
    if (!fs.existsSync(DB_PATH)) {
        return { users: [], invitations: [], patients: [], doctors: [], appointments: [], auditLogs: [] };
    }
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
};

const writeDb = (data) => {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
};

export const mockDb = {
    // Generic CRUD
    findMany: (collection, filter = {}) => {
        const db = readDb();
        let results = db[collection] || [];
        
        // Basic filtering
        Object.entries(filter).forEach(([key, value]) => {
            results = results.filter(item => item[key] === value);
        });
        
        return results;
    },

    findUnique: (collection, { where }) => {
        const db = readDb();
        const items = db[collection] || [];
        return items.find(item => {
            return Object.entries(where).every(([key, value]) => item[key] === value);
        });
    },

    create: (collection, { data }) => {
        const db = readDb();
        const newItem = { 
            id: `${collection.slice(0, 3)}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`, 
            createdAt: new Date().toISOString(),
            ...data 
        };
        db[collection].push(newItem);
        writeDb(db);
        return newItem;
    },

    update: (collection, { where, data }) => {
        const db = readDb();
        const items = db[collection] || [];
        const index = items.findIndex(item => {
            return Object.entries(where).every(([key, value]) => item[key] === value);
        });

        if (index === -1) return null;

        items[index] = { ...items[index], ...data, updatedAt: new Date().toISOString() };
        writeDb(db);
        return items[index];
    },

    delete: (collection, { where }) => {
        const db = readDb();
        const items = db[collection] || [];
        const initialLength = items.length;
        db[collection] = items.filter(item => {
            return !Object.entries(where).every(([key, value]) => item[key] === value);
        });
        
        if (db[collection].length !== initialLength) {
            writeDb(db);
            return true;
        }
        return false;
    },

    // Transactional logic (simplified)
    transaction: async (callback) => {
        // Since we are synchronous with the file system for now, 
        // we just execute the callback.
        return await callback(mockDb);
    }
};
