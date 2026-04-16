"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TourRequestController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const tour_request_service_1 = require("./tour-request.service");
const create_tour_request_dto_1 = require("./dto/create-tour-request.dto");
const update_tour_request_status_dto_1 = require("./dto/update-tour-request-status.dto");
const agent_respond_tour_request_dto_1 = require("./dto/agent-respond-tour-request.dto");
let TourRequestController = class TourRequestController {
    tourRequestService;
    constructor(tourRequestService) {
        this.tourRequestService = tourRequestService;
    }
    create(req, dto) {
        return this.tourRequestService.create(req.user.id, dto);
    }
    findMy(req) {
        return this.tourRequestService.findMyRequests(Number(req.user.id));
    }
    findAll(req, status, search) {
        return this.tourRequestService.findAllForRole(req.user.role, req.user.id, status, search);
    }
    updateStatus(req, id, dto) {
        return this.tourRequestService.updateStatus(id, dto, {
            id: req.user.id,
            role: req.user.role,
        });
    }
    agentResponse(req, id, dto) {
        return this.tourRequestService.agentRespond(id, dto, {
            id: req.user.id,
            role: req.user.role,
        });
    }
};
exports.TourRequestController = TourRequestController;
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('USER'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_tour_request_dto_1.CreateTourRequestDto]),
    __metadata("design:returntype", void 0)
], TourRequestController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('my'),
    (0, roles_decorator_1.Roles)('USER', 'ADMIN', 'AGENT'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], TourRequestController.prototype, "findMy", null);
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)('USER', 'ADMIN', 'AGENT'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('status')),
    __param(2, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], TourRequestController.prototype, "findAll", null);
__decorate([
    (0, common_1.Patch)(':id/status'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, update_tour_request_status_dto_1.UpdateTourRequestStatusDto]),
    __metadata("design:returntype", void 0)
], TourRequestController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Patch)(':id/agent-response'),
    (0, roles_decorator_1.Roles)('AGENT'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, agent_respond_tour_request_dto_1.AgentRespondTourRequestDto]),
    __metadata("design:returntype", void 0)
], TourRequestController.prototype, "agentResponse", null);
exports.TourRequestController = TourRequestController = __decorate([
    (0, common_1.Controller)('tour-requests'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt'), roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [tour_request_service_1.TourRequestService])
], TourRequestController);
//# sourceMappingURL=tour-request.controller.js.map