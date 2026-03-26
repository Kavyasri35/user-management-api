const express = require("express");
const fs = require("fs");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const FILE_PATH = "./data/users.json";

// Read users
const getUsers = () => {
  const data = fs.readFileSync(FILE_PATH);
  return JSON.parse(data);
};

// Save users
const saveUsers = (users) => {
  fs.writeFileSync(FILE_PATH, JSON.stringify(users, null, 2));
};

// Test route
app.get("/", (req, res) => {
  res.send("API is working");
});


// ✅ GET /users (search + sort)
app.get("/users", (req, res) => {
  let users = getUsers();

  const { search, sort, order } = req.query;

  if (search) {
    users = users.filter(user =>
      user.name.toLowerCase().includes(search.toLowerCase())
    );
  }

  if (sort) {
    users.sort((a, b) => {
      if (order === "desc") {
        return b[sort].localeCompare(a[sort]);
      }
      return a[sort].localeCompare(b[sort]);
    });
  }

  res.json(users);
});


// ✅ GET by ID
app.get("/users/:id", (req, res) => {
  const users = getUsers();

  const user = users.find(u => u.id == req.params.id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(user);
});


// ✅ POST
app.post("/users", (req, res) => {
  const users = getUsers();

  const newUser = {
    id: users.length > 0 ? users[users.length - 1].id + 1 : 1,
    name: req.body.name,
    email: req.body.email
  };

  users.push(newUser);
  saveUsers(users);

  res.status(201).json(newUser);
});


// ✅ PUT
app.put("/users/:id", (req, res) => {
  let users = getUsers();

  const index = users.findIndex(u => u.id == req.params.id);

  if (index === -1) {
    return res.status(404).json({ message: "User not found" });
  }

  users[index] = {
    ...users[index],
    name: req.body.name,
    email: req.body.email
  };

  saveUsers(users);
  res.json(users[index]);
});


// ✅ DELETE
app.delete("/users/:id", (req, res) => {
  let users = getUsers();

  const filteredUsers = users.filter(u => u.id != req.params.id);

  saveUsers(filteredUsers);

  res.json({ message: "User deleted successfully" });
});


// ✅ IMPORTANT (for deployment)
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});