import mongoose from 'mongoose';
import RevisionModelService from '../services/revisionModelService.js';
import asyncHandler from '../utils/asyncHandler.js';


export const getModelAllHistory = asyncHandler(async (req, res) => {
    const result = await RevisionModelService.getModelAllHistoryService(req);
    res.status(200).json({ success: true, data: result });
});

export const getEntityHistory = asyncHandler(async (req, res) => {
    const { entityId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(entityId)) {
        return res.status(400).json({ success: false, message: req.__('messages.invalid_id') });
    }
    const meetingProcess = await RevisionModelService.getEntityHistoryService(req);
    if (!meetingProcess) {
        return res.status(404).json({ success: false, message: req.__('messages.record_not_found', { record: req.__('model.process') }) });
    }
    res.status(200).json({ success: true, data: meetingProcess });
});
