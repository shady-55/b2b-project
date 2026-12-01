// @ts-check
require('dotenv').config({ quiet: true });
const { defineConfig } = require('@playwright/test');

const AUTH_FILE = '.auth/user.json';

// لوحة الكستمر (app-dev): تستاتها كلها في tests/customer
const CUSTOMER_AUTH_FILE = '.auth/customer.json';
const CUSTOMER_BASE_URL = process.env.CUSTOMER_BASE_URL || 'https://app-dev.justacodes.com';
const CUSTOMER_DIR = /[\\/]customer[\\/]/;

module.exports = defineConfig({
  testDir: './tests',

  fullyParallel: true,

  // موقع الـ dev بطيء (الصفحة بتاخد لحد 15 ثانية تحمل)
  timeout: 90_000,
  expect: { timeout: 15_000 },

  reporter: 'html',

  use: {
    baseURL: process.env.BASE_URL || 'https://admin-dev.justacodes.com',
    // المتصفح ظاهر: الـ OTP بيتكتب باليد والتستات بتستخدم page.pause()
    // HEADLESS=1 عشان تشغل من غير متصفح ظاهر (لما الجلسة المحفوظة شغالة)
    headless: process.env.HEADLESS === '1',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    channel: 'chrome',
    // ظاهر: الشاشة كلها (maximized). headless: مقاس ثابت كبير
    // (من غير كده الشباك بيبقى صغير ولوحة الكستمر بتتحول لموبايل والقايمة الجانبية بتستخبى)
    viewport: process.env.HEADLESS === '1' ? { width: 1920, height: 1080 } : null,
    launchOptions: {
      args: ['--start-maximized'],
      // SLOWMO=0 عشان تلغي البطء
      slowMo: Number(process.env.SLOWMO ?? 500),
    },
  },

  projects: [
    {
      // login + OTP مرة واحدة، والجلسة تتحفظ في .auth/user.json
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
    },
    {
      name: 'chromium',
      testIgnore: [/.*\.setup\.ts/, CUSTOMER_DIR],
      dependencies: ['setup'],
      use: {
        storageState: AUTH_FILE,
      },
    },
    {
      // login الكستمر (من غير OTP) والجلسة تتحفظ في .auth/customer.json
      name: 'customer-setup',
      testMatch: /customer\.setup\.ts/,
      // تستات الـ login/logout بتقفل الجلسة المحفوظة، فبتشتغل في الآخر بعد كل تستات الكستمر
      teardown: 'customer-login',
      use: {
        baseURL: CUSTOMER_BASE_URL,
      },
    },
    {
      name: 'customer-login',
      testMatch: /[\\/]customer[\\/]login\.spec\.ts/,
      use: {
        baseURL: CUSTOMER_BASE_URL,
        // صفحة الـ login فيها animation تقيلة: تسجيل الفيديو بيخلي قفل الـ context ياخد أكتر من دقيقة
        video: 'off',
      },
    },
    {
      name: 'customer',
      testMatch: /[\\/]customer[\\/].*\.spec\.ts/,
      testIgnore: /[\\/]customer[\\/]login\.spec\.ts/,
      dependencies: ['customer-setup'],
      use: {
        baseURL: CUSTOMER_BASE_URL,
        storageState: CUSTOMER_AUTH_FILE,
      },
    },
  ],
});
