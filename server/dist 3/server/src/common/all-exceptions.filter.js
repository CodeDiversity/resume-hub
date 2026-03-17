"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AllExceptionsFilter = void 0;
const common_1 = require("@nestjs/common");
let AllExceptionsFilter = class AllExceptionsFilter {
    constructor() {
        this.logger = new common_1.Logger('ExceptionFilter');
    }
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        const status = exception instanceof common_1.HttpException
            ? exception.getStatus()
            : common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        const exceptionResponse = exception instanceof common_1.HttpException
            ? exception.getResponse()
            : 'Internal server error';
        let userMessage;
        let errorDetails = null;
        if (status === common_1.HttpStatus.BAD_REQUEST && typeof exceptionResponse !== 'string') {
            const validationResponse = exceptionResponse;
            if (validationResponse.message && Array.isArray(validationResponse.message)) {
                const messages = validationResponse.message;
                if (messages.length > 0) {
                    const firstError = messages[0];
                    if (typeof firstError === 'string') {
                        userMessage = firstError;
                    }
                    else if (firstError.constraints) {
                        const constraints = Object.values(firstError.constraints);
                        userMessage = `${firstError.property}: ${constraints[0]}`;
                    }
                    else {
                        userMessage = 'Please check your input and try again.';
                    }
                }
                else {
                    userMessage = 'Please check your input and try again.';
                }
                errorDetails = messages;
            }
            else if (validationResponse.message) {
                userMessage = validationResponse.message;
            }
            else {
                userMessage = 'Please check your input and try again.';
            }
        }
        else if (typeof exceptionResponse === 'string') {
            userMessage = exceptionResponse;
        }
        else {
            userMessage = exceptionResponse.message || 'Internal server error';
        }
        const errorCode = exceptionResponse.errorCode || null;
        const errorResponse = {
            statusCode: status,
            timestamp: new Date().toISOString(),
            path: request.url,
            method: request.method,
            message: userMessage,
            ...(errorCode && { errorCode }),
            ...(errorDetails && { details: errorDetails }),
        };
        if (status >= 500) {
            this.logger.error(`${request.method} ${request.url} ${status}`, exception instanceof Error ? exception.stack : String(exception));
        }
        else {
            this.logger.warn(`${request.method} ${request.url} ${status} - ${userMessage}`);
        }
        response.status(status).json(errorResponse);
    }
};
exports.AllExceptionsFilter = AllExceptionsFilter;
exports.AllExceptionsFilter = AllExceptionsFilter = __decorate([
    (0, common_1.Catch)()
], AllExceptionsFilter);
//# sourceMappingURL=all-exceptions.filter.js.map