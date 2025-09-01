import Permit from '../models/Permit.js';
import mongoose from 'mongoose';
import BaseService from './baseService.js';
import PermitValidateService from './permitValidateService.js';
import User from '../models/User.js';
import DepartmentSequence from '../models/DepartmentSequence.js';
import { uploadFileToS3 } from '../utils/fileUploadService.js';

export default class PermitService extends BaseService {

    constructor() {
        super(Permit)
    }
    // Get all permits with filters and pagination
    async getAllPermitsService(query) {
        const page = parseInt(query.page) || 1;
        const limit = parseInt(query.limit) || 20;
        const skip = (page - 1) * limit;
        const filter = { isDeleted: false };

        // Status filter
        if (query.status && query.status !== 'all') {
            const validStatuses = ['0', '1', '2', 'pending', 'approved', 'declined'];
            if (!validStatuses.includes(query.status)) {
                throw new Error('Invalid status filter');
            }

            if (query.status === 'pending') filter.currentStatus = 0;
            else if (query.status === 'approved') filter.currentStatus = 1;
            else if (query.status === 'declined') filter.currentStatus = 2;
            else filter.currentStatus = parseInt(query.status);
        }

        // Type filter
        if (query.type && ['entry', 'exit', 'entry and exit'].includes(query.type)) {
            filter.type = query.type;
        }

        // Type filter
        if (query.workPermitType && ['visitor', 'employee'].includes(query.workPermitType)) {
            filter.workPermitType = query.workPermitType;
        }

        // Company filter
        if (query.companyId && mongoose.Types.ObjectId.isValid(query.companyId)) {
            filter.companyId = query.companyId;
        }

        // Department filter
        if (query.departmentId && mongoose.Types.ObjectId.isValid(query.departmentId)) {
            filter.startingDepartmentId = query.departmentId;
        }

        // Location filter
        if (query.locations && query.locations.length > 0) {
            filter.locations = {
                $in: query.locations.map(id => mongoose.Types.ObjectId(id))
            };
        }

        // Date range filter
        if (query.startDate || query.endDate) {
            filter.startDate = {};
            filter.endDate = {};
            if (query.startDate) {
                filter.startDate.$gte = new Date(query.startDate);
            }
            if (query.endDate) {
                filter.endDate.$lte = new Date(query.endDate);
            }
        }

        if (query.createdAtFrom || query.createdAtTo) {
            filter.createdAt = {};
            if (query.createdAtFrom && query.createdAtTo) {
                filter.createdAt.$gte = new Date(query.createdAtFrom);
            } else {
                if (query.createdAtFrom) {
                    filter.createdAt.$gte = new Date(query.createdAtFrom);
                }
                if (query.createdAtTo) {
                    filter.createdAt.$lte = new Date(query.createdAtTo);
                }
            }
        }

        if (query.number) {
            const numberRegex = new RegExp(query.number, 'i');
            filter.$or = [...(filter.$or || []), { number: numberRegex }];
        }

        if (query.purpose) {
            const purposeRegex = new RegExp(query.purpose, 'i');
            filter.$or = [...(filter.$or || []),
            { purposeAr: purposeRegex },
            { purposeEn: purposeRegex }
            ];
        }

        if (query.search) {
            const searchRegex = new RegExp(query.search, 'i');
            filter.$or = [...(filter.$or || []),
            { number: searchRegex },
            { purposeAr: searchRegex },
            { purposeEn: searchRegex },
            { 'people.nameEn': searchRegex },
            { 'people.nameAr': searchRegex },
            { 'people.nationalId': searchRegex }
            ];
        }

        // Created by filter
        if (query.createdBy && mongoose.Types.ObjectId.isValid(query.createdBy)) {
            filter.createdBy = query.createdBy;
        }

        if (query.responsibleId && mongoose.Types.ObjectId.isValid(query.responsibleId)) {
            filter.responsibleId = query.responsibleId;
        }

        const permits = await Permit.find(filter)
            .skip(skip)
            .limit(limit)
            .populate('companyId', 'nameEn nameAr')
            .populate('startingDepartmentId', 'nameEn nameAr')
            .populate('locations', 'nameEn nameAr address')
            .populate('responsibleId', 'nameEn nameAr username email phone')
            .populate('createdBy', 'nameEn nameAr username')
            .populate('modifiedBy', 'nameEn nameAr username')
            .populate({ path: 'currentLevel', select: 'departmentId sequence', populate: { path: 'departmentId', select: 'nameEn nameAr' } })
            .populate({ path: 'history.levelId', select: 'departmentId sequence', populate: { path: 'departmentId', select: 'nameEn nameAr' } })
            .populate('history.statusChangedByUser', 'nameEn nameAr username')
            .populate('history.statusChangedByDepartment', 'nameEn nameAr')
            .populate('people.statusChangedByUser', 'nameEn nameAr username')
            .populate('people.statusChangedByDepartment', 'nameEn nameAr')
            .sort({ createdAt: -1 });

        // Get total count for pagination
        const totalCount = await Permit.countDocuments(filter);
        const totalPages = Math.ceil(totalCount / limit);

        return {
            permits,
            pagination: {
                current: page,
                pages: totalPages,
                total: totalCount
            }
        };
    }

