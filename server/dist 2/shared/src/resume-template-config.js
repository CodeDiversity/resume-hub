"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_TEMPLATE_CONFIG = exports.ALLOWED_FONT_FAMILIES = exports.ALLOWED_TEMPLATE_IDS = void 0;
exports.isValidHexColor = isValidHexColor;
exports.isValidTemplateId = isValidTemplateId;
exports.isValidFontFamily = isValidFontFamily;
exports.normalizeTemplateConfig = normalizeTemplateConfig;
exports.ALLOWED_TEMPLATE_IDS = ['classic', 'modern', 'minimal'];
exports.ALLOWED_FONT_FAMILIES = ['Roboto', 'Open Sans', 'Lato', 'Arial'];
exports.DEFAULT_TEMPLATE_CONFIG = {
    templateId: 'classic',
    themeColor: '#333333',
    fontFamily: 'Roboto',
};
function isValidHexColor(color) {
    return /^#(?:[0-9A-Fa-f]{6})$/.test(color);
}
function isValidTemplateId(templateId) {
    return exports.ALLOWED_TEMPLATE_IDS.includes(templateId);
}
function isValidFontFamily(fontFamily) {
    return exports.ALLOWED_FONT_FAMILIES.includes(fontFamily);
}
function normalizeTemplateConfig(config) {
    const normalizedThemeColor = isValidHexColor(config.themeColor ?? '')
        ? config.themeColor
        : exports.DEFAULT_TEMPLATE_CONFIG.themeColor;
    return {
        templateId: isValidTemplateId(config.templateId ?? '')
            ? config.templateId
            : exports.DEFAULT_TEMPLATE_CONFIG.templateId,
        themeColor: normalizedThemeColor,
        fontFamily: isValidFontFamily(config.fontFamily ?? '')
            ? config.fontFamily
            : exports.DEFAULT_TEMPLATE_CONFIG.fontFamily,
    };
}
//# sourceMappingURL=resume-template-config.js.map