import axios from 'axios';
import fs from 'fs';

async function main() {
    const baseUrl = "http://127.0.0.1:3000/api";
    const email = `testuser_${Date.now()}@example.com`;
    const password = "Password@123";
    let token = "";
    let cookies: string[] = [];

    console.log("1. Registering new user...");
    try {
        await axios.post(`${baseUrl}/auth/signup`, {
            name: "Vehicle Wrapper",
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
        if (loginRes.headers['set-cookie']) {
            cookies = loginRes.headers['set-cookie'];
        }
        console.log("   Login successful.");

    } catch (err: any) {
        console.error("Setup failed:", err.message);
        process.exit(1);
    }

    const authHeaders = {
        Authorization: `Bearer ${token}`,
        Cookie: cookies.map(c => c.split(';')[0]).join('; ')
    };

    let vehicleId = "";

    console.log("3. Creating vehicle...");
    try {
        const vehicleData = {
            brand: "Tatata", // Typo intended
            model: "Nexon",
            registrationNumber: `DL${Math.floor(Math.random() * 10000)}`,
            fuelType: "EV",
            year: 2024,
            vehicleType: "CAR"
        };

        const res = await axios.post(`${baseUrl}/vehicles`, vehicleData, { headers: authHeaders });
        vehicleId = res.data.vehicle._id;
        console.log("   Vehicle created:", vehicleId);

    } catch (err: any) {
        console.error("Create vehicle failed:", err.message);
        process.exit(1);
    }

    console.log("4. Updating vehicle (fixing typo)...");
    try {
        const updateData = {
            brand: "Tata"
        };

        const res = await axios.put(`${baseUrl}/vehicles/${vehicleId}`, updateData, { headers: authHeaders });

        if (res.data.vehicle.brand === "Tata") {
            console.log("   ✅ Update successful: Brand changed to Tata");
        } else {
            throw new Error(`Update failed. Brand is still ${res.data.vehicle.brand}`);
        }

    } catch (err: any) {
        console.error("Update vehicle failed:", err.response?.data || err.message);
        process.exit(1);
    }
}

main();