    // Get permit by ID
    async getPermitByIdService(permitId) {
        if (!mongoose.Types.ObjectId.isValid(permitId)) {
            throw new Error('Invalid permit ID');
        }

        const permit = await Permit.findById(permitId)
            .populate('companyId', 'nameEn nameAr')
            .populate('startingDepartmentId', 'nameEn nameAr')
            .populate('locations', 'nameEn nameAr address')
            .populate('responsibleId', 'nameEn nameAr username email phone')
            .populate('createdBy', 'nameEn nameAr username')
            .populate('modifiedBy', 'nameEn nameAr username')
            .populate({ path: 'currentLevel', select: 'departmentId sequence', populate: { path: 'departmentId', select: 'nameEn nameAr' } })
            .populate({ path: 'history.levelId', select: 'departmentId sequence', populate: { path: 'departmentId', select: 'nameEn nameAr' } })
            .populate('history.statusChangedByUser', 'nameEn nameAr username')
            .populate('history.statusChangedByDepartment', 'nameEn nameAr')
            .populate('people.statusChangedByUser', 'nameEn nameAr username')
            .populate('people.statusChangedByDepartment', 'nameEn nameAr');

        if (!permit) {
            throw new Error('Permit not found');
        }

        return permit;
    }

    // Create new permit
    async createPermitService(req) {
        const permitData = req.body;
        const createdBy = req.user.userId;

        // Fix: Get files from req.files, not undefined 'files' variable
        const files = req.files || {};
        const peopleImages = files.peopleImages || [];
        const equipmentImages = files.equipmentImages || [];
        const vehicleImages = files.vehicleImages || [];

        const startingDepartmentId = permitData.startingDepartmentId;

        const currentLevel = await DepartmentSequence.findOne({ departmentId: startingDepartmentId }).select('_id').lean();

        if (!currentLevel) throw new Error('messages.please_insert_department_sequence_first');

        // Run validation
        const {
            cleanedLocations,
            cleanedPeople,
            cleanedEquipments,
            cleanedVehicles
        } = await PermitValidateService.validatePermitData(req, permitData);

        // Generate permit number
        const latestPermit = await Permit.findOne().withDeleted().sort('-number').select('number').lean();
        let permitNumber;

        if (latestPermit && latestPermit.number) {
            const latestNumber = parseInt(latestPermit.number.replace(/\D/g, ''), 10);
            permitNumber = `v${latestNumber + 1}`;
        } else {
            permitNumber = 'v1';
        }

        // Process people with images
        const processedPeople = await Promise.all(
            cleanedPeople.map(async (person, index) => {
                const personData = { ...person };
                if (peopleImages[index]) {
                    personData.image = await uploadFileToS3(peopleImages[index].buffer, peopleImages[index].originalname, 'people');
                }
                return personData;
            })
        );

        // Process equipment with images
        const processedEquipments = await Promise.all(
            cleanedEquipments.map(async (equipment, index) => {
                const equipmentData = { ...equipment };
                if (equipmentImages[index]) {
                    equipmentData.image = await uploadFileToS3(equipmentImages[index].buffer, equipmentImages[index].originalname, 'equipment');
                }
                return equipmentData;
            })
        );

        // Process vehicles with images
        const processedVehicles = await Promise.all(
            cleanedVehicles.map(async (vehicle, index) => {
                const vehicleData = { ...vehicle };
                if (vehicleImages[index]) {
                    vehicleData.image = await uploadFileToS3(vehicleImages[index].buffer, vehicleImages[index].originalname, 'vehicles');
                }
                return vehicleData;
            })
        );

        const newPermitData = {
            companyId: permitData.companyId,
            purposeAr: permitData.purposeAr?.trim(),
            purposeEn: permitData.purposeEn?.trim(),
            number: permitNumber,
            type: permitData.type,
            workPermitType: permitData.workPermitType,
            startingDepartmentId: permitData.startingDepartmentId,
            startDate: permitData.startDate,
            endDate: permitData.endDate,
            responsibleId: permitData.responsibleId,
            locations: cleanedLocations,
            people: processedPeople,
            equipments: processedEquipments,
            vehicles: processedVehicles,
            currentLevel: currentLevel._id,
            createdBy: createdBy,
            modifiedBy: createdBy
        };

        const permit = new Permit(newPermitData);
        await permit.save();

        return await this.getPermitByIdService(permit._id);
    }

