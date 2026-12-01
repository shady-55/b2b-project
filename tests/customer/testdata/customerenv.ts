// بيانات الكستمر بتيجي من ملف .env (مش مترفع على git)
// ملف لوحده عشان تستات الكستمر متحتاجش بيانات الأدمن والعكس
function required(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing ${name} in .env (شوف .env.example)`);
    }
    return value;
}

export const customerCredentials = {
    get email() {
        return required('CUSTOMER_EMAIL');
    },
    get password() {
        return required('CUSTOMER_PASSWORD');
    },
};

// الجلسة اللي customer.setup.ts بيحفظها (الكستمر مفيهوش OTP)
export const CUSTOMER_AUTH_FILE = '.auth/customer.json';
