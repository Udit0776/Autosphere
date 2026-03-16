connectDb().then(() => {
    console.log("Database connected successfully");
    taskStatusCron();
    app.listen(PORT, () => {
        console.log(`Server listening at http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error("Database connection failed:", err);
});