    async updatePermitService(req) {
        const permitId = req.params.id;
        const updates = req.body;
        const modifiedBy = req.user.userId;

        if (!mongoose.Types.ObjectId.isValid(permitId)) {
            throw new Error(req.__('messages.invalid_permit_id'));
        }

        const permit = await Permit.findById(permitId);
        if (!permit) {
            throw new Error(req.__('messages.record_not_found', { record: req.__('model.permit') }));
        }

        const startingLevelId = await DepartmentSequence.findOne({ departmentId: permit.startingDepartmentId }).select('_id').lean();
        if (permit.currentLevel.toString() !== startingLevelId._id.toString()) {
            throw new Error(req.__('messages.cannot_update_permit_under_process'));
        }

        // Check if permit can be updated (not approved/declined)
        if (permit.currentStatus !== 0) {
            throw new Error(req.__('messages.cannot_update_approved_or_declined_permit'));
        }

        // Handle file uploads if present
        const files = req.files || {};
        const peopleImages = files.peopleImages || [];
        const equipmentImages = files.equipmentImages || [];
        const vehicleImages = files.vehicleImages || [];

        // Run validation with isUpdate flag
        const {
            cleanedLocations,
            cleanedPeople,
            cleanedEquipments,
            cleanedVehicles
        } = await PermitValidateService.validatePermitData(req, updates, { isUpdate: true });

        // Update fields conditionally
        if (updates.companyId) permit.companyId = updates.companyId;
        if (updates.purposeAr) permit.purposeAr = updates.purposeAr.trim();
        if (updates.purposeEn) permit.purposeEn = updates.purposeEn.trim();
        if (updates.type) permit.type = updates.type;
        if (updates.workPermitType) permit.workPermitType = updates.workPermitType;
        if (updates.startingDepartmentId) {
            permit.startingDepartmentId = updates.startingDepartmentId;
            const currentLevel = await DepartmentSequence.findOne({ departmentId: updates.startingDepartmentId }).select('_id').lean(); // Fix: use updates.startingDepartmentId

            if (!currentLevel) throw new Error('messages.please_insert_department_sequence_first');
            permit.currentLevel = currentLevel._id;
        }
        if (updates.startDate) permit.startDate = updates.startDate;
        if (updates.endDate) permit.endDate = updates.endDate;
        if (updates.responsibleId) permit.responsibleId = updates.responsibleId;
        if (updates.currentStatus !== undefined) permit.currentStatus = updates.currentStatus;

        permit.modifiedBy = modifiedBy;

        // Update arrays with cleaned data and handle images
        if (cleanedLocations.length > 0) {
            permit.locations = cleanedLocations;
        } else if (updates.locations !== undefined) {
            permit.locations = [];
        }

        if (cleanedPeople.length > 0) {
            // Process people with new images
            const processedPeople = await Promise.all(
                cleanedPeople.map(async (person, index) => {
                    const personData = { ...person };

                    // If there's a new image for this person
                    if (peopleImages[index]) {
                        // Delete old image if exists
                        if (permit.people[index]?.image) {
                            await this.deleteImage(permit.people[index].image);
                        }
                        personData.image = await this.saveImage(peopleImages[index], 'people');
                    } else if (permit.people[index]?.image) {
                        // Keep existing image if no new one provided
                        personData.image = permit.people[index].image;
                    }

                    return personData;
                })
            );
            permit.people = processedPeople;
        } else if (updates.people !== undefined) {
            // Delete existing images before clearing array
            for (const person of permit.people) {
                if (person.image) {
                    await this.deleteImage(person.image);
                }
            }
            permit.people = [];
        }

        if (cleanedEquipments.length > 0) {
            // Process equipment with new images
            const processedEquipments = await Promise.all(
                cleanedEquipments.map(async (equipment, index) => {
                    const equipmentData = { ...equipment };

                    // If there's a new image for this equipment
                    if (equipmentImages[index]) {
                        // Delete old image if exists
                        if (permit.equipments[index]?.image) {
                            await this.deleteImage(permit.equipments[index].image);
                        }
                        equipmentData.image = await this.saveImage(equipmentImages[index], 'equipment');
                    } else if (permit.equipments[index]?.image) {
                        // Keep existing image if no new one provided
                        equipmentData.image = permit.equipments[index].image;
                    }

                    return equipmentData;
                })
            );
            permit.equipments = processedEquipments;
        } else if (updates.equipments !== undefined) {
            // Delete existing images before clearing array
            for (const equipment of permit.equipments) {
                if (equipment.image) {
                    await this.deleteImage(equipment.image);
                }
            }
            permit.equipments = [];
        }

        if (cleanedVehicles.length > 0) {
            // Process vehicles with new images
            const processedVehicles = await Promise.all(
                cleanedVehicles.map(async (vehicle, index) => {
                    const vehicleData = { ...vehicle };

                    // If there's a new image for this vehicle
                    if (vehicleImages[index]) {
                        // Delete old image if exists
                        if (permit.vehicles[index]?.image) {
                            await this.deleteImage(permit.vehicles[index].image);
                        }
                        vehicleData.image = await this.saveImage(vehicleImages[index], 'vehicles');
                    } else if (permit.vehicles[index]?.image) {
                        // Keep existing image if no new one provided
                        vehicleData.image = permit.vehicles[index].image;
                    }

                    return vehicleData;
                })
            );
            permit.vehicles = processedVehicles;
        } else if (updates.vehicles !== undefined) {
            // Delete existing images before clearing array
            for (const vehicle of permit.vehicles) {
                if (vehicle.image) {
                    await this.deleteImage(vehicle.image);
                }
            }
            permit.vehicles = [];
        }

        // Handle history updates if provided
        if (updates.history) {
            permit.history = updates.history;
        }

        // Save document
        await permit.save();

        // Populate after save (because save doesn't re-populate automatically)
        await permit.populate([
            { path: 'companyId', select: 'nameEn nameAr' },
            { path: 'startingDepartmentId', select: 'nameEn nameAr' },
            { path: 'responsibleId', select: 'nameEn nameAr email' },
            { path: 'locations', select: 'nameEn nameAr' },
            { path: 'currentLevel', select: 'nameEn nameAr level' },
            { path: 'history.levelId', select: 'nameEn nameAr level' },
            { path: 'history.statusChangedByUser', select: 'nameEn nameAr email' },
            { path: 'history.statusChangedByDepartment', select: 'nameEn nameAr' },
            { path: 'people.statusChangedByUser', select: 'nameEn nameAr email' },
            { path: 'people.statusChangedByDepartment', select: 'nameEn nameAr' },
            { path: 'createdBy', select: 'nameEn nameAr email' },
            { path: 'modifiedBy', select: 'nameEn nameAr email' }
        ]);

        return permit;
    }

