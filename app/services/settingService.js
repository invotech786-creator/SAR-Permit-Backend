import Setting from '../models/Setting.js';

export default class SettingService {

    // Get all settings with pagination and search
    static async getAllSettingsService(req) {
        const { page = 1, limit = 10, category, search, isActive } = req.query;
        const query = {};

        // Add category filter
        if (category) {
            query.category = category;
        }

        // Add active status filter
        if (isActive !== undefined) {
            query.isActive = isActive === 'true';
        }

        // Add search functionality
        if (search) {
            query.$or = [
                { key: { $regex: search, $options: 'i' } },
                { nameAr: { $regex: search, $options: 'i' } },
                { nameEn: { $regex: search, $options: 'i' } }
            ];
        }

        const settings = await Setting.find(query)
            .populate('createdBy', 'name email')
            .populate('modifiedBy', 'name email')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Setting.countDocuments(query);

        return {
            settings,
            current: parseInt(page),
            total,
            pages: Math.ceil(total / limit)
        };
    }

    // Get setting by ID
    static async getSettingByIdService(req) {
        const { id } = req.params;

        const setting = await Setting.findOne({
            _id: id
        })
            .populate('modifiedBy', 'nameAr nameEn email');

        if (!setting) {
            throw new Error('Setting not found');
        }

        return setting;
    }


    // Update setting
    static async updateSettingService(req) {
        const { id } = req.params;
        const { value } = req.body;
        const userId = req.user?.userId;

        const setting = await Setting.findOne({
            _id: id,
        });

        if (!setting) {
            throw new Error(req.__('setting_not_found'));
        }
        const type = setting.type;

        switch (type) {
            case 'string':
                if (typeof value !== 'string') {
                    throw new Error('Value must be a string');
                }
                break;
            case 'number':
                if (typeof value !== 'number') {
                    throw new Error('Value must be a number');
                }
                break;
            case 'boolean':
                if (typeof value !== 'boolean') {
                    throw new Error('Value must be a boolean');
                }
                break;
            case 'object':
                if (typeof value !== 'object') {
                    throw new Error('Value must be an object');
                }
                break;
            case 'array':
                if (!Array.isArray(value)) {
                    throw new Error('Value must be an array');
                }
                break;
            default:
                throw new Error('Invalid setting type');

        }

        // Update fields
        if (value !== undefined) setting.value = value;

        setting.modifiedBy = userId;

        await setting.save();
        return setting;
    }

    // Get settings by category
    static async getSettingsByCategoryService(req) {
        const { category } = req.params;

        const settings = await Setting.find({
            category,
            isActive: true
        }).sort({ key: 1 });

        return settings;
    }

    // Bulk update settings
    static async bulkUpdateSettingsService(req) {
        const { settings } = req.body;
        const userId = req.user?.userId;

        if (!Array.isArray(settings)) {
            throw new Error('Settings must be an array');
        }

        const updates = [];

        for (const settingData of settings) {
            const { id, value } = settingData;

            // Find the setting to get its type
            const setting = await Setting.findOne({
                _id: id,
            });

            if (!setting) {
                throw new Error(req.__('setting_not_found') + ` for id: ${id}`);
            }

            const type = setting.type;

            // Type validation - same logic as updateSettingService
            switch (type) {
                case 'string':
                    if (typeof value !== 'string') {
                        throw new Error(`Value must be a string for id: ${id}`);
                    }
                    break;
                case 'number':
                    if (typeof value !== 'number') {
                        throw new Error(`Value must be a number for id: ${id}`);
                    }
                    break;
                case 'boolean':
                    if (typeof value !== 'boolean') {
                        throw new Error(`Value must be a boolean for id: ${id}`);
                    }
                    break;
                case 'object':
                    if (typeof value !== 'object') {
                        throw new Error(`Value must be an object for id: ${id}`);
                    }
                    break;
                case 'array':
                    if (!Array.isArray(value)) {
                        throw new Error(`Value must be an array for id: ${id}`);
                    }
                    break;
                default:
                    throw new Error(`Invalid setting type for id: ${id}`);
            }

            // Only add to updates if value is defined
            if (value !== undefined) {
                updates.push({
                    updateOne: {
                        filter: { _id: id },
                        update: {
                            value,
                            modifiedBy: userId,
                            updatedAt: new Date()
                        }
                    }
                });
            }
        }        
        const result = await Setting.bulkWrite(updates);
        return result;
    }

    // // Set setting value by key (utility method)
    // static async setSettingValue(key, value, userId = null) {
    //     try {
    //         const setting = await Setting.findOne({
    //             key
    //         });

    //         if (!setting) {
    //             throw new Error('Setting not found');
    //         }

    //         // Convert value based on type
    //         let convertedValue = value;
    //         if (setting.type === 'array' || setting.type === 'object') {
    //             convertedValue = JSON.stringify(value);
    //         } else {
    //             convertedValue = String(value);
    //         }

    //         setting.value = convertedValue;
    //         if (userId) {
    //             setting.modifiedBy = userId;
    //         }

    //         await setting.save();
    //         return setting;
    //     } catch (error) {
    //         console.error(`Error setting value for key ${key}:`, error);
    //         throw error;
    //     }
    // }
}