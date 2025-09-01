
export const uniqueValidation = (model, field) => {
    return async (value, { req }) => {
        const query = { [field]: value/* , isDeleted: { $in: [true, false] } */ };

        const existingInstance = await model.findOne(query).withDeleted();

        // If updating,  allow the same value if it's from the current record
        const currentId = req.params.id || req.body.id;
        if (existingInstance && existingInstance._id.toString() !== currentId) {
            throw new Error(req.__('validation.unique', {
                field: req.__(`fields.${field}_field`)
            }));
        }

        return true;
    };
};

export const notFutureDate = (field) => {
    return async (value, { req }) => {
        const today = new Date();
        const date = new Date(value);

        if (date > today) {
            throw new Error(req.__('validation.not_future_date', {
                field: req.__(`fields.${field}_field`)
            }));
        }

        return true;
    };
};

export const notPastDate = (field) => {
    return async (value, { req }) => {
        const today = new Date();
        const date = new Date(value);

        if (date < today) {
            throw new Error(req.__('validation.not_past_date', {
                field: req.__(`fields.${field}_field`)
            }));
        }

        return true;
    };
};


export const startTimeBeforeEndTime = (startTime) => {
    return async (value, { req }) => {
        const endTime = value;
        const start = startTime;
        if (!start || !value) return true; // Skip validation if startTime or endTime is not provided

        const startDate = new Date(`1970-01-01T${start}:00`);
        const endDate = new Date(`1970-01-01T${endTime}:00`);

        if (startDate >= endDate) {
            throw new Error(req.__('validation.start_before_end'));
        }
        return true;
    }
}

export const existsInDb = (Model) => {
    return async (value, { req }) => {
        if (!value) return true;
        const exists = await Model.findById(value);
        if (!exists) {
            throw new Error(req.__('validation.record_not_found', {
                record: req.__(`model.${Model.modelName.toLowerCase()}`)
            }));
        }
        return true;
    };
};

export const requiredUnless = (refValue, value, msgs) => {
    if (!refValue) {
        if (value === undefined || value === '' || value === null) {
            throw new Error(msgs);
        }
    }
    return true;
}
