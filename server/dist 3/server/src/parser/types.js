"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SuggestionCategory = exports.ActionType = exports.Proficiency = void 0;
const analysis_schema_1 = require("../../../shared/src/analysis.schema");
Object.defineProperty(exports, "ActionType", { enumerable: true, get: function () { return analysis_schema_1.ActionType; } });
Object.defineProperty(exports, "SuggestionCategory", { enumerable: true, get: function () { return analysis_schema_1.SuggestionCategory; } });
var Proficiency;
(function (Proficiency) {
    Proficiency["BEGINNER"] = "BEGINNER";
    Proficiency["INTERMEDIATE"] = "INTERMEDIATE";
    Proficiency["ADVANCED"] = "ADVANCED";
    Proficiency["EXPERT"] = "EXPERT";
})(Proficiency || (exports.Proficiency = Proficiency = {}));
//# sourceMappingURL=types.js.map