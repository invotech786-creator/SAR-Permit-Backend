import Permission from '../models/Permission.js';
import Module from '../models/Module.js';

export default class PermissionService {
  static _cache = {
    permissions: null,
    modules: null,
    lastUpdate: null
  };

  // Cache duration in milliseconds (5 minutes)
  static CACHE_DURATION = 5 * 60 * 1000;

  static async getPermissions() {
    if (this._shouldRefreshCache()) {
      await this._refreshCache();
    }
    return this._cache.permissions;
  }

  static async getModules() {
    if (this._shouldRefreshCache()) {
      await this._refreshCache();
    }
    return this._cache.modules;
  }

  static async getPermissionById(id) {
    const permissions = await this.getPermissions();
    return permissions.find(p => p.id === id);
  }

  static async getPermissionByName(name) {
    const permissions = await this.getPermissions();
    return permissions.find(p => p.name === name);
  }

  static async getPermissionsByModule(module) {
    const permissions = await this.getPermissions();
    return permissions.filter(p => p.module === module);
  }

  static async getPermissionIdToNameMap() {
    const permissions = await this.getPermissions();
    const map = {};
    permissions.forEach(p => {
      map[p.id] = p.name;
    });
    return map;
  }

  static async getPermissionNameToIdMap() {
    const permissions = await this.getPermissions();
    const map = {};
    permissions.forEach(p => {
      map[p.name] = p.id;
    });
    return map;
  }

  static async getGroupedPermissions() {
    const permissions = await this.getPermissions();
    const grouped = {};
    
    permissions.forEach(permission => {
      const [module, action] = permission.name.split(':');
      if (!grouped[module]) {
        grouped[module] = [];
      }
      if (!grouped[module].includes(action)) {
        grouped[module].push(action);
      }
    });
    
    return grouped;
  }

  static _shouldRefreshCache() {
    return !this._cache.lastUpdate || 
           (Date.now() - this._cache.lastUpdate) > this.CACHE_DURATION ||
           !this._cache.permissions ||
           !this._cache.modules;
  }

  static async _refreshCache() {
    try {
      const [permissions, modules] = await Promise.all([
        Permission.find({ isActive: true, isDeleted: false }).sort({ id: 1 }),
        Module.find({ isActive: true, isDeleted: false }).sort({ order: 1 })
      ]);

      this._cache.permissions = permissions.map(p => p.toObject());
      this._cache.modules = modules.map(m => m.toObject());
      this._cache.lastUpdate = Date.now();
    } catch (error) {
      console.error('Error refreshing permission cache:', error);
      // Don't throw error, use existing cache if available
    }
  }

  // Force refresh cache (useful for tests or after seeding)
  static async forceRefresh() {
    this._cache.lastUpdate = null;
    await this._refreshCache();
  }
}