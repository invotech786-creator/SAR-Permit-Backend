export const exportHandler = (exportFn, filePrefix) => {
    return async (req, res, next) => {
        try {
            const buffer = await exportFn(req);

            // Validate buffer exists and has content
            if (!buffer || !Buffer.isBuffer(buffer) || buffer.length === 0) {
                throw new Error('Failed to generate export file - empty or invalid buffer');
            }

            console.log('Buffer generated successfully, size:', buffer.length);

            // Generate filename with timestamp
            const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
            const filename = `${filePrefix}_${timestamp}.xlsx`;

            // Set headers for file download
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
            res.setHeader('Content-Length', buffer.length.toString());

            // Send the file
            res.send(buffer);
        } catch (err) {
            next(err);
        }
    };
};