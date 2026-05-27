"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcrypt"));
const prisma = new client_1.PrismaClient({ log: ['error'] });
async function main() {
    console.log('Cleaning up existing data...');
    await prisma.auditLog.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.refundRequest.deleteMany();
    await prisma.bundleItem.deleteMany();
    await prisma.bundle.deleteMany();
    await prisma.ticketReply.deleteMany();
    await prisma.supportTicket.deleteMany();
    await prisma.wishlist.deleteMany();
    await prisma.promoCode.deleteMany();
    await prisma.invoice.deleteMany();
    await prisma.payment.deleteMany();
    await prisma.licenseKey.deleteMany();
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.cartItem.deleteMany();
    await prisma.cart.deleteMany();
    await prisma.productRecommendation.deleteMany();
    await prisma.productReview.deleteMany();
    await prisma.productFAQ.deleteMany();
    await prisma.productImage.deleteMany();
    await prisma.product.deleteMany();
    await prisma.category.deleteMany();
    await prisma.vendor.deleteMany();
    await prisma.userRole.deleteMany();
    await prisma.role.deleteMany();
    await prisma.userPreference.deleteMany();
    await prisma.user.deleteMany();
    console.log('Seeding new data...');
    const roles = [
        { name: 'ADMIN', description: 'Administrator with full access' },
        { name: 'CUSTOMER', description: 'Regular customer' },
        { name: 'FINANCE', description: 'Finance and billing management' },
        { name: 'SUPPORT', description: 'Customer support representative' },
        { name: 'PRODUCT_MANAGER', description: 'Product and catalog manager' }
    ];
    const createdRoles = {};
    for (const r of roles) {
        createdRoles[r.name] = await prisma.role.create({ data: r });
    }
    const hashedPassword = await bcrypt.hash('password123', 10);
    const usersToCreate = [
        { name: 'Admin Utama', email: 'admin@appvault.id', role: 'ADMIN' },
        { name: 'Budi Customer', email: 'customer@appvault.id', role: 'CUSTOMER' },
        { name: 'Siti Finance', email: 'finance@appvault.id', role: 'FINANCE' },
        { name: 'Agus Support', email: 'support@appvault.id', role: 'SUPPORT' },
        { name: 'Dina PM', email: 'pm@appvault.id', role: 'PRODUCT_MANAGER' },
    ];
    const createdUsers = {};
    for (const u of usersToCreate) {
        createdUsers[u.role] = await prisma.user.create({
            data: {
                name: u.name,
                email: u.email,
                password: hashedPassword,
                status: client_1.UserStatus.ACTIVE,
                userRoles: {
                    create: { roleId: createdRoles[u.role].id },
                },
            },
        });
    }
    const categories = [
        { name: 'Productivity', slug: 'productivity' },
        { name: 'Design & Creative', slug: 'design-creative' },
        { name: 'AI Tools', slug: 'ai-tools' },
        { name: 'Developer Tools', slug: 'developer-tools' },
        { name: 'Business & UMKM', slug: 'business-umkm' },
        { name: 'Education', slug: 'education' },
    ];
    const createdCats = {};
    for (const c of categories) {
        createdCats[c.name] = await prisma.category.create({ data: c });
    }
    const vendors = [
        { name: 'Vault Digital', description: 'Official digital products from Vault.' },
        { name: 'EduTools Partner', description: 'Your partner in digital education.' },
        { name: 'CreatorHub', description: 'Best tools for creative minds.' },
        { name: 'DevStarter', description: 'Essential tools for developers.' },
        { name: 'UMKM Tech', description: 'Empowering local businesses.' },
        { name: 'CloudKit Store', description: 'Cloud and productivity solutions.' },
        { name: 'AI Prompt Lab', description: 'Leading AI integrations.' },
        { name: 'DesignPro Market', description: 'Professional design assets.' }
    ];
    const createdVendors = {};
    for (const v of vendors) {
        createdVendors[v.name] = await prisma.vendor.create({ data: v });
    }
    const productData = [
        {
            name: 'Notion Pro Workspace - Lifetime',
            slug: 'notion-pro-workspace-lifetime',
            shortDescription: 'Tingkatkan kolaborasi tim dengan Notion Pro. Akses tanpa batas blok selamanya.',
            description: 'Notion Pro menawarkan fitur advanced untuk tim kecil hingga menengah. Nikmati kemudahan mengatur proyek, task, dan wiki di satu tempat dengan workspace premium.',
            price: 350000, compareAtPrice: 500000, stock: 100, licenseType: client_1.LicenseType.LIFETIME, platform: client_1.PlatformType.WEB_APP,
            category: 'Productivity', vendor: 'Vault Digital', badge: 'Best Seller',
            legalNote: 'Lisensi resmi Notion, dilarang diperjualbelikan kembali secara eceran.', activationGuide: 'Login ke Notion, masuk ke Settings & Members > Upgrade > Masukkan kode unik.'
        },
        {
            name: 'Microsoft Office 2021 Professional Plus',
            slug: 'ms-office-2021-pro-plus',
            shortDescription: 'Lisensi retail MS Office 2021 Pro Plus original.',
            description: 'Word, Excel, PowerPoint, Outlook, Publisher, Access, dan Skype for Business. Lisensi seumur hidup untuk 1 PC Windows.',
            price: 250000, compareAtPrice: 1500000, stock: 50, licenseType: client_1.LicenseType.LIFETIME, platform: client_1.PlatformType.WINDOWS,
            category: 'Productivity', vendor: 'Vault Digital', badge: 'Hot',
            legalNote: 'Bind to 1 Motherboard. Original retail key.', activationGuide: 'Gunakan setup.office.com, login dengan akun Microsoft dan masukkan key.'
        },
        {
            name: 'Todoist Premium - 1 Year',
            slug: 'todoist-premium-1-year',
            shortDescription: 'Manajemen tugas jadi lebih mudah dengan Todoist Premium.',
            description: 'Dapatkan pengingat lokasi, label tak terbatas, filter kustom, dan produktivitas maksimal dengan Todoist Premium selama setahun.',
            price: 150000, compareAtPrice: 200000, stock: 45, licenseType: client_1.LicenseType.YEARLY, platform: client_1.PlatformType.WEB_APP,
            category: 'Productivity', vendor: 'CloudKit Store', badge: 'Discount',
            legalNote: 'Akun personal, resmi.', activationGuide: 'Redeem di todoist.com/redeem.'
        },
        {
            name: 'Evernote Personal - 1 Year',
            slug: 'evernote-personal-1-year',
            shortDescription: 'Catat semua ide tanpa takut kehilangan data dengan Evernote Personal.',
            description: 'Sinkronisasi tanpa batas perangkat, ukuran catatan hingga 200 MB, dan offline access yang dapat diandalkan.',
            price: 220000, compareAtPrice: 300000, stock: 30, licenseType: client_1.LicenseType.YEARLY, platform: client_1.PlatformType.WEB_APP,
            category: 'Productivity', vendor: 'CloudKit Store', badge: null,
            legalNote: 'Hanya untuk penggunaan personal.', activationGuide: 'Gunakan link redeem yang dikirimkan via email.'
        },
        {
            name: 'Adobe Creative Cloud 1 Month',
            slug: 'adobe-cc-1-month',
            shortDescription: 'Langganan 1 bulan semua aplikasi Adobe CC.',
            description: 'Akses 20+ aplikasi kreatif kelas dunia termasuk Photoshop, Illustrator, Premiere Pro, dan lainnya.',
            price: 180000, compareAtPrice: 250000, stock: 20, licenseType: client_1.LicenseType.MONTHLY, platform: client_1.PlatformType.MACOS,
            category: 'Design & Creative', vendor: 'CreatorHub', badge: 'Flash Sale',
            legalNote: 'Invite link ke akun email personal, bukan shared account.', activationGuide: 'Terima invite via email dari Adobe, accept dan mulai gunakan.'
        },
        {
            name: 'Figma Pro - 1 Year',
            slug: 'figma-pro-1-year',
            shortDescription: 'Lisensi Figma Professional untuk 1 desainer.',
            description: 'Proyek tak terbatas, riwayat versi tanpa batas, dan fitur advanced library untuk tim desain Anda.',
            price: 450000, compareAtPrice: 600000, stock: 15, licenseType: client_1.LicenseType.YEARLY, platform: client_1.PlatformType.FIGMA,
            category: 'Design & Creative', vendor: 'DesignPro Market', badge: 'New',
            legalNote: 'Resmi dari Figma.', activationGuide: 'Kami akan mengirimkan invite ke team Pro Anda.'
        },
        {
            name: 'Canva Pro Team - Lifetime',
            slug: 'canva-pro-team-lifetime',
            shortDescription: 'Akses Canva Pro seumur hidup via invite team resmi.',
            description: 'Ratusan ribu template premium, background remover, dan jutaan aset stok foto & video.',
            price: 50000, compareAtPrice: 150000, stock: 200, licenseType: client_1.LicenseType.LIFETIME, platform: client_1.PlatformType.WEB_APP,
            category: 'Design & Creative', vendor: 'DesignPro Market', badge: 'Best Seller',
            legalNote: 'Legal invite via Canva Education/Team.', activationGuide: 'Klik link invite yang kami berikan.'
        },
        {
            name: 'CorelDRAW Graphics Suite 2024',
            slug: 'coreldraw-graphics-suite-2024',
            shortDescription: 'Lisensi seumur hidup CorelDRAW 2024.',
            description: 'Software desain grafis profesional untuk ilustrasi vektor, tata letak, dan pengeditan foto.',
            price: 350000, compareAtPrice: 1000000, stock: 10, licenseType: client_1.LicenseType.LIFETIME, platform: client_1.PlatformType.WINDOWS,
            category: 'Design & Creative', vendor: 'CreatorHub', badge: null,
            legalNote: '1 PC License, no transfer.', activationGuide: 'Download installer dari web resmi Corel, masukkan serial key.'
        },
        {
            name: 'ChatGPT Plus 1 Month',
            slug: 'chatgpt-plus-1-month',
            shortDescription: 'Akses GPT-4 dan fitur premium OpenAI lainnya.',
            description: 'Dapatkan prioritas akses bahkan di saat sibuk, respon lebih cepat, dan akses prioritas ke fitur baru (DALL-E, Browsing).',
            price: 250000, compareAtPrice: 320000, stock: 25, licenseType: client_1.LicenseType.MONTHLY, platform: client_1.PlatformType.WEB_APP,
            category: 'AI Tools', vendor: 'AI Prompt Lab', badge: 'Trending',
            legalNote: 'Bukan akun sharing. Upgrade dilakukan pada akun personal Anda.', activationGuide: 'Infokan email akun OpenAI, kami akan mengirim gift link.'
        },
        {
            name: 'Midjourney Standard - 1 Month',
            slug: 'midjourney-standard-1-month',
            shortDescription: 'Generate AI Art tanpa batas dengan Midjourney Standard Plan.',
            description: 'Termasuk 15 jam fast GPU time per bulan dan unlimited relax GPU time.',
            price: 300000, compareAtPrice: 400000, stock: 12, licenseType: client_1.LicenseType.MONTHLY, platform: client_1.PlatformType.WEB_APP,
            category: 'AI Tools', vendor: 'AI Prompt Lab', badge: 'Hot',
            legalNote: 'Sesuai TOS Midjourney.', activationGuide: 'Key dikirimkan via email beserta panduan discord.'
        },
        {
            name: 'Jasper AI Creator - 1 Month',
            slug: 'jasper-ai-creator-1m',
            shortDescription: 'Copywriting otomatis dengan Jasper AI.',
            description: 'Buat blog post, ads copy, dan caption sosmed dalam hitungan detik dengan Jasper AI.',
            price: 400000, compareAtPrice: 550000, stock: 5, licenseType: client_1.LicenseType.MONTHLY, platform: client_1.PlatformType.WEB_APP,
            category: 'AI Tools', vendor: 'AI Prompt Lab', badge: null,
            legalNote: 'Akun personal, dilarang sharing password.', activationGuide: 'Redeem code di jasper.ai/redeem.'
        },
        {
            name: 'Notion AI Add-on - 1 Year',
            slug: 'notion-ai-addon-1y',
            shortDescription: 'Tambahkan kemampuan AI langsung di workspace Notion Anda.',
            description: 'Generate teks, rangkum meeting, dan temukan action items dengan Notion AI.',
            price: 500000, compareAtPrice: 700000, stock: 30, licenseType: client_1.LicenseType.YEARLY, platform: client_1.PlatformType.WEB_APP,
            category: 'AI Tools', vendor: 'Vault Digital', badge: 'Promo',
            legalNote: 'Memerlukan akun Notion aktif.', activationGuide: 'Buka Notion settings, pilih Upgrade, masukkan voucher.'
        },
        {
            name: 'JetBrains All Products Pack - 1 Year',
            slug: 'jetbrains-all-products-1y',
            shortDescription: 'Lisensi resmi semua IDE JetBrains selama 1 tahun.',
            description: 'Akses IntelliJ IDEA, PyCharm, WebStorm, PhpStorm, dan banyak lagi.',
            price: 800000, compareAtPrice: 2000000, stock: 8, licenseType: client_1.LicenseType.YEARLY, platform: client_1.PlatformType.MACOS,
            category: 'Developer Tools', vendor: 'DevStarter', badge: 'Best Value',
            legalNote: 'Educational/Personal license sah.', activationGuide: 'Login di account.jetbrains.com, masukkan token.'
        },
        {
            name: 'GitHub Copilot - 1 Year',
            slug: 'github-copilot-1y',
            shortDescription: 'AI pair programmer untuk menulis kode lebih cepat.',
            description: 'GitHub Copilot memberikan saran baris utuh hingga fungsi penuh langsung di editor Anda.',
            price: 600000, compareAtPrice: 850000, stock: 15, licenseType: client_1.LicenseType.YEARLY, platform: client_1.PlatformType.WEB_APP,
            category: 'Developer Tools', vendor: 'DevStarter', badge: 'Hot',
            legalNote: 'Tautkan ke akun GitHub personal.', activationGuide: 'Buka pengaturan GitHub, menu Copilot, masukkan license key.'
        },
        {
            name: 'Sublime Text 4 License',
            slug: 'sublime-text-4',
            shortDescription: 'Lisensi personal Sublime Text 4.',
            description: 'Editor teks super ringan, cepat, dan powerful. Berlaku seumur hidup untuk versi 4.',
            price: 450000, compareAtPrice: 650000, stock: 20, licenseType: client_1.LicenseType.LIFETIME, platform: client_1.PlatformType.WINDOWS,
            category: 'Developer Tools', vendor: 'DevStarter', badge: null,
            legalNote: 'Lisensi atas nama sendiri.', activationGuide: 'Buka menu Help > Enter License.'
        },
        {
            name: 'Postman Professional - 1 Year',
            slug: 'postman-pro-1y',
            shortDescription: 'Kolaborasi API tingkat lanjut dengan Postman Professional.',
            description: 'Fitur SSO, workspace team tak terbatas, dan integrasi CI/CD.',
            price: 700000, compareAtPrice: 900000, stock: 10, licenseType: client_1.LicenseType.YEARLY, platform: client_1.PlatformType.WINDOWS,
            category: 'Developer Tools', vendor: 'CloudKit Store', badge: 'New',
            legalNote: 'Per user license.', activationGuide: 'Redeem di dashboard Postman.'
        },
        {
            name: 'Moka POS Premium - 1 Year',
            slug: 'moka-pos-premium-1y',
            shortDescription: 'Software kasir cloud terbaik untuk UMKM Indonesia.',
            description: 'Manajemen stok, CRM pelanggan, dan analitik penjualan real-time untuk mengembangkan bisnis Anda.',
            price: 1200000, compareAtPrice: 1500000, stock: 40, licenseType: client_1.LicenseType.YEARLY, platform: client_1.PlatformType.ANDROID,
            category: 'Business & UMKM', vendor: 'UMKM Tech', badge: 'UMKM Choice',
            legalNote: 'Resmi dari Moka.', activationGuide: 'Hubungi tim support kami dengan menyertakan email akun Moka.'
        },
        {
            name: 'Jurnal.id Starter - 1 Year',
            slug: 'jurnal-id-starter-1y',
            shortDescription: 'Software akuntansi online terpercaya.',
            description: 'Otomatisasi pembukuan, invoice, dan rekonsiliasi bank.',
            price: 1000000, compareAtPrice: 1200000, stock: 25, licenseType: client_1.LicenseType.YEARLY, platform: client_1.PlatformType.WEB_APP,
            category: 'Business & UMKM', vendor: 'UMKM Tech', badge: null,
            legalNote: 'Hanya untuk pengguna baru atau perpanjangan akun starter.', activationGuide: 'Masukkan kode voucher di halaman penagihan Jurnal.'
        },
        {
            name: 'Zendesk Support Basic - 1 Year',
            slug: 'zendesk-support-basic-1y',
            shortDescription: 'Sistem tiket untuk customer service yang lebih baik.',
            description: 'Kelola pertanyaan pelanggan dari email, chat, dan sosial media dalam satu dashboard.',
            price: 800000, compareAtPrice: 1000000, stock: 5, licenseType: client_1.LicenseType.YEARLY, platform: client_1.PlatformType.WEB_APP,
            category: 'Business & UMKM', vendor: 'UMKM Tech', badge: 'Popular',
            legalNote: 'Resmi Zendesk Partner.', activationGuide: 'Berikan subdomain Zendesk Anda kepada tim kami.'
        },
        {
            name: 'Mailchimp Essentials - 1 Month',
            slug: 'mailchimp-essentials-1m',
            shortDescription: 'Kirim email marketing profesional ke pelanggan Anda.',
            description: 'Template email premium, A/B testing, dan dukungan email 24/7.',
            price: 150000, compareAtPrice: 200000, stock: 50, licenseType: client_1.LicenseType.MONTHLY, platform: client_1.PlatformType.WEB_APP,
            category: 'Business & UMKM', vendor: 'Vault Digital', badge: null,
            legalNote: 'Berlaku hingga 5000 kontak.', activationGuide: 'Apply kode di menu Billing.'
        },
        {
            name: 'Coursera Plus - 1 Year',
            slug: 'coursera-plus-1y',
            shortDescription: 'Akses tak terbatas ke 7000+ kursus di Coursera.',
            description: 'Dapatkan sertifikat dari universitas terkemuka seperti Yale, Google, dan IBM.',
            price: 1500000, compareAtPrice: 3000000, stock: 15, licenseType: client_1.LicenseType.YEARLY, platform: client_1.PlatformType.WEB_APP,
            category: 'Education', vendor: 'EduTools Partner', badge: 'Save 50%',
            legalNote: 'Legal dan terjamin. Dilarang diperjualbelikan.', activationGuide: 'Kami akan mengirim link aktivasi khusus ke email Anda.'
        },
        {
            name: 'Duolingo Super - 1 Year',
            slug: 'duolingo-super-1y',
            shortDescription: 'Belajar bahasa tanpa iklan dan fitur pro.',
            description: 'Nyawa tak terbatas, latihan kesalahan, dan tes penguasaan untuk belajar lebih cepat.',
            price: 250000, compareAtPrice: 400000, stock: 60, licenseType: client_1.LicenseType.YEARLY, platform: client_1.PlatformType.IOS,
            category: 'Education', vendor: 'EduTools Partner', badge: 'Hot',
            legalNote: 'Invite Family Plan yang legal.', activationGuide: 'Terima invite link Super Duolingo melalui email.'
        },
        {
            name: 'Udemy Pro Subscription - 1 Month',
            slug: 'udemy-pro-1m',
            shortDescription: 'Belajar IT Certification sepuasnya.',
            description: 'Ribuan kursus sertifikasi TI kelas atas (AWS, Azure, Cisco, dll).',
            price: 180000, compareAtPrice: 250000, stock: 20, licenseType: client_1.LicenseType.MONTHLY, platform: client_1.PlatformType.WEB_APP,
            category: 'Education', vendor: 'EduTools Partner', badge: null,
            legalNote: 'Sesuai TOS Udemy.', activationGuide: 'Voucher code dikirim langsung.'
        },
        {
            name: 'Skillshare Premium - 1 Year',
            slug: 'skillshare-premium-1y',
            shortDescription: 'Platform edukasi kreatif.',
            description: 'Akses penuh ke kelas desain, fotografi, dan bisnis.',
            price: 350000, compareAtPrice: 500000, stock: 35, licenseType: client_1.LicenseType.YEARLY, platform: client_1.PlatformType.WEB_APP,
            category: 'Education', vendor: 'DesignPro Market', badge: 'Promo',
            legalNote: 'Akun personal, garansi 1 tahun penuh.', activationGuide: 'Redeem code di skillshare.com/redeem.'
        }
    ];
    const createdProducts = [];
    for (const p of productData) {
        const catId = createdCats[p.category].id;
        const venId = createdVendors[p.vendor].id;
        const prod = await prisma.product.create({
            data: {
                name: p.name,
                slug: p.slug,
                shortDescription: p.shortDescription,
                description: p.description,
                price: p.price,
                compareAtPrice: p.compareAtPrice,
                stock: p.stock,
                soldCount: Math.floor(Math.random() * 100),
                ratingAverage: (Math.random() * 1 + 4).toFixed(1),
                ratingCount: Math.floor(Math.random() * 50) + 1,
                licenseType: p.licenseType,
                platform: p.platform,
                badge: p.badge,
                status: client_1.ProductStatus.PUBLISHED,
                categoryId: catId,
                vendorId: venId,
                activationGuide: p.activationGuide,
                legalNote: p.legalNote
            }
        });
        createdProducts.push(prod);
        for (let i = 0; i < 3; i++) {
            const randomKey = Math.random().toString(36).substring(2, 10).toUpperCase();
            await prisma.licenseKey.create({
                data: {
                    productId: prod.id,
                    keyValue: `${prod.slug.substring(0, 4).toUpperCase()}-${randomKey}-KEY${i}`,
                    maskedKey: `${prod.slug.substring(0, 4).toUpperCase()}-****-KEY${i}`,
                    status: 'AVAILABLE'
                }
            });
        }
    }
    const customer = createdUsers['CUSTOMER'];
    const p1 = createdProducts[0];
    const p2 = createdProducts[4];
    const order1 = await prisma.order.create({
        data: {
            userId: customer.id,
            orderNumber: 'AV-' + Date.now(),
            subtotal: p1.price,
            grandTotal: p1.price,
            status: client_1.OrderStatus.COMPLETED,
            customerName: customer.name,
            customerEmail: customer.email,
            customerWhatsapp: '08123456789',
            payment: {
                create: {
                    amount: p1.price,
                    method: client_1.PaymentMethod.QRIS,
                    status: 'PAID',
                    paidAt: new Date()
                }
            },
            items: {
                create: [{ productId: p1.id, price: p1.price, quantity: 1, subtotal: p1.price }]
            }
        }
    });
    const order2 = await prisma.order.create({
        data: {
            userId: customer.id,
            orderNumber: 'AV-' + (Date.now() + 1),
            subtotal: p2.price,
            grandTotal: p2.price,
            status: client_1.OrderStatus.COMPLETED,
            customerName: customer.name,
            customerEmail: customer.email,
            payment: {
                create: {
                    amount: p2.price,
                    method: client_1.PaymentMethod.BANK_TRANSFER,
                    status: 'PAID',
                    paidAt: new Date()
                }
            },
            items: {
                create: [{ productId: p2.id, price: p2.price, quantity: 1, subtotal: p2.price }]
            }
        }
    });
    const reviewsData = [
        { productId: p1.id, userId: customer.id, rating: 5, comment: 'Aktivasinya cepat dan panduannya jelas. Keren banget Notion!' },
        { productId: p2.id, userId: customer.id, rating: 5, comment: 'Sangat recommended, harga bersahabat dan adminnya responsif.' },
        { productId: createdProducts[1].id, userId: customer.id, rating: 4, comment: 'Barang aman, key works perfectly 100% original.' },
        { productId: createdProducts[5].id, userId: customer.id, rating: 5, comment: 'Mantap, proses kilat ngga sampe 5 menit figma pro aktif.' }
    ];
    await prisma.productReview.createMany({ data: reviewsData });
    const admin = createdUsers['ADMIN'];
    await prisma.supportTicket.create({
        data: {
            userId: customer.id,
            orderId: order1.id,
            productId: p1.id,
            subject: 'Bagaimana cara claim Notion Premiumnya?',
            category: client_1.TicketCategory.ACTIVATION,
            status: client_1.TicketStatus.RESOLVED,
            priority: client_1.TicketPriority.MEDIUM,
            replies: {
                create: [
                    { userId: customer.id, message: 'Halo min, saya udah bayar dan status completed, claimnya gimana ya?' },
                    { userId: admin.id, message: 'Halo Kak Budi, silakan cek email untuk link activasinya ya.' },
                    { userId: admin.id, isInternal: true, message: 'Note internal: Sudah dikirim link invite Notion ke email user.' }
                ]
            }
        }
    });
    console.log('Seed completed successfully!');
    console.log('\n--- DUMMY ACCOUNTS ---');
    console.log('Admin           : admin@appvault.id / password123');
    console.log('Customer        : customer@appvault.id / password123');
    console.log('Finance         : finance@appvault.id / password123');
    console.log('Support         : support@appvault.id / password123');
    console.log('Product Manager : pm@appvault.id / password123');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map