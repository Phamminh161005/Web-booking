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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateTourDto = exports.ItineraryDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const class_validator_2 = require("class-validator");
let IsStartDateValid = class IsStartDateValid {
    validate(dateStr, args) {
        if (!dateStr)
            return false;
        const inputDate = new Date(dateStr);
        if (Number.isNaN(inputDate.getTime()))
            return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        inputDate.setHours(0, 0, 0, 0);
        if (inputDate < today)
            return false;
        const minDate = new Date(today);
        minDate.setDate(today.getDate() + 30);
        return inputDate >= minDate;
    }
    defaultMessage(args) {
        return 'Ngày khởi hành không được trong quá khứ và phải cách hôm nay ít nhất 30 ngày';
    }
};
IsStartDateValid = __decorate([
    (0, class_validator_2.ValidatorConstraint)({ name: 'isStartDateValid', async: false })
], IsStartDateValid);
class ItineraryDto {
    day;
    title;
    content;
}
exports.ItineraryDto = ItineraryDto;
__decorate([
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)({}, { message: 'Day phải là số' }),
    (0, class_validator_1.Min)(1, { message: 'Day phải >= 1' }),
    __metadata("design:type", Number)
], ItineraryDto.prototype, "day", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)({ message: 'Title không được trống' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ItineraryDto.prototype, "title", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)({ message: 'Content không được trống' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ItineraryDto.prototype, "content", void 0);
class CreateTourDto {
    name;
    description;
    price;
    destinationId;
    startDate;
    slot;
    duration;
    image;
    categoryIds;
    images;
    itineraries;
}
exports.CreateTourDto = CreateTourDto;
__decorate([
    (0, class_validator_1.IsNotEmpty)({ message: 'Tên tour không được để trống' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTourDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTourDto.prototype, "description", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)({}, { message: 'Giá tour phải là số' }),
    (0, class_validator_1.Min)(0, { message: 'Giá phải >= 0' }),
    __metadata("design:type", Number)
], CreateTourDto.prototype, "price", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)({}, { message: 'destinationId phải là số' }),
    __metadata("design:type", Number)
], CreateTourDto.prototype, "destinationId", void 0);
__decorate([
    (0, class_validator_1.IsDateString)({}, { message: 'Ngày không đúng format ISO' }),
    (0, class_validator_2.Validate)(IsStartDateValid),
    __metadata("design:type", String)
], CreateTourDto.prototype, "startDate", void 0);
__decorate([
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)({}, { message: 'Slot phải là số' }),
    (0, class_validator_1.Min)(1, { message: 'Slot phải > 0' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreateTourDto.prototype, "slot", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTourDto.prototype, "duration", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTourDto.prototype, "image", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)({}, { each: true, message: 'Category phải là số' }),
    __metadata("design:type", Array)
], CreateTourDto.prototype, "categoryIds", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsUrl)({}, { each: true, message: 'Image phải là URL hợp lệ' }),
    __metadata("design:type", Array)
], CreateTourDto.prototype, "images", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => ItineraryDto),
    __metadata("design:type", Array)
], CreateTourDto.prototype, "itineraries", void 0);
//# sourceMappingURL=create-tour.dto.js.map