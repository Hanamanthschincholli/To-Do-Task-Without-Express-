let http = require("http");
let dotenv = require("dotenv")
dotenv.config();
const {connectDB} = require("./db/dbconfig")
const { ObjectId } = require("mongodb");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const authMiddleware = require("./authMiddleware");

const PORT = process.env.PORT || 3000;

function validateTask(body){
    if(!body.TaskName || body.TaskName.length >100){
        return "TaskName is required and must not exceed 100 characters";
    }

    if (body.TaskStatus === undefined || body.TaskStatus === null || body.TaskStatus === "") {
        body.TaskStatus = "Pending";
    }
    if (!["Active", "Pending", "Completed"].includes(body.TaskStatus)) {
        return "TaskStatus must be Active, Pending, or Completed";
    }

    if(!body.TaskDescription || body.TaskDescription.length>250){
        return "TaskDescription is required and must not exceed 250 characters";
    }
}

let server = http.createServer(async (req,res)=>{
    res.setHeader("Content-type", "application/json")
    
    // To Communicate with frontend to node(backend) by using CORS Method
    const allowedOrigins = [
        "http://localhost:5173",
        "https://to-do-task-without-express.vercel.app"
    ];

    const origin = req.headers.origin;

    if (allowedOrigins.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
    }

    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods",
        "GET, POST, PUT, PATCH, DELETE, OPTIONS"
    );
    res.setHeader("Access-Control-Allow-Headers",
        "Content-Type, Authorization"
    );
    res.setHeader("Access-Control-Max-Age", "86400");

    if (req.method === "OPTIONS") {
        res.writeHead(204);
        return res.end();
    }
    // Protect task routes
    const isTaskRoute =
        req.url === "/" ||
        req.url.startsWith("/tasks/");

    let userId = null;

    if (isTaskRoute) {
        userId = authMiddleware(req, res);

        if (!userId) {
            return;
        }
    }

    let db = await connectDB()
    let cObject = db.collection("To-Do-Task")

    console.log("Requested URL:", req.url);
    console.log("Request Method:", req.method);
    
    // REGISTER API
    if (req.url === "/register" && req.method === "POST") {
        let body = "";
        req.on("data", (chunk) => {
            body += chunk;
        });

        req.on("end", async () => {
            try {
                body = JSON.parse(body);
                const { name, email, password } = body;
                if (!name || !email || !password) {
                    res.statusCode = 400;
                    return res.end(JSON.stringify({
                        message: "All fields are required"
                    }));
                }

                if (password.length < 6) {
                    res.statusCode = 400;
                    return res.end(JSON.stringify({
                        message: "Password must contain at least 6 characters"
                    }));
                }

                const userCollection = db.collection("Users");
                const normalizedEmail = email.trim().toLowerCase();
                const existingUser = await userCollection.findOne({
                    email: normalizedEmail
                });

                if(existingUser) {
                    res.statusCode = 409;
                    return res.end(JSON.stringify({
                        message: "Email already registered"
                    }));
                }

                const hashedPassword = await bcrypt.hash(password, 10);
                const response = await userCollection.insertOne({
                    name: name.trim(),
                    email: normalizedEmail,
                    password: hashedPassword,
                    createdAt: new Date()
                });

                res.statusCode = 201;
                res.end(JSON.stringify({
                    message: "Registration Successful",
                    userId: response.insertedId
                }));
            } catch (error) {
                res.statusCode = 400;
                res.end(JSON.stringify({
                    message: "Registration Failed",
                    error: error.message
                }));
            }
        });
        return; 
    }

    // LOGIN API
    else if (req.url === "/login" && req.method === "POST") {
        let body = "";
        req.on("data", (chunk) => {
            body += chunk;
        });

        req.on("end", async () => {
            try {
                body = JSON.parse(body);
                const { email, password } = body;
                if (!email || !password) {
                    res.statusCode = 400;
                    return res.end(JSON.stringify({
                        message: "Email and password are required"
                    }));
                }

                const userCollection = db.collection("Users");
                const user = await userCollection.findOne({
                    email: email.trim().toLowerCase()
                });

                if (!user) {
                    res.statusCode = 401;
                    return res.end(JSON.stringify({
                        message: "Invalid email or password"
                    }));
                }

                const isMatch = await bcrypt.compare(
                    password,
                    user.password
                );

                if(!isMatch) {
                    res.statusCode = 401;
                    return res.end(JSON.stringify({
                        message: "Invalid email or password"
                    }));
                }

                const token = jwt.sign(
                    { userId: user._id.toString() },
                    process.env.JWT_SECRET,
                    { expiresIn: "1d" }
                );

                res.statusCode = 200;
                res.end(JSON.stringify({
                    message: "Login Successful",
                    token: token,
                    user: {
                        id: user._id,
                        name: user.name,
                        email: user.email
                    }
                }));

            } catch (error) {
                res.statusCode = 400;

                res.end(JSON.stringify({
                    message: "Login Failed",
                    error: error.message
                }));
            }
        });
        return; 
    }


    // to get all tasks
    if(req.url=="/" && req.method=="GET"){
        let data = await cObject.find({UserId: new ObjectId(userId)}).toArray()
        console.log(data);
        res.end(JSON.stringify({
            message:"Data Fetched Successfully",
            result:data
        }))
    }

    // SEARCH + FILTER + SORT API
    else if (req.url.startsWith("/tasks/advanced") && req.method === "GET") {
        try {
            const url = new URL(req.url, "http://localhost:3000");

            const search = url.searchParams.get("search") || "";
            const status = url.searchParams.get("status") || "";
            const order = url.searchParams.get("order") || "newest";

            // Filter tasks belonging to the logged-in user
            let query = {
                UserId: new ObjectId(userId)
            };

            if (search.trim() !== "") {
                query.TaskName = {
                    $regex: search,
                    $options: "i"
                };
            }

            if (status !== "") {
                if (!["Active", "Pending", "Completed"].includes(status)) {
                    res.statusCode = 400;
                    return res.end(JSON.stringify({
                        message: "Invalid status"
                    }));
                }

                query.TaskStatus = status;
            }

            if (!["newest", "oldest"].includes(order)) {
                res.statusCode = 400;
                return res.end(JSON.stringify({
                    message: "Invalid sort order"
                }));
            }

            const sortOrder = order === "newest" ? -1 : 1;

            const response = await cObject.find(query)
                .sort({ _id: sortOrder })
                .toArray();

            res.end(JSON.stringify({
                message: "Tasks fetched successfully",
                totalTasks: response.length,
                result: response
            }));

        } catch (error) {
            res.statusCode = 500;
            res.end(JSON.stringify({
                message: "Failed to fetch tasks",
                error: error.message
            }));
        }
    }

    // to search task by name 
    else if (req.url.startsWith("/tasks/search") && req.method == "GET") {

        try {
            const url = new URL(req.url, "http://localhost:3000");

            let search = url.searchParams.get("name");

            if (!search || search.trim() === "") {
                res.statusCode = 400;

                return res.end(JSON.stringify({
                    message: "Please provide task name"
                }));
            }

            let response = await cObject.find({
                UserId: new ObjectId(userId),
                TaskName: { $regex: searchName, $options: "i" }
            }).toArray();

            res.end(JSON.stringify({
                message: "Search Completed Successfully",
                totalTasks: response.length,
                result: response
            }));

        } catch (error) {
            res.statusCode = 500;

            res.end(JSON.stringify({
                message: "Search Failed",
                error: error.message
            }));
        }
    }

    // to filter the task by Status
    else if (req.url.startsWith("/tasks/filter") && req.method == "GET") {

        try {
            const url = new URL(req.url, "http://localhost:3000");

            let status = url.searchParams.get("status");

            if (!status) {
                res.statusCode = 400;

                return res.end(JSON.stringify({
                    message: "Please provide task status"
                }));
            }

            if (!["Active", "Pending", "Completed"].includes(status)) {
                res.statusCode = 400;

                return res.end(JSON.stringify({
                    message: "Invalid status"
                }));
            }

            let response = await cObject.find({
                UserId: new ObjectId(userId),
                TaskStatus: status
            }).toArray();

            res.end(JSON.stringify({
                message: "Tasks Filtered Successfully",
                totalTasks: response.length,
                result: response
            }));

        } catch (error) {
            res.statusCode = 500;

            res.end(JSON.stringify({
                message: "Filter Failed",
                error: error.message
            }));
        }
    }

    // to Sort it by order oldest and newest
    else if (req.url.startsWith("/tasks/sort") && req.method == "GET") {

        try {
            const url = new URL(req.url, "http://localhost:3000");

            let order = url.searchParams.get("order");

            if (!["newest", "oldest"].includes(order)) {
                res.statusCode = 400;

                return res.end(JSON.stringify({
                    message: "Order must be newest or oldest"
                }));
            }

            let sortOrder = order === "newest" ? -1 : 1;

            let response = await cObject.find({UserId: new ObjectId(userId)})
                .sort({ _id: sortOrder })
                .toArray();

            res.end(JSON.stringify({
                message: "Tasks Sorted Successfully",
                result: response
            }));

        } catch (error) {
            res.statusCode = 500;

            res.end(JSON.stringify({
                message: "Sorting Failed",
                error: error.message
            }));
        }
    }

   // to get the particular task by id  
    else if (req.url.startsWith("/tasks/") && req.method == "GET") {
        try {
            let id = req.url.split("/")[2];
            if (!ObjectId.isValid(id)) {
                res.statusCode = 400;
                return res.end(JSON.stringify({
                    message: "Invalid Task ID"
                }));
            }

            let response = await cObject.findOne({
                _id: new ObjectId(id),
                UserId: new ObjectId(userId)
            });

            if(!response){
                res.statusCode = 404;
                return res.end(JSON.stringify({
                    message:"task not found"
                }));
            }
            res.end(JSON.stringify({
                message: "Task Fetched Successfully!",
                result: response
            }));

        } catch (error) {
            res.statusCode = 500;

            res.end(JSON.stringify({
                message: "Error Fetching Task",
                error: error.message
            }));
        }
    }

    // POST Method
    else if(req.url=="/" && req.method=="POST"){
        // console.log("we are in POST method");
        
        let body =""
        req.on("data", (chunk)=>{
            body += chunk;
        })
        req.on("end", async()=>{
            body = body.toString()
            console.log(body);
            
            body = JSON.parse(body)
            let error = validateTask(body)
            if(error){
                res.statusCode = 400;
                return res.end(JSON.stringify({
                    message:error
                }))
            }
            let response = await cObject.insertOne({
                TaskName: body.TaskName,
                TaskDescription: body.TaskDescription,
                TaskStatus: body.TaskStatus,
                UserId: new ObjectId(userId)
            });

            res.end(JSON.stringify({
                message:"Data Inserted Successfully!",
                result:response
            }))
        })
    }

    // PUT Method
    else if(req.url.startsWith("/tasks/") && req.method=="PUT"){
        let body=""
        req.on("data", (chunk)=>{
            body +=chunk;
        })
        req.on("end", async () => {
            try {
                body = JSON.parse(body);

                let error = validateTask(body)
                if(error){
                    res.statusCode = 400;
                    return res.end(JSON.stringify({
                        message:error
                    }));
                }

                let id = req.url.split("/")[2];

                if(!ObjectId.isValid(id)){
                    res.statusCode = 400;
                     return res.end(JSON.stringify({
                        message:"Invalid Task ID"
                     }));
                }
                let response = await cObject.findOneAndUpdate(
                    {   _id: new ObjectId(id),
                        UserId: new ObjectId(userId)
                    },
                    {
                        $set: {
                            TaskName: body.TaskName,
                            TaskStatus: body.TaskStatus,
                            TaskDescription: body.TaskDescription
                        }
                    },
                    { returnDocument: "after" }
                );
                if(response.matchedCount==0){
                    res.statusCode=400;
                    return res.end(JSON.stringify({
                        message:"Task Not Found"
                    }))
                }

                res.end(JSON.stringify({
                    message: "Task Updated Successfully!",
                    result: response
                }));

            } catch (error) {
                res.statusCode = 400;

                res.end(JSON.stringify({
                    message: "Error Updating Task",
                    error: error.message
                }));
            }
        });
    }
    
    // DELETE Method
    else if (req.url.startsWith("/tasks/") && req.method == "DELETE") {
            try {
                let id = req.url.split("/")[2];
                let response = await cObject.deleteOne({
                    _id: new ObjectId(id),
                    UserId: new ObjectId(userId)
                });
                if (response.deletedCount === 0) {
                    res.statusCode = 404;
                    return res.end(JSON.stringify({
                        message: "Task not found"
                    }));
                }
                res.end(JSON.stringify({
                    message: "Task Deleted Successfully!",
                    result: response
                }));
            } catch (error) {
                res.statusCode = 500;
                res.end(JSON.stringify({
                    message: "Error Deleting Task",
                    error: error.message
                }));
            }
    }

    // PATCH Method
    else if (req.url.startsWith("/tasks/") && req.method == "PATCH") {
        let body = "";
        req.on("data", (chunk) => {
            body += chunk;
        });
        req.on("end", async () => {
            try {
                body = JSON.parse(body);
                let id = req.url.split("/")[2];
                if (!ObjectId.isValid(id)) {
                    res.statusCode = 400;
                    return res.end(JSON.stringify({
                        message: "Invalid Task ID"
                    }));
                }

                let updateData = {};

                if (body.TaskName !== undefined) {
                    if (typeof body.TaskName !== "string" ||body.TaskName.length > 100 ||body.TaskName.trim==="") {
                        res.statusCode = 400;

                        return res.end(JSON.stringify({
                            message: "Invalid TaskName"
                        }));
                    }
                    updateData.TaskName = body.TaskName;
                }

                if (body.TaskStatus !== undefined) {
                    if (!["Active", "Pending", "Completed"].includes(body.TaskStatus)) {

                        res.statusCode = 400;

                        return res.end(JSON.stringify({
                            message: "Invalid TaskStatus"
                        }));
                    }
                    updateData.TaskStatus = body.TaskStatus;
                }

                if (body.TaskDescription !== undefined) {
                    if (typeof body.TaskDescription !== "string" ||
                        body.TaskDescription.length > 250) {

                        res.statusCode = 400;

                        return res.end(JSON.stringify({
                            message: "Invalid TaskDescription"
                        }));
                    }
                    updateData.TaskDescription = body.TaskDescription;
                }

                // if (Object.keys(updateData).length === 0) {
                //     res.statusCode = 400;

                //     return res.end(JSON.stringify({
                //         message: "Please provide at least one field to update"
                //     }));
                // }

                let response = await cObject.updateOne(
                    { _id: new ObjectId(id),
                        UserId: new ObjectId(userId)
                     },
                    { $set: updateData }
                );

                res.end(JSON.stringify({
                    message: "Task Updated Successfully!",
                    result: response
                }));

            } catch (error) {
                res.statusCode = 400;

                res.end(JSON.stringify({
                    message: "Error Updating Task",
                    error: error.message
                }));
            }
        });
    }

    else {
        res.statusCode = 404;

        res.end(JSON.stringify({
            message: "API Route Not Found",
            status: 404
        }))   
    }    
});
server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});