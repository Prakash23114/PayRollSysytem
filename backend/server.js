const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// 🔗 DB CONNECTION
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "P@ssw0rd",   // ✅ YOUR REAL PASSWORD
  database: "payroll"
});
db.connect((err) => {
  if (err) {
    console.log("DB Error:", err);
  } else {
    console.log("MySQL Connected ✅");
  }
});


// 📥 GET DATA
app.get("/employees", (req, res) => {
  const sql = `
    SELECT e.emp_id, e.name, e.department, e.designation,
           s.basic_salary, s.hra, s.da,
           d.tax, d.pf
    FROM Employee e
    JOIN Salary s ON e.emp_id = s.emp_id
    JOIN Deductions d ON e.emp_id = d.emp_id
  `;

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err);
      res.send("Error");
    } else {
      res.json(result);
    }
  });
});


// ➕ ADD EMPLOYEE
app.post("/add-employee", (req, res) => {
  const { name, department, designation, basic_salary, hra, da, tax, pf } = req.body;

  const empQuery = "INSERT INTO Employee (name, department, designation) VALUES (?, ?, ?)";

  db.query(empQuery, [name, department, designation], (err, result) => {
    if (err) return res.send(err);

    const empId = result.insertId;

    db.query("INSERT INTO Salary VALUES (?, ?, ?, ?)", 
      [empId, basic_salary, hra, da]);

    db.query("INSERT INTO Deductions VALUES (?, ?, ?)", 
      [empId, tax, pf]);

    res.send("Employee Added ✅");
  });
});


app.listen(5000, () => {
  console.log("Server running on http://localhost:5000 🚀");
});