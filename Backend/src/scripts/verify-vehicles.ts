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
       name: "Vehicle Owner",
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
    const errorLogString = err.response 
        ? `Status: ${err.response.status}\nData: ${JSON.stringify(err.response.data, null, 2)}`
        : `Message: ${err.message}\nStack: ${err.stack}`;
    
    fs.writeFileSync('verification-error.log', errorLogString);
    console.error("Error logged to verification-error.log");
    process.exit(1);
  }

  // Common headers for authenticated requests
  const authHeaders = {
    Authorization: `Bearer ${token}`,
    Cookie: cookies.map(c => c.split(';')[0]).join('; ')
  };

  let vehicleId = "";

  console.log("3. Registering a vehicle...");
  try {
    const vehicleData = {
      brand: "Maruti",
      model: "Swift",
      registrationNumber: `MH12${Math.floor(Math.random() * 10000)}`,
      fuelType: "PETROL",
      year: 2022,
      vehicleType: "CAR"
    };

    const res = await axios.post(`${baseUrl}/vehicles`, vehicleData, { headers: authHeaders });
    console.log("   Vehicle registered:", res.data.message);
    vehicleId = res.data.vehicle._id;

    if (!vehicleId) throw new Error("No vehicle ID returned");

  } catch (err: any) {
    console.error("Register vehicle failed:", err.response?.data || err.message);
    process.exit(1);
  }

  console.log("4. Getting user vehicles...");
  try {
    const res = await axios.get(`${baseUrl}/vehicles`, { headers: authHeaders });
    console.log(`   Found ${res.data.count} vehicles.`);
    
    const found = res.data.vehicles.find((v: any) => v._id === vehicleId);
    if (found) {
        console.log("   ✅ Created vehicle found in list.");
    } else {
        throw new Error("Created vehicle not found in list");
    }

  } catch (err: any) {
    console.error("Get vehicles failed:", err.response?.data || err.message);
    process.exit(1);
  }

  console.log("5. Getting vehicle by ID...");
  try {
    const res = await axios.get(`${baseUrl}/vehicles/${vehicleId}`, { headers: authHeaders });
    
    if (res.data.vehicle.brand === "Maruti") {
        console.log("   ✅ Vehicle details verified.");
    } else {
        throw new Error("Vehicle details mismatch");
    }

  } catch (err: any) {
    console.error("Get vehicle by ID failed:", err.response?.data || err.message);
    process.exit(1);
  }
}

main();
