"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding database...');
    const hashed = await bcrypt_1.default.hash('123456', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'testadmin@gmail.com' },
        update: {},
        create: {
            email: 'testadmin@gmail.com',
            password: hashed,
            fullName: 'Admin System',
            role: 'ADMIN',
        },
    });
    const agent = await prisma.user.upsert({
        where: { email: 'testagent@gmail.com' },
        update: {},
        create: {
            email: 'testagent@gmail.com',
            password: hashed,
            fullName: 'Travel Agent',
            role: 'AGENT',
            phone: '0988888888',
            address: 'Hà Nội',
        },
    });
    const user = await prisma.user.upsert({
        where: { email: 'testuser@gmail.com' },
        update: {},
        create: {
            email: 'testuser@gmail.com',
            password: hashed,
            fullName: 'Nguyễn Văn A',
            phone: '0977777777',
        },
    });
    const hanoi = await prisma.destination.create({
        data: {
            name: 'Hà Nội',
            description: 'Thủ đô Việt Nam',
            image: '/images/hanoi.webp',
        },
    });
    const sapa = await prisma.destination.create({
        data: {
            name: 'Sa Pa',
            description: 'Vùng núi Tây Bắc',
            image: '/images/Sapa.webp',
        },
    });
    const hagiang = await prisma.destination.create({
        data: {
            name: 'Hà Giang',
            description: 'Cao nguyên đá',
            image: '/images/hagiang1.jpg',
        },
    });
    const halong = await prisma.destination.create({
        data: {
            name: 'Hạ Long',
            description: 'Vịnh Hạ Long',
            image: '/images/halong.webp',
        },
    });
    const trekking = await prisma.category.create({
        data: { name: 'Trekking' },
    });
    const hiking = await prisma.category.create({
        data: { name: 'Hiking' },
    });
    const camping = await prisma.category.create({
        data: { name: 'Camping' },
    });
    const sanmay = await prisma.category.create({
        data: { name: 'Săn mây' },
    });
    const adventure = await prisma.category.create({
        data: { name: 'Khám phá' },
    });
    const cultural = await prisma.category.create({
        data: { name: 'Văn hóa' },
    });
    const tours = await Promise.all([
        prisma.tour.create({
            data: {
                name: 'Trekking Fansipan 2N1Đ',
                description: 'Leo Fansipan và trekking rừng',
                price: 1800000,
                image: '/images/fansipan.jpg',
                startDate: new Date('2026-04-10'),
                slot: 10,
                duration: '2N1Đ',
                destinationId: sapa.id,
                agentId: agent.id,
                categories: {
                    create: [{ category: { connect: { id: trekking.id } } }],
                },
            },
        }),
        prisma.tour.create({
            data: {
                name: 'Săn mây Tà Xùa 2N1Đ',
                description: 'Săn mây sống lưng khủng long',
                price: 1500000,
                image: '/images/taxua1.jpg',
                startDate: new Date('2026-04-12'),
                slot: 12,
                duration: '2N1Đ',
                destinationId: sapa.id,
                agentId: agent.id,
                categories: {
                    create: [{ category: { connect: { id: sanmay.id } } }],
                },
            },
        }),
        prisma.tour.create({
            data: {
                name: 'Camping Ba Vì',
                description: 'Cắm trại và BBQ',
                price: 900000,
                image: '/images/bavi1.jpg',
                startDate: new Date('2026-04-15'),
                slot: 15,
                duration: '1N',
                destinationId: hanoi.id,
                agentId: agent.id,
                categories: {
                    create: [{ category: { connect: { id: camping.id } } }],
                },
            },
        }),
        prisma.tour.create({
            data: {
                name: 'Hiking Hà Giang',
                description: 'Mã Pì Lèng và sông Nho Quế',
                price: 2200000,
                image: '/images/hagiang1.jpg',
                startDate: new Date('2026-04-18'),
                slot: 10,
                duration: '3N2Đ',
                destinationId: hagiang.id,
                agentId: agent.id,
                categories: {
                    create: [{ category: { connect: { id: hiking.id } } }],
                },
            },
        }),
        prisma.tour.create({
            data: {
                name: 'Kayak Hạ Long',
                description: 'Chèo kayak khám phá hang động',
                price: 1200000,
                image: '/images/kayak1.jpg',
                startDate: new Date('2026-04-20'),
                slot: 20,
                duration: '1N',
                destinationId: halong.id,
                agentId: agent.id,
                categories: {
                    create: [{ category: { connect: { id: cultural.id } } }],
                },
            },
        }),
        prisma.tour.create({
            data: {
                name: 'Leo núi Sa Pa',
                description: 'Leo núi và săn mây',
                price: 1600000,
                image: '/images/Sapa.webp',
                startDate: new Date('2026-04-22'),
                slot: 8,
                duration: '2N1Đ',
                destinationId: sapa.id,
                agentId: agent.id,
                categories: {
                    create: [{ category: { connect: { id: trekking.id } } }],
                },
            },
        }),
        prisma.tour.create({
            data: {
                name: 'Motor Tour Hà Giang',
                description: 'Phượt xe máy',
                price: 2500000,
                image: '/images/motor1.jpg',
                startDate: new Date('2026-04-24'),
                slot: 10,
                duration: '3N2Đ',
                destinationId: hagiang.id,
                agentId: agent.id,
                categories: {
                    create: [{ category: { connect: { id: adventure.id } } }],
                },
            },
        }),
        prisma.tour.create({
            data: {
                name: 'Rừng Cúc Phương',
                description: 'Trekking rừng',
                price: 1000000,
                image: '/images/ninhbinh.webp',
                startDate: new Date('2026-04-26'),
                slot: 15,
                duration: '1N',
                destinationId: hanoi.id,
                agentId: agent.id,
                categories: {
                    create: [{ category: { connect: { id: trekking.id } } }],
                },
            },
        }),
        prisma.tour.create({
            data: {
                name: 'Thác Bản Giốc',
                description: 'Khám phá thác',
                price: 1700000,
                image: '/images/bangioc1.jpg',
                startDate: new Date('2026-04-28'),
                slot: 10,
                duration: '2N1Đ',
                destinationId: hagiang.id,
                agentId: agent.id,
                categories: {
                    create: [{ category: { connect: { id: adventure.id } } }],
                },
            },
        }),
        prisma.tour.create({
            data: {
                name: 'Làng bản Tây Bắc',
                description: 'Khám phá văn hóa',
                price: 1400000,
                image: '/images/langban1.jpg',
                startDate: new Date('2026-04-30'),
                slot: 12,
                duration: '2N1Đ',
                destinationId: sapa.id,
                agentId: agent.id,
                categories: {
                    create: [{ category: { connect: { id: adventure.id } } }],
                },
            },
        }),
    ]);
    await prisma.tourImage.createMany({
        data: [
            { tourId: tours[0].id, url: '/images/fansipan.jpg' },
            { tourId: tours[0].id, url: '/images/fansipan2.jpg' },
            { tourId: tours[0].id, url: '/images/fansipan3.jpg' },
            { tourId: tours[1].id, url: '/images/taxua1.jpg' },
            { tourId: tours[1].id, url: '/images/taxua2.jpg' },
            { tourId: tours[1].id, url: '/images/taxua3.jpg' },
            { tourId: tours[2].id, url: '/images/bavi1.jpg' },
            { tourId: tours[2].id, url: '/images/bavi2.jpg' },
            { tourId: tours[2].id, url: '/images/bavi3.jpg' },
            { tourId: tours[3].id, url: '/images/hagiang1.jpg' },
            { tourId: tours[3].id, url: '/images/hagiang2.jpg' },
            { tourId: tours[3].id, url: '/images/hagiang3.jpg' },
            { tourId: tours[4].id, url: '/images/kayak1.jpg' },
            { tourId: tours[4].id, url: '/images/kayak2.jpg' },
            { tourId: tours[4].id, url: '/images/kayak3.jpg' },
            { tourId: tours[6].id, url: '/images/motor1.jpg' },
            { tourId: tours[6].id, url: '/images/motor2.jpg' },
            { tourId: tours[6].id, url: '/images/motor3.jpg' },
            { tourId: tours[7].id, url: '/images/cucphuong1.jpg' },
            { tourId: tours[7].id, url: '/images/cucphuong2.jpg' },
            { tourId: tours[7].id, url: '/images/cucphuong3.jpg' },
            { tourId: tours[8].id, url: '/images/bangioc1.jpg' },
            { tourId: tours[8].id, url: '/images/bangioc2.jpg' },
            { tourId: tours[8].id, url: '/images/bangioc3.jpg' },
            { tourId: tours[9].id, url: '/images/langban1.jpg' },
            { tourId: tours[9].id, url: '/images/langban2.jpg' },
            { tourId: tours[9].id, url: '/images/langban3.jpg' },
        ],
    });
    await prisma.bookingTour.create({
        data: {
            tourId: tours[0].id,
            userId: user.id,
            guestCount: 2,
            totalPrice: 3600000,
            tripDate: new Date('2026-04-10'),
        },
    });
    await prisma.reviewTour.create({
        data: {
            tourId: tours[0].id,
            userId: user.id,
            rating: 5,
            comment: 'Tour trekking rất tuyệt',
        },
    });
    console.log('Seed completed!');
}
main()
    .catch(console.error)
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map