    // Update permit status (approve/decline)
    async updatePermitStatusService(req) {
        const permitId = req.params.id;
        const { status, declineReason } = req.body;
        const statusData = {
            status,
            declineReason,
            statusChangedByUser: req.user.userId
        };

        if (!mongoose.Types.ObjectId.isValid(permitId)) {
            throw new Error(req.__('messages.invalid_id'));
        }

        const permit = await Permit.findById(permitId).populate('currentLevel', 'departmentId sequence');
        if (!permit) {
            throw new Error(req.__('messages.record_not_found', { record: req.__('model.permit') }));
        }

        if (permit.finalStatus !== 0) {
            throw new Error(req.__('messages.cannot_update_approved_or_declined_permit'));
        }

        const user = await User.findById(req.user.userId).populate('departmentId', 'nameEn nameAr').select('departmentId').lean();
        if (!user.departmentId) {
            throw new Error(req.__('messages.user_does_not_belong_to_any_department'));
        }
        const statusChangedByDepartment = user.departmentId._id;
        const changedByDepartmentSequence = await DepartmentSequence.findOne({ departmentId: statusChangedByDepartment }).select('_id').lean();

        if (permit.currentLevel._id.toString() !== changedByDepartmentSequence._id.toString()) {
            throw new Error(req.__('messages.unauthorized_to_update_permit_status_because_it_is_in_different_department'));
        }

        // Update permit fields
        permit.currentStatus = statusData.status;
        permit.updatedAt = new Date();

        // Add to history
        const historyEntry = {
            levelId: permit.currentLevel._id,
            statusChangedAt: new Date(),
            statusChangedByUser: statusData.statusChangedByUser,
            statusChangedByDepartment: statusChangedByDepartment,
            status: statusData.status
        };

        if (statusData.status === 2 && statusData.declineReason) {
            historyEntry.declineReason = statusData.declineReason;
        }

        if (statusData.status === '1') {
            const nextLevel = await DepartmentSequence.findOne({
                sequence: { $gt: permit.currentLevel.sequence }, isActive: true
            })
                .sort({ sequence: 1 }) // get the smallest sequence greater than current
                .select('_id sequence')
                .lean();

            if (nextLevel) {
                permit.currentLevel = nextLevel._id;
            } else {
                permit.finalStatus = 1;
            }
        } else {
            permit.finalStatus = 2;
        }

        // Add history entry
        permit.history.push(historyEntry);

        // Save the permit
        const updatedPermit = await permit.save();

        return await this.getPermitByIdService(updatedPermit._id);
    }

