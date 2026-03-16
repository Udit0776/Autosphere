import axios from 'axios';
// @ts-ignore
import FormData from 'form-data';

const minimalPng = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

async function main() {
  const baseUrl = "http://localhost:3000/api";
  const email = `testuser_${Date.now()}@example.com`;
  const password = "Password@123";
  let token = "";
  let cookies: string[] = [];

  console.log("1. Registering new user...");
  try {
    await axios.post(`${baseUrl}/auth/signup`, {
       name: "Test User",
       emailId: email,
       phone: `9${Math.floor(Math.random() * 1000000000)}`.padEnd(10, '0'),
       password: password,
    });
    console.log("   Signup successful.");

    console.log("2. Logging in...");
    const loginRes = await axios.post(`${baseUrl}/auth/login`, {
       emailId: email,
       password,
    });
    token = loginRes.data.accessToken;
    // Extract cookies
    if (loginRes.headers['set-cookie']) {
        cookies = loginRes.headers['set-cookie'];
    }
    console.log("   Login successful, cookies received.");

  } catch (err: any) {
    console.error("Setup failed:", err.response?.data || err.message);
    process.exit(1);
  }

  console.log("3. Uploading avatar...");
  try {
    const buffer = Buffer.from(minimalPng, 'base64');
    const formData = new FormData();
    formData.append('avatar', buffer, { filename: 'avatar.png', contentType: 'image/png' });

    // We need to pass the cookies (access_token)
    // cookies is an array of strings, we can join them or pick the access_token one.
    // simpler to just join them for cookie header.
    const cookieHeader = cookies.map(c => c.split(';')[0]).join('; ');

    const uploadRes = await axios.patch(`${baseUrl}/user/avatar`, formData, {
      headers: {
        Cookie: cookieHeader,
        ...formData.getHeaders(),
      },
    });

    console.log("   Upload response:", JSON.stringify(uploadRes.data, null, 2));

    if (uploadRes.data.user && uploadRes.data.user.profileImage) {
        console.log("✅ verification PASSED: profileImage is present.");
    } else {
        console.error("❌ verification FAILED: profileImage is missing.");
        process.exit(1);
    }

  } catch (err: any) {
    console.error("Upload verification failed:", err.response?.data || err.message);
    process.exit(1);
  }
}

main();
