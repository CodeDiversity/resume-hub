"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ParserModule = void 0;
const common_1 = require("@nestjs/common");
const parser_service_1 = require("./parser.service");
const parser_controller_1 = require("./parser.controller");
const bullets_module_1 = require("../bullets/bullets.module");
const parser_engine_module_1 = require("./parser-engine.module");
const analysis_module_1 = require("../analysis/analysis.module");
let ParserModule = class ParserModule {
};
exports.ParserModule = ParserModule;
exports.ParserModule = ParserModule = __decorate([
    (0, common_1.Module)({
        imports: [bullets_module_1.BulletsModule, parser_engine_module_1.ParserEngineModule, analysis_module_1.AnalysisModule],
        providers: [parser_service_1.ParserService],
        controllers: [parser_controller_1.ParserController],
        exports: [parser_service_1.ParserService],
    })
], ParserModule);
//# sourceMappingURL=parser.module.js.map