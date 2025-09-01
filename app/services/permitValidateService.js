import User from "../models/User.js";
import Location from "../models/Location.js";
import Company from "../models/Company.js";
import Department from "../models/Department.js";
import e from "express";

export default class PermitValidateService {
    static async validatePermitData(req, permitData, { isUpdate = false } = {}) {

        // === Validate permit dates ===
        this.validatePermitDates(req, permitData, { isUpdate });

        // === Validate locations ===
        const cleanedLocations = await this.validateLocationsData(req, permitData.locations || []);

        // === Validate people ===
        const cleanedPeople = await this.validatePeopleData(req, permitData.people || []);

        // === Validate equipments ===
        const cleanedEquipments = await this.validateEquipmentsData(req, permitData.equipments || []);

        // === Validate vehicles ===
        const cleanedVehicles = await this.validateVehiclesData(req, permitData.vehicles || []);

        // === Validate responsible user exists ===
        await this.validateResponsibleUser(req, permitData.responsibleId);

        // === Validate company exists ===
        await this.validateCompany(req, permitData.companyId);

        // === Validate starting department exists ===
        await this.validateStartingDepartment(req, permitData.startingDepartmentId);

        return {
            cleanedLocations,
            cleanedPeople,
            cleanedEquipments,
            cleanedVehicles
        };
    }

    static validatePermitDates(req, permitData, { isUpdate = false } = {}) {
        const startDate = new Date(permitData.startDate);
        const endDate = new Date(permitData.endDate);
        const now = new Date();

        if (startDate >= endDate) {
            throw new Error(req.__('messages.start_date_must_be_less_than_end_date'));
        }

        if (!isUpdate && startDate < now) {
            throw new Error(req.__('messages.start_date_cannot_be_in_the_past'));
        }

        if (endDate < now && !isUpdate) {
            throw new Error(req.__('messages.end_date_cannot_be_in_the_past'));
        }
    }

    static async validateLocationsData(req, locations) {
        if (!locations || locations.length === 0) return [];

        const locationIds = locations.map(l => l.toString());

        const validLocations = await Location.find({ _id: { $in: locationIds } }).select('_id');
        const validLocationIds = validLocations.map(l => l._id.toString());

        const cleanedLocations = locationIds.map(l => {
            if (!validLocationIds.includes(l)) {
                throw new Error(`${req.__('messages.record_not_found', { record: req.__('model.location') })}: ${l}`);
            }
            return l;
        });

        return cleanedLocations;
    }

    static async validatePeopleData(req, people) {
        let cleanedPeople = [];
        if (people.length > 0) {
            cleanedPeople = people.map(p => {
                if (!p.nameAr || typeof p.nameAr !== 'string') {
                    throw new Error(req.__('validation.required', { field: req.__('fields.name_ar') }));
                }

                const cleanedPerson = {
                    nameAr: p.nameAr.trim(),
                    // status: p.status || 0,
                    // statusChangedAt: p.statusChangedAt || null,
                    // statusChangedByUser: p.statusChangedByUser || null,
                    // statusChangedByDepartment: p.statusChangedByDepartment || null
                };

                if (!p.nameAr || typeof p.nameAr !== 'string') {
                    throw new Error(req.__('validation.required', { field: req.__('fields.name_ar') }));
                }
                // Optional fields
                if (p.nameEn) {
                    cleanedPerson.nameEn = p.nameEn.trim();
                }

                if (p.nationality) {
                    cleanedPerson.nationality = p.nationality.trim();
                } else {
                    throw new Error(req.__('validation.required', { field: req.__('fields.nationality') }));
                }

                if (p.nationalId) {
                    cleanedPerson.nationalId = p.nationalId.trim();
                } else {
                    throw new Error(req.__('validation.required', { field: req.__('fields.national_id') }));
                }

                return cleanedPerson;
            });
        } else {
            throw new Error(req.__('validation.required', { field: req.__('fields.people') }));
        }
        return cleanedPeople;
    }

    static async validateEquipmentsData(req, equipments) {
        let cleanedEquipments = [];
        if (equipments.length > 0) {
            cleanedEquipments = equipments.map(e => {
                const cleanedEquipment = {};

                if (e.nameAr) {
                    cleanedEquipment.nameAr = e.nameAr.trim();
                }
                if (e.nameEn) {
                    cleanedEquipment.nameEn = e.nameEn.trim();
                }
                if (e.descriptionAr) {
                    cleanedEquipment.descriptionAr = e.descriptionAr.trim();
                }
                if (e.descriptionEn) {
                    cleanedEquipment.descriptionEn = e.descriptionEn.trim();
                }
                if (e.count) {
                    if (!isFinite(parseInt(e.count)) || e.count < 1) {
                        throw new Error(req.__('messages.invalid_equipment_count'));
                    }
                    cleanedEquipment.count = parseInt(e.count);
                }

                return cleanedEquipment;
            });
        }
        return cleanedEquipments;
    }

    static async validateVehiclesData(req, vehicles) {
        let cleanedVehicles = [];
        if (vehicles.length > 0) {
            cleanedVehicles = vehicles.map(v => {
                const cleanedVehicle = {};

                if (v.type) {
                    cleanedVehicle.type = v.type.trim();
                } else {
                    throw new Error(req.__('validation.required', { field: req.__('fields.vehicle_type') }));
                }

                if (v.plateNumber) {
                    cleanedVehicle.plateNumber = v.plateNumber.trim();
                } else {
                    throw new Error(req.__('validation.required', { field: req.__('fields.plate_number') }));
                }

                if (v.color) {
                    cleanedVehicle.color = v.color.trim();
                } else {
                    throw new Error(req.__('validation.required', { field: req.__('fields.color') }));
                }
                return cleanedVehicle;
            });
        }
        return cleanedVehicles;
    }

    static async validateResponsibleUser(req, responsibleId) {
        if (responsibleId) {
            const user = await User.findById(responsibleId).select('_id');
            if (!user) {
                throw new Error(req.__('messages.responsible_user_not_found'));
            }
        }
    }

    static async validateCompany(req, companyId) {
        if (companyId) {
            const company = await Company.findById(companyId).select('_id');
            if (!company) {
                throw new Error(req.__('messages.company_not_found'));
            }
        }
    }

    static async validateStartingDepartment(req, departmentId) {
        if (departmentId) {
            const department = await Department.findById(departmentId).select('_id');
            if (!department) {
                throw new Error(req.__('messages.starting_department_not_found'));
            }
        }
    }
}