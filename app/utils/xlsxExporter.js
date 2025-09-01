// utils/xlsxExporter.js
import XLSX from 'xlsx';

class XLSXExporter {
  constructor() {
    this.workbook = null;
  }

  /**
   * Export data to XLSX format
   * @param {Object} options - Export configuration
   * @param {Array} options.data - Array of data to export
   * @param {Array} options.columns - Column definitions
   * @param {String} options.sheetName - Name of the worksheet
   * @param {Object} options.formatting - Optional formatting options
   * @returns {Buffer} XLSX file buffer
   */
  async exportToXLSX(options) {
    try {
      const {
        data,
        columns,
        sheetName = 'Sheet1',
        formatting = {}
      } = options;

      if (!data || !Array.isArray(data)) {
        throw new Error('Data must be a non-empty array');
      }

      if (data.length === 0) {
        throw new Error('Data array is empty - no records to export');
      }

      if (!columns || !Array.isArray(columns)) {
        throw new Error('Columns must be defined as an array');
      }

      if (columns.length === 0) {
        throw new Error('Columns array is empty - no columns defined');
      }

      console.log(`Exporting ${data.length} records with ${columns.length} columns`); // Debug log

      // Transform data based on column definitions
      const transformedData = this.transformData(data, columns);
      
      if (!transformedData || transformedData.length === 0) {
        throw new Error('Data transformation failed - no transformed data');
      }

      console.log('Data transformation completed successfully'); // Debug log
      
      // Create workbook and worksheet
      this.workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(transformedData, {
        header: columns.map(col => col.header || col.key)
      });

      if (!worksheet) {
        throw new Error('Failed to create worksheet from data');
      }

      console.log('Worksheet created successfully'); // Debug log

      // Apply formatting if provided
      if (formatting.columnWidths) {
        worksheet['!cols'] = formatting.columnWidths;
      }

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(this.workbook, worksheet, sheetName);

      // Generate buffer
      const buffer = XLSX.write(this.workbook, { type: 'buffer', bookType: 'xlsx' });
      
      if (!buffer || buffer.length === 0) {
        throw new Error('Failed to generate XLSX buffer');
      }

      console.log(`XLSX buffer generated successfully, size: ${buffer.length} bytes`); // Debug log
      
      return buffer;
    } catch (error) {
      console.error('XLSXExporter error:', error);
      throw new Error(`XLSX Export failed: ${error.message}`);
    }
  }

  /**
   * Transform raw data based on column definitions
   * @param {Array} data - Raw data array
   * @param {Array} columns - Column definitions
   * @returns {Array} Transformed data
   */
  transformData(data, columns) {
    return data.map(item => {
      const transformedItem = {};
      
      columns.forEach(column => {
        const { key, header, transform, path } = column;
        let value;

        // Handle nested properties (e.g., 'role.name')
        if (path) {
          value = this.getNestedValue(item, path);
        } else {
          value = item[key];
        }

        // Apply transformation function if provided
        if (transform && typeof transform === 'function') {
          value = transform(value, item);
        }

        // Handle null/undefined values
        if (value === null || value === undefined) {
          value = '';
        }

        transformedItem[header || key] = value;
      });

      return transformedItem;
    });
  }

  /**
   * Get nested object value using dot notation
   * @param {Object} obj - Source object
   * @param {String} path - Dot notation path (e.g., 'role.name')
   * @returns {*} Value at path
   */
  getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : null;
    }, obj);
  }
}

export default XLSXExporter;