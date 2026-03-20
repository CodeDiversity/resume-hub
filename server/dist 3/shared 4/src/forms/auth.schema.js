"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegisterSchema = exports.LoginSchema = void 0;
const zod_1 = require("zod");
exports.LoginSchema = zod_1.z.object({
    email: zod_1.z.string().min(1, 'Email is required').email('Invalid email format'),
    password: zod_1.z.string().min(1, 'Password is required'),
}).strict();
exports.RegisterSchema = zod_1.z.object({
    email: zod_1.z.string().min(1, 'Email is required').email('Invalid email format'),
    password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: zod_1.z.string().min(1, 'Please confirm your password'),
}).strict().refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
});
//# sourceMappingURL=auth.schema.js.map