    // Update person status within permit
    async declinePersonService(req) {
        const permitId = req.params.id;
        const { personId, declineReason } = req.body;
        const statusData = {
            personId,
            declineReason,
            statusChangedByUser: req.user.userId
        };

        if (!mongoose.Types.ObjectId.isValid(permitId)) {
            throw new Error(req.__('messages.invalid_id'));
        }

        const permit = await Permit.findById(permitId).populate('currentLevel', 'departmentId sequence');
        if (!permit) {
            throw new Error(req.__('messages.record_not_found', { record: req.__('model.permit') }));
        }

        const user = await User.findById(req.user.userId).populate('departmentId', 'nameEn nameAr').select('departmentId').lean();
        if (!user.departmentId) {
            throw new Error(req.__('messages.user_does_not_belong_to_any_department'));
        }
        const statusChangedByDepartment = user.departmentId._id;
        const changedByDepartmentSequence = await DepartmentSequence.findOne({ departmentId: statusChangedByDepartment }).select('_id').lean();

        if (permit.finalStatus !== 0) {
            throw new Error(req.__('messages.cannot_update_approved_or_declined_permit'));
        }

        if (permit.currentLevel._id.toString() !== changedByDepartmentSequence._id.toString()) {
            throw new Error(req.__('messages.unauthorized_to_update_permit_status_because_it_is_in_different_department'));
        }

        // Find the person in the people array
        const personIndex = permit.people.findIndex(person =>
            person._id.toString() === statusData.personId
        );

        if (personIndex === -1) {
            throw new Error(req.__('messages.record_not_found', { record: req.__('model.person') }));
        }

        // Update person status
        permit.people[personIndex].status = 2;
        permit.people[personIndex].statusChangedAt = new Date();
        permit.people[personIndex].statusChangedByUser = statusData.statusChangedByUser;
        permit.people[personIndex].statusChangedByDepartment = statusChangedByDepartment;
        permit.updatedAt = new Date();

        // Add decline reason if status is declined (assuming 2 = declined)
        if (statusData.declineReason) {
            permit.people[personIndex].declineReason = statusData.declineReason;
        }

        // Save the permit
        const updatedPermit = await permit.save();

        return await this.getPermitByIdService(updatedPermit._id);
    }

    // Get permit statistics
    async getPermitStatsService(query) {
        const filter = { isDeleted: false };

        // Apply company filter if provided
        if (query.companyId && mongoose.Types.ObjectId.isValid(query.companyId)) {
            filter.companyId = query.companyId;
        }

        // Apply date range filter if provided
        if (query.startDate || query.endDate) {
            filter.createdAt = {};
            if (query.startDate) {
                filter.createdAt.$gte = new Date(query.startDate);
            }
            if (query.endDate) {
                filter.createdAt.$lte = new Date(query.endDate);
            }
        }

        const stats = await Permit.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: null,
                    total: { $sum: 1 },
                    pending: { $sum: { $cond: [{ $eq: ['$currentStatus', 0] }, 1, 0] } },
                    approved: { $sum: { $cond: [{ $eq: ['$currentStatus', 1] }, 1, 0] } },
                    declined: { $sum: { $cond: [{ $eq: ['$currentStatus', 2] }, 1, 0] } },
                    visitors: { $sum: { $cond: [{ $eq: ['$type', 'visitor'] }, 1, 0] } },
                    employees: { $sum: { $cond: [{ $eq: ['$type', 'employee'] }, 1, 0] } },
                    totalPeople: { $sum: { $size: '$people' } },
                    totalEquipments: { $sum: { $size: '$equipments' } },
                    totalVehicles: { $sum: { $size: '$vehicles' } }
                }
            }
        ]);

        return stats.length > 0 ? stats[0] : {
            total: 0,
            pending: 0,
            approved: 0,
            declined: 0,
            visitors: 0,
            employees: 0,
            totalPeople: 0,
            totalEquipments: 0,
            totalVehicles: 0
        };
    }
}