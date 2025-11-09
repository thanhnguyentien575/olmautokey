// my-website/api/check.js - Chạy dưới dạng Serverless Function trên Vercel

// Yêu cầu thư viện File System (fs) của Node.js để đọc file cục bộ.
const fs = require('fs');
const path = require('path');

// =======================================================
// 🔑 KEY BÍ MẬT CỦA BẠN (CHỈ CÓ TRÊN BACKEND CỦA VERCEL)
// =======================================================
const SECRET_KEY = '260902'; 
// Lưu ý: Key này được bảo mật vì nó chỉ chạy trên Serverless Function của Vercel.

// =======================================================
// Xử lý Yêu cầu GET/POST
// =======================================================
module.exports = async (req, res) => {
    // Chỉ chấp nhận phương thức GET cho việc kiểm tra Key
    if (req.method !== 'GET') {
        res.status(405).send('Method Not Allowed. Chỉ hỗ trợ GET.');
        return;
    }

    // Lấy Key được gửi từ Frontend (index.html) qua query parameter
    const key = req.query.key;

    if (!key) {
        res.status(400).send('Thiếu tham số Key.');
        return;
    }

    if (key === SECRET_KEY) {
        // --- 1. KEY HỢP LỆ: Đọc và Xử lý file UserScript ---

        const templateFileName = 'olm_userscript_template.js';
        
        // Đường dẫn tuyệt đối đến file template: /my-website/olm_userscript_template.js
        // Vercel sẽ tự tìm đường dẫn đúng trong thư mục gốc của repo (sau khi ta set Root Directory)
        const templatePath = path.join(process.cwd(), templateFileName);
        
        let templateContent;
        try {
            // Đọc nội dung file template UserScript
            templateContent = fs.readFileSync(templatePath, 'utf8');
        } catch (error) {
            console.error('Lỗi đọc file template:', error);
            res.status(500).send(`Lỗi máy chủ: Không tìm thấy file ${templateFileName}. Vui lòng kiểm tra lại tên file và đường dẫn.`);
            return;
        }

        // Thay thế cờ kích hoạt trong code UserScript
        const activatedScript = templateContent.replace(
            'const IS_KEY_VALID_STATICALLY = false;', // Code chưa kích hoạt
            'const IS_KEY_VALID_STATICALLY = true;' // Code đã kích hoạt
        );

        // --- 2. GỬI FILE USER SCRIPT ĐÃ KÍCH HOẠT VỀ TRÌNH DUYỆT ---
        
        // Thiết lập Header để Tampermonkey nhận diện đúng là file UserScript
        res.setHeader('Content-Type', 'text/javascript'); 
        res.setHeader('Content-Disposition', 'attachment; filename="olm_full_ans_activated.user.js"');
        
        // Trả về code đã được kích hoạt
        res.status(200).send(activatedScript);

    } else {
        // --- 3. KEY KHÔNG HỢP LỆ ---
        res.status(401).send('Key không hợp lệ hoặc đã hết hạn.');
    }
};