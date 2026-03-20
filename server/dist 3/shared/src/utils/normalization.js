"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizePhone = normalizePhone;
exports.normalizeLinkedIn = normalizeLinkedIn;
exports.normalizeWebsite = normalizeWebsite;
exports.normalizeEmail = normalizeEmail;
const libphonenumber_js_1 = require("libphonenumber-js");
function normalizePhone(input) {
    const trimmed = input.trim();
    if (!trimmed)
        return '';
    try {
        const phoneNumber = (0, libphonenumber_js_1.parsePhoneNumberFromString)(trimmed, 'US');
        if (phoneNumber) {
            return phoneNumber.formatNational();
        }
    }
    catch {
    }
    return trimmed;
}
function canonicalizeUrl(url) {
    const hasHash = url.hash && url.hash.length > 0;
    const isRootPath = url.pathname === '/';
    let trimmedPath;
    if (isRootPath && hasHash) {
        trimmedPath = '/';
    }
    else if (isRootPath) {
        trimmedPath = '';
    }
    else {
        trimmedPath = url.pathname.replace(/\/+$/, '');
    }
    return `${url.protocol}//${url.host}${trimmedPath}${url.search}${url.hash}`;
}
function normalizeLinkedIn(input) {
    const trimmed = input.trim();
    if (!trimmed)
        return '';
    if (!trimmed.includes('/') && !trimmed.includes('.')) {
        return `https://www.linkedin.com/in/${trimmed}`;
    }
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
        const parsed = new URL(candidate);
        if (!parsed.hostname.toLowerCase().includes('linkedin.com')) {
            return trimmed;
        }
        if (parsed.hostname.toLowerCase() === 'linkedin.com') {
            parsed.hostname = 'www.linkedin.com';
        }
        parsed.protocol = 'https:';
        return canonicalizeUrl(parsed);
    }
    catch {
        return trimmed;
    }
}
function normalizeWebsite(input) {
    const trimmed = input.trim();
    if (!trimmed)
        return '';
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
        const parsed = new URL(candidate);
        parsed.protocol = 'https:';
        return canonicalizeUrl(parsed);
    }
    catch {
        return trimmed;
    }
}
function normalizeEmail(input) {
    const trimmed = input.trim();
    if (!trimmed)
        return '';
    return trimmed.toLowerCase();
}
//# sourceMappingURL=normalization.